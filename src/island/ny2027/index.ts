/**
 * 跨年烟花岛总控：串联烟花引擎、2027 愿望孔明灯、灯塔 2027 光牌与 5 块年度实验路牌，以及底部轻互动栏。
 */
import * as THREE from 'three';
import type { View } from '@/island/config';
import type { Materials } from '@/island/geo';
import { buildNewYearDecor } from '@/island/ny2027/decor';
import { createFireworks, type FireworkKind } from '@/island/ny2027/fireworks';
import { createLanterns } from '@/island/ny2027/lanterns';
import { createFireworkSound } from '@/island/ny2027/sound';

/** 跨年烟花最佳观赏机位：俯瞰港湾、5 块年度路牌、红白灯塔 2027 与开阔夜空海面。 */
export const FIREWORK_VIEW: View = { look: [14, 10, 6], dist: 122, az: 0.42, tilt: 0.26 };
export const FIREWORK_VIEW_PORTRAIT: View = { look: [13, 12, 5], dist: 148, az: 0.48, tilt: 0.34 };

const COUNT_KEY = 'xiaodao-ny2027-fireworks';

function readCount() {
  try {
    const n = Number(localStorage.getItem(COUNT_KEY) ?? '0');
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function saveCount(n: number) {
  try { localStorage.setItem(COUNT_KEY, String(n)); } catch { /* 隐私模式忽略 */ }
}

interface Deps {
  mats: Materials;
  mobile: boolean;
  labelHost: HTMLElement;
  soundOn: () => boolean;
  onEnterMode: () => void;
  onExitMode: () => void;
  getCamera: () => THREE.PerspectiveCamera;
  wake: () => void;
}

export function createNewYear(d: Deps) {
  const group = new THREE.Group();
  const sound = createFireworkSound(d.soundOn);
  const fireworks = createFireworks(d.mobile, sound);
  const lanterns = createLanterns(d.labelHost);
  const decor = buildNewYearDecor(d.mats, d.labelHost);
  group.add(fireworks.group, lanterns.group, decor.group);

  let active = false;
  let kind: FireworkKind = 'random';
  let userCount = readCount();

  // DOM 控件（index.astro 里挂好骨架）
  const btn = document.getElementById('isl-fireworks') as HTMLButtonElement | null;
  const bar = document.getElementById('isl-ny-bar');
  const countEl = document.getElementById('isl-ny-count');
  const tipEl = document.getElementById('isl-ny-tip');
  const salvoBtn = document.getElementById('isl-ny-salvo') as HTMLButtonElement | null;
  const wishToggle = document.getElementById('isl-ny-wish-btn') as HTMLButtonElement | null;
  const wishForm = document.getElementById('isl-ny-wish-form') as HTMLFormElement | null;
  const wishInput = document.getElementById('isl-ny-wish-input') as HTMLInputElement | null;
  const muteBtn = document.getElementById('isl-ny-mute') as HTMLButtonElement | null;

  function renderCount(hint?: string) {
    if (countEl) countEl.textContent = String(userCount);
    if (tipEl && hint) tipEl.textContent = hint;
  }
  renderCount();

  function bumpCount(add = 1) {
    userCount += add;
    saveCount(userCount);
    let hint = '点夜空任意处放烟花 · 空格也可发射';
    if (userCount === 1) hint = '点亮了 2027 第一朵烟花！';
    else if (userCount % 7 === 0) hint = `第 ${userCount} 朵！加送一发 2027 金色礼花`;
    renderCount(hint);
  }

  function setActive(on: boolean) {
    if (active === on) return;
    active = on;
    document.documentElement.dataset.ny = on ? 'on' : 'off';
    btn?.setAttribute('aria-pressed', String(on));
    if (bar) bar.hidden = !on;
    if (wishForm && !on) wishForm.hidden = true;
    if (on) {
      d.onEnterMode();
      // 刚点进来立刻放 2 发欢迎礼花，秒出氛围
      fireworks.launch({ x: 18, y: 26, z: 3, kind: 'chrysanthemum', fromUser: true, camera: d.getCamera() });
      setTimeout(() => {
        if (active) fireworks.launch({ x: 26, y: 24, z: -1, kind: 'willow', fromUser: true, camera: d.getCamera() });
      }, 360);
    } else {
      d.onExitMode();
    }
    d.wake();
  }

  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => setActive(!active));
  }

  bar?.querySelectorAll<HTMLButtonElement>('[data-fw]').forEach((b) => {
    b.addEventListener('click', () => {
      kind = (b.dataset.fw as FireworkKind) ?? 'random';
      bar.querySelectorAll<HTMLButtonElement>('[data-fw]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fireworks.launch({ kind, fromUser: true, camera: d.getCamera() });
      bumpCount(1);
      d.wake();
    });
  });

  salvoBtn?.addEventListener('click', () => {
    fireworks.salvo(d.getCamera());
    bumpCount(6);
    renderCount('齐射 6 发 + 压轴 2027 礼花！');
    d.wake();
  });

  wishToggle?.addEventListener('click', () => {
    if (!wishForm) return;
    wishForm.hidden = !wishForm.hidden;
    if (!wishForm.hidden) wishInput?.focus();
  });

  function launchLantern(text?: string) {
    const res = lanterns.release(text);
    sound.chime();
    fireworks.launch({ x: res.x + 2, y: 22, z: res.z - 4, kind: 'willow', fromUser: true, camera: d.getCamera() });
    bumpCount(1);
    renderCount(`已放飞 2027 愿望灯「${res.text}」`);
    d.wake();
  }

  wishForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    launchLantern(wishInput?.value);
    if (wishInput) wishInput.value = '';
    wishForm.hidden = true;
  });

  muteBtn?.addEventListener('click', () => {
    sound.setMuted(!sound.muted);
    muteBtn.setAttribute('aria-pressed', String(!sound.muted));
    muteBtn.title = sound.muted ? '已静音，点击开启烟花音效' : '烟花音效已开，点击静音';
  });

  // 空格键快捷放烟花（输入愿望时不拦截）
  document.addEventListener('keydown', (e) => {
    if (!active || e.code !== 'Space') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
    e.preventDefault();
    const nextKind = (userCount + 1) % 7 === 0 ? 'text2027' : kind;
    fireworks.launch({ kind: nextKind, fromUser: true, camera: d.getCamera() });
    bumpCount(1);
    d.wake();
  });

  return {
    group,
    decor,
    fireworks,
    lanterns,
    get active() { return active; },
    setActive,
    launchLantern,

    /** 跨年模式下点天空/海面空白：直接朝点击方向发一朵烟花。 */
    tapSky(camera: THREE.PerspectiveCamera, x: number, y: number, rect: DOMRect) {
      const nextKind = (userCount + 1) % 7 === 0 ? 'text2027' : kind;
      fireworks.launchAtScreen(camera, x, y, rect, nextKind);
      bumpCount(1);
      d.wake();
    },

    update(t: number, dt: number, night: number, hour: number, px: number, camera: THREE.Camera, w: number, h: number) {
      fireworks.update(t, dt, night, hour, px, camera.position, active);
      lanterns.update(t, dt, night, camera, w, h);
      decor.update(t, night, camera, w, h);
    },
  };
}

export type NewYear = ReturnType<typeof createNewYear>;
