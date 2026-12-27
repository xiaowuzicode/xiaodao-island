/**
 * 下小雪：一层 THREE.Points 罩在岛和近海上空，每片自己往下落、左右飘，落到海面以下就回到顶上。
 * 位置用固定种子生成（每次打开都一样）；不投影、不参与点选；「减少动态效果」时 dt 为 0，雪停在原处。
 */
import * as THREE from 'three';
import { seeded } from '@/island/geo';

/** 大小（米）、下落速度（米/秒）、左右飘的幅度（米）、范围半径和高度（米）。 */
const SNOWFALL = { size: 0.5, speed: 1.5, sway: 0.6, spread: 62, top: 34, centre: [3, 6] } as const;
export const FLAKES = { desktop: 1500, mobile: 420 } as const;

/** 一张圆点贴图（不然 Points 是方块）。雪橇的星屑也用。 */
export function dot() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!, grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

export function createSnowfall(mobile: boolean) {
  const f = SNOWFALL, n = mobile ? FLAKES.mobile : FLAKES.desktop, rnd = seeded(1225);
  const pos = new Float32Array(n * 3), phase = new Float32Array(n), base = new Float32Array(n * 2), rate = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(rnd()) * f.spread, a = rnd() * Math.PI * 2;
    base[i * 2] = f.centre[0] + Math.cos(a) * r; base[i * 2 + 1] = f.centre[1] + Math.sin(a) * r;
    pos[i * 3] = base[i * 2]; pos[i * 3 + 1] = rnd() * f.top; pos[i * 3 + 2] = base[i * 2 + 1];
    phase[i] = rnd() * Math.PI * 2;
    rate[i] = 0.7 + rnd() * 0.6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: '#ffffff', size: f.size, sizeAttenuation: true, map: dot(), transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.05, fog: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return {
    points,
    update(t: number, dt: number) {
      if (!dt) return;
      for (let i = 0; i < n; i++) {
        let y = pos[i * 3 + 1] - f.speed * dt * rate[i];
        if (y < 0) y += f.top;
        pos[i * 3 + 1] = y;
        pos[i * 3] = base[i * 2] + Math.sin(t * 0.6 + phase[i]) * f.sway;
        pos[i * 3 + 2] = base[i * 2 + 1] + Math.cos(t * 0.5 + phase[i]) * f.sway;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
