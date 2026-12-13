import * as T from 'three';
import { seeded } from '@/island/geo';
import { TAU } from './workshop';

// Two narrow, irregular pine belts and the distant windows remain a pair of draw calls.
export function distantShore() {
  const rand = seeded(2484), forest: number[] = [], shades: number[] = [], lights: number[] = [];
  const c = new T.Color();
  for (let i = 0; i < 2400; i++) {
    const a = i / 2400 * TAU, density = Math.sin(a * 21) + Math.cos(a * 18);
    const r = 68 + 1.4 * Math.sin(a * 29) + rand() * 1.1;
    const h = (0.72 + rand() * 1.44) * (0.81 + density * 0.27);
    const x = r * Math.sin(a), z = r * Math.cos(a);
    const dx = Math.cos(a) * (h * 0.23 + 0.21), dz = -Math.sin(a) * (h * 0.23 + 0.21);
    forest.push(x - dx, -0.14, z - dz, x + dx, -0.14, z + dz, x, h, z);
    c.set('#182d51').multiplyScalar(0.85 + rand() * 0.31);
    for (let j = 0; j < 3; j++) shades.push(c.r, c.g, c.b);
    if (density < -0.65 && rand() < 0.31) lights.push(x * 0.96, 0.2 + rand() * 0.41, z * 0.96);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(forest, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  const trees = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  const windows = new T.BufferGeometry();
  windows.setAttribute('position', new T.Float32BufferAttribute(lights, 3));
  const glow = new T.Points(windows, new T.PointsMaterial({ size: 0.43, color: '#ffcc82', transparent: true }));
  return {
    trees, glow,
    update(day: number) {
      trees.material.color.setScalar(1 + day * 2.15);
      glow.material.opacity = 0.88 * (1 - day);
    },
  };
}
