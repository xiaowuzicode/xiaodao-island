import * as T from 'three';
import { seeded } from '@/island/geo';
import { ball, box, dark, drum, gold, glow, group, lit, piece, pine, rod, ruby, snow, soft, star, TAU, wood, type Parent, type Point } from './workshop';

const lamps = ['#ffed9b', '#ff7854', '#ffce68', '#abf9ed', '#ffdb78'];
const ornament = ['#e63a26', '#ffc237', '#a01d3d', '#29b8b0', '#ffc33e'];
const rnd = seeded(631225);
const boughs = new Map<number, T.BufferGeometry>();

// Wide curled skirts with snow settling unevenly on each branch tip.
function bough(seed: number) {
  const cached = boughs.get(seed);
  if (cached) return cached;
  const geo = new T.CylinderGeometry(0.045, 1, 1, 16, 3, false);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i) + 0.5;
    if (x === 0 && z === 0) continue;
    const a = Math.atan2(z, x);
    const tip = 0.056 * Math.sin(7 * a + seed) + 0.04 * Math.cos(5 * a - seed);
    const r = 1 - 0.32 * Math.sin(y * Math.PI) + tip;
    p.setXYZ(i, x * r, y - 0.5 + tip * (1 - y), z * r);
  }
  geo.computeVertexNormals();
  boughs.set(seed, geo);
  return geo;
}

export function evergreen(g: Parent, x: number, y: number, z: number, height: number, snowy = true) {
  const tree = group(g, x, y, z, rnd() * TAU, height);
  const spread = 0.19 + rnd() * 0.075;
  drum(tree, wood, 0, 0.13, 0, 0.047, 0.26);
  for (let i = 0; i < 4; i++) {
    const r = spread * (1 - 0.176 * i), low = 0.13 + i * 0.18, h = 0.44 - 0.037 * i;
    const geo = bough(i);
    piece(tree, geo, i % 2 ? '#1a5659' : '#103f4c', 0, low + h / 2, 0).scale.set(r, h, r);
    if (snowy) piece(tree, geo, snow, 0, low + h * 0.63, 0).scale.set(r * 0.9, h * 0.89, r * 0.9);
  }
  if (height > 2.5) soft(tree, 0, 0, 0, 0.89, 0.72);
}

export function garland(g: Parent, start: Point, end: Point, sag: number, count: number, big = false) {
  const [x, y, z] = start;
  let last = start;
  for (let i = 1; i <= count; i++) {
    const u = i / count;
    const p: Point = [x + (end[0] - x) * u, y + (end[1] - y) * u - sag * 4 * u * (1 - u), z + (end[2] - z) * u];
    rod(g, dark, last, p, 0.019);
    const r = big ? 0.085 : 0.056;
    ball(g, lit(lamps[i % lamps.length]), p[0], p[1] - r, p[2], r, r * 1.3, r);
    if (big && i % 3 === 1) glow(g, ...p, 0.75);
    last = p;
  }
}

export function parcel(g: Parent, x: number, y: number, z: number, size: number, color = ruby) {
  const gift = group(g, x, y, z, rnd() * 1.5, size);
  const wrap = color === gold ? ruby : '#ffe298';
  box(gift, color, 0, 0.4, 0, 1, 0.8, 1);
  box(gift, color, 0, 0.8, 0, 1.07, 0.15, 1.07);
  for (const side of [0, Math.PI / 2]) {
    box(gift, wrap, 0, 0.44, 0, 0.14, 0.90, 1.09).rotation.y = side;
  }
  for (const side of [-1, 1]) ball(gift, wrap, side * 0.14, 0.97, 0, 0.17, 0.08, 0.08).rotation.z = side * 0.48;
}

export function christmasTree(root: Parent, x: number, y: number, z: number, scale = 1) {
  const tree = group(root, x, y, z, 0.1, scale);
  soft(tree, 0, 0, 0, 9, 8);
  drum(tree, '#934337', 0, 0.36, 0, 1.38, 0.72, 1.13, 16);
  drum(tree, gold, 0, 0.64, 0, 1.57, 0.08, 1, 16);
  drum(tree, wood, 0, 1.04, 0, 0.46, 1.15);
  for (let layer = 0; layer < 6; layer++) {
    const r = 3.35 - 0.45 * layer, low = 1.15 + layer * 1.24, h = 3.52 - layer * 0.25;
    const tier = group(tree, 0, low, 0, layer * 0.7);
    const foliage = piece(tier, bough(layer), layer % 2 ? '#137161' : '#09564c', 0, h / 2, 0);
    foliage.scale.set(r, h, r);
    decorateTier(tier, r, h, layer);
  }
  const top = star(tree, 0, 10.04, 0, 0.97, lit('#ffea8d'));
  top.rotation.y = 0.10;
  glow(tree, 0, 10.08, 0.28, 4.7, '#ffb532');
  glow(tree, 0, 10.08, -0.28, 3.8);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4, r = 1.6 + rnd() * 1.12;
    parcel(tree, Math.sin(a) * r, 0, Math.cos(a) * r, 0.39 + rnd() * 0.6, ornament[i % ornament.length]);
  }
  soft(tree, 0, 0.008, 1.1, 9, 7, true);
}

