/**
 * 跨年烟花音效：纯 WebAudio 现场合成（升空哨音、低频炸响、碎星噼啪、愿望孔明灯风铃），不下载任何音频文件。
 * 自动表演仅在访客打开右上角「海浪声」时发声；访客主动点夜空/齐射/放愿望灯时，若未静音可轻柔响起。
 */

const SFX = {
  /** 升空哨音音量与时长（秒）。 */
  whooshGain: 0.055,
  whooshSec: 0.42,
  /** 礼花炸响基准音量、衰减距离（米）。 */
  burstGain: 0.24,
  nearDist: 55,
  /** 孔明灯五声风铃音高（Hz）与基准音量。 */
  chimeNotes: [523.25, 659.25, 783.99, 987.77] as const,
  chimeGain: 0.055,
} as const;

export function createFireworkSound(ambientOn: () => boolean) {
  const AC = typeof window === 'undefined' ? undefined : window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  let ctx: AudioContext | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let muted = false;

  function ensure(): AudioContext | null {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 1.4);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch((e) => console.warn('[ny2027] 烟花音效恢复失败', e));
    }
    return ctx;
  }

  function allowed(fromUser: boolean) {
    if (muted || !AC) return false;
    return fromUser || ambientOn();
  }

  return {
    get muted() { return muted; },
    setMuted(v: boolean) { muted = v; },

    /** 发射升空「咻——」 */
    whoosh(fromUser: boolean) {
      if (!allowed(fromUser)) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 5.5;
      bp.frequency.setValueAtTime(680 + Math.random() * 160, now);
      bp.frequency.exponentialRampToValueAtTime(2400 + Math.random() * 500, now + SFX.whooshSec);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(SFX.whooshGain, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + SFX.whooshSec);
      src.connect(bp).connect(g).connect(c.destination);
      src.start(now, Math.random() * 0.4, SFX.whooshSec + 0.04);
    },

    /** 礼花炸开「砰 + 噼啪碎星」 */
    burst(dist: number, fromUser: boolean, grand = false) {
      if (!allowed(fromUser)) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const att = Math.min(1, SFX.nearDist / Math.max(25, dist));
      const level = SFX.burstGain * att * (grand ? 1.25 : 1);
      if (level < 0.008) return;
      const now = c.currentTime + Math.min(0.12, dist / 900);

      // 1. 低频胸腔轰鸣
      const osc = c.createOscillator();
      const og = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(grand ? 105 : 122, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.36);
      og.gain.setValueAtTime(level * 0.9, now);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(og).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.44);

      // 2. 宽频烟花爆破尾音
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(grand ? 1100 : 880, now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 0.55);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(level * 0.75, now + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + (grand ? 0.72 : 0.52));
      src.connect(lp).connect(ng).connect(c.destination);
      src.start(now, Math.random() * 0.3, 0.75);

      // 3. 几颗高频碎星噼啪
      const pips = grand ? 7 : 4;
      for (let i = 0; i < pips; i++) {
        const at = now + 0.08 + Math.random() * 0.36;
        const pSrc = c.createBufferSource();
        pSrc.buffer = noiseBuf;
        const hp = c.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 2600 + Math.random() * 2600;
        hp.Q.value = 2.4;
        const pg = c.createGain();
        pg.gain.setValueAtTime(level * (0.18 + Math.random() * 0.16), at);
        pg.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
        pSrc.connect(hp).connect(pg).connect(c.destination);
        pSrc.start(at, Math.random() * 0.6, 0.055);
      }
    },

    /** 放飞 2027 愿望孔明灯的轻柔风铃 */
    chime() {
      if (!allowed(true)) return;
      const c = ensure();
      if (!c) return;
      const now = c.currentTime;
      SFX.chimeNotes.forEach((f, i) => {
        const at = now + i * 0.058;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(SFX.chimeGain, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.85);
        o.connect(g).connect(c.destination);
        o.start(at);
        o.stop(at + 0.9);
      });
    },
  };
}

export type FireworkSound = ReturnType<typeof createFireworkSound>;
