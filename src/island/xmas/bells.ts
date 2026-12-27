/**
 * 雪橇铃：用 WebAudio 现场合成（几个不成谐波的正弦泛音 + 一下很短的噪声，快起慢落），不下载音频文件。
 * 只在访客打开了「海浪声」时响；离雪橇越近越响。飞的时候按驯鹿小跑的节奏一阵一阵摇，停在地上偶尔晃一下。
 */
const BELL = {
  /** 一颗铃的几个泛音（Hz）和各自音量；每次摇随机微调音高，听起来不像同一颗。 */
  partials: [[2637, 1], [3951, 0.55], [5274, 0.35], [7040, 0.18]] as const,
  /** 一次摇几颗铃、相隔多少秒；飞的时候每隔多少秒摇一次，停着时隔多久偶尔晃一下（区间）。 */
  perShake: [3, 6], spread: 0.035, trot: 0.42, idle: [1.8, 4.5],
  /** 衰减时间（秒）、总音量、多远听得最清楚（米，越远按距离衰减）。 */
  decay: 0.32, volume: 0.16, near: 16,
} as const;

export function createBells(soundOn: () => boolean) {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  let ctx: AudioContext | null = null, out: GainNode | null = null, nextAt = 0, checkAt = 0, on = false;
  function jingle(at: number, gain: number) {
    if (!ctx || !out) return;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(gain, at + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, at + BELL.decay);
    env.connect(out);
    const detune = 1 + (Math.random() - 0.5) * 0.06;
    for (const [f, a] of BELL.partials) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * detune;
      g.gain.value = a;
      o.connect(g).connect(env);
      o.start(at);
      o.stop(at + BELL.decay + 0.05);
    }
  }
  return {
    /** dist：镜头到雪橇多远（米）；visible：雪橇在不在天上；flying：在飞还是停着。 */
    update(now: number, dist: number, visible: boolean, flying: boolean) {
      if (now > checkAt) { checkAt = now + 0.5; on = !!AC && soundOn(); }
      if (!on || !visible) {
        if (ctx && ctx.state === 'running' && !on) ctx.suspend().catch((e) => console.warn('[island] 雪橇铃暂停失败', e));
        return;
      }
      if (!ctx) {
        ctx = new AC!();
        out = ctx.createGain();
        out.connect(ctx.destination);
        nextAt = ctx.currentTime + 0.1;
      }
      if (ctx.state === 'suspended') { ctx.resume().catch((e) => console.warn('[island] 雪橇铃恢复失败', e)); return; }
      const level = BELL.volume * Math.min(1, BELL.near / Math.max(dist, 1));
      if (level < 0.004) return;
      out!.gain.value = level;
      // 提前 0.15 秒排好下一阵铃声
      while (nextAt < ctx.currentTime + 0.15) {
        if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.02;
        const n = BELL.perShake[0] + Math.floor(Math.random() * (BELL.perShake[1] - BELL.perShake[0] + 1)) - (flying ? 0 : 2);
        for (let i = 0; i < n; i++) jingle(nextAt + i * BELL.spread * (0.6 + Math.random() * 0.8), 0.6 + Math.random() * 0.4);
        nextAt += flying ? BELL.trot * (0.9 + Math.random() * 0.2) : BELL.idle[0] + Math.random() * (BELL.idle[1] - BELL.idle[0]);
      }
    },
  };
}