function decorateTier(g: Parent, r: number, h: number, layer: number) {
  const count = 46 - 5 * layer;
  let last: Point | undefined;
  for (let i = 0; i <= count; i++) {
    const a = TAU * i / count;
    const wave = (1 + Math.cos(4 * a)) * 0.12;
    const y = 0.29 + wave, ring = r * (1.12 - y / h * 1.47);
    const p: Point = [Math.sin(a) * ring, y, Math.cos(a) * ring];
    if (last) rod(g, lit('#fcc15b'), last, p, 0.023);
    last = p;
    const lamp = i % 4 === 0 ? '#ff6842' : '#fff3af';
    ball(g, lit(lamp), ...p, 0.091);
    if (i % 4 === 2) glow(g, ...p, 0.72);
    if (i % 3 === 0) {
      const radius = r * 0.99;
      const c = ornament[(i + layer) % ornament.length];
      ball(g, c, radius * Math.sin(a), 0.10, radius * Math.cos(a), 0.17);
      ball(g, lit('#ffde88'), radius * Math.sin(a), 0.27, radius * Math.cos(a), 0.055);
    }
    if (i % 6 === 1) {
      const patch = ball(g, snow, p[0] * 0.70, y + 0.36, p[2] * 0.70, r * 0.15, 0.095, r * 0.08);
      patch.rotation.y = a;
      patch.rotation.x = 0.51;
    }
  }
}

export function wreath(g: Parent, x: number, y: number, z: number, size: number) {
  const w = group(g, x, y, z, 0, size);
  for (let i = 0; i < 14; i++) {
    const a = TAU * i / 14;
    ball(w, i % 2 ? pine : '#247456', Math.cos(a), Math.sin(a), 0, 0.36);
    if (i % 3 === 0) ball(w, ruby, Math.cos(a), Math.sin(a), 0.34, 0.18);
  }
  for (const s of [-1, 1]) ball(w, ruby, 0.3 * s, -0.9, 0.35, 0.47, 0.28, 0.22).rotation.z = s * 0.45;
}

export function streetLight(g: Parent, x: number, y: number, z: number) {
  const lamp = group(g, x, y, z);
  drum(lamp, dark, 0, 0.26, 0, 0.16, 0.52, 0.69);
  drum(lamp, dark, 0, 1.2, 0, 0.074, 2.2);
  drum(lamp, dark, 0, 2.18, 0, 0.23, 0.12);
  drum(lamp, lit('#ffe292'), 0, 2.47, 0, 0.16, 0.51, 1.31, 6);
  drum(lamp, dark, 0, 2.86, 0, 0.33, 0.28, 0.08, 6);
  ball(lamp, snow, 0, 2.96, 0, 0.19, 0.11, 0.19);
  glow(lamp, 0, 2.50, 0, 2.7);
  soft(lamp, 0, 0.038, 0, 4.5, 4.5, true);
}

export function snowman(g: Parent, x: number, y: number, z: number) {
  const pose = group(g, x, y, z, 0.3);
  soft(pose, 0, 0, 0, 2, 1.8);
  ball(pose, snow, 0, 0.45, 0, 0.52);
  ball(pose, snow, 0, 1.1, 0, 0.40);
  drum(pose, ruby, 0, 0.86, 0, 0.42, 0.16);
  box(pose, ruby, -0.18, 0.66, 0.43, 0.15, 0.45, 0.14);
  drum(pose, dark, 0, 1.43, 0, 0.48, 0.07);
  drum(pose, dark, 0, 1.63, 0, 0.31, 0.39);
  drum(pose, ruby, 0, 1.52, 0, 0.32, 0.09);
  for (const s of [-1, 1]) {
    ball(pose, dark, s * 0.15, 1.17, 0.36, 0.047);
    rod(pose, wood, [s * 0.32, 0.76, 0], [s * 0.85, 1.12, 0], 0.034);
  }
  drum(pose, '#ef762a', 0, 1.07, 0.51, 0.09, 0.33, 0.08).rotation.x = Math.PI / 2;
}
