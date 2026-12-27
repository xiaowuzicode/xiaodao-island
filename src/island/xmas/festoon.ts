/**
 * 屋檐灯串和松杉彩灯：照建岛时记下的线（buildings.ts 的 festoons：山墙人字边、两侧屋檐、店面门头）挂一串串小灯泡，
 * 天黑后一闪一闪，整座镇子像在过节。每栋房子挑一种灯：彩色或暖白，相邻的房子错开。
 * 同色同闪烁组的灯泡合成一个 InstancedMesh（几百颗灯只要十来次绘制）；再画一根细电线把灯连起来，近看才不像悬空的珠子。
 */
import * as THREE from 'three';
import { festoons, type FestoonLine, type FestoonTree } from '@/island/buildings';
import { starGeo } from '@/island/xmas/decor';
import type { Twinkle } from '@/island/xmas/glow';

export const FESTOON = {
  /** 灯泡间距、半径（米）；垂下来的灯串每隔 hook 米挂一个钩、中间最多垂 sag 米。 */
  gap: 0.34, radius: 0.075, hook: 0.95, sag: 0.11,
  /** 彩灯的几种颜色（按顺序轮着挂）、暖白灯的颜色、电线颜色。 */
  colors: ['#e0402f', '#f3c454', '#3fae6a', '#3f8fd0'],
  warm: '#ffd98a',
  wire: '#3a3128',
  /** 松杉上的灯：一棵绕几圈、多少颗（手机端减半），顶上的金星多大（相对树的缩放）。 */
  tree: { turns: 4.5, bulbs: 24, mobileBulbs: 12, star: 0.3, gold: '#f3c454' },
} as const;

/**
 * 一棵松树或杉树上的灯：沿树冠外缘螺旋绕上去（尺寸照 props.ts 的树冠：松树三层六棱锥到 3.6 米高，杉树是拉长的球冠，中心 2.6 米）。
 * 返回灯泡位置和树尖位置（放星星）。
 */
function treeSpiral(t: FestoonTree, n: number) {
  const pine = t.kind === 'pine', pts: THREE.Vector3[] = [];
  const y0 = 1.05, y1 = pine ? 3.45 : 4.15;
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1), y = y0 + u * (y1 - y0), a = t.rot + u * Math.PI * 2 * FESTOON.tree.turns;
    const r = pine ? 1.3 - u * 1.0 : 0.75 * Math.sqrt(Math.max(0, 1 - ((y - 2.6) / 1.9) ** 2)) + 0.05;
    pts.push(new THREE.Vector3(t.x + Math.cos(a) * r * t.s, t.y + y * t.s, t.z + Math.sin(a) * r * t.s));
  }
  return { pts, top: new THREE.Vector3(t.x, t.y + (pine ? 3.78 : 4.55) * t.s, t.z) };
}

/** 沿一条折线按间距取点；sag 的线在两个钩之间往下垂。 */
function sample(line: FestoonLine, gap: number) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < line.pts.length - 1; i++) {
    const a = line.pts[i], b = line.pts[i + 1], len = a.distanceTo(b), n = Math.max(1, Math.round(len / gap));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const t = k / n, p = a.clone().lerp(b, t);
      if (line.sag) {
        const hooks = Math.max(1, Math.round(len / FESTOON.hook)), u = (t * hooks) % 1;
        p.y -= Math.sin(u * Math.PI) * FESTOON.sag;
      }
      out.push(p);
    }
  }
  return out;
}

/** 按建岛时记下的线挂灯；建完把记录关掉（别的页面、重建都不再记）。 */
export function buildFestoons(glow: Twinkle, mobile: boolean) {
  const group = new THREE.Group();
  const buckets = new Map<string, { color: string; phase: number; pts: THREE.Vector3[] }>();
  const wire: number[] = [];
  // 按房子数「第几栋」，每三栋里有一栋挂暖白灯，其余挂彩灯
  const owners = new Map<string, number>();
  festoons.lines.forEach((line) => {
    if (!owners.has(line.owner)) owners.set(line.owner, owners.size);
    const warmOnly = owners.get(line.owner)! % 3 === 1;
    const pts = sample(line, FESTOON.gap);
    pts.forEach((p, i) => {
      const color = warmOnly ? FESTOON.warm : FESTOON.colors[i % FESTOON.colors.length];
      const phase = i % 3, key = `${color}|${phase}`;
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { color, phase, pts: [] }));
      b.pts.push(p);
      if (i > 0) wire.push(...pts[i - 1].toArray(), ...p.toArray());
    });
  });
  // 松杉：一半挂彩灯、一半挂暖白灯，每棵顶上一颗金星
  const stars: { p: THREE.Vector3; s: number; rot: number }[] = [];
  festoons.trees.forEach((t, j) => {
    const { pts, top } = treeSpiral(t, mobile ? FESTOON.tree.mobileBulbs : FESTOON.tree.bulbs);
    pts.forEach((p, i) => {
      const color = j % 2 ? FESTOON.warm : FESTOON.colors[i % FESTOON.colors.length];
      const phase = (i + j) % 3, key = `${color}|${phase}`;
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { color, phase, pts: [] }));
      b.pts.push(p);
    });
    stars.push({ p: top, s: t.s, rot: t.rot });
  });
  const trees = festoons.trees.length;
  festoons.on = false;
  festoons.lines.length = 0;
  festoons.trees.length = 0;

  const geo = new THREE.SphereGeometry(FESTOON.radius, 7, 5), m = new THREE.Matrix4();
  for (const { color, phase, pts } of buckets.values()) {
    const mesh = new THREE.InstancedMesh(geo, glow.get(color, phase), pts.length);
    pts.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
    mesh.castShadow = mesh.receiveShadow = false;
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  if (stars.length) {
    const star = new THREE.InstancedMesh(starGeo(FESTOON.tree.star), glow.get(FESTOON.tree.gold, 0), stars.length), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    stars.forEach(({ p, s, rot }, i) => star.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(up, rot), new THREE.Vector3(s, s, s))));
    star.castShadow = star.receiveShadow = false;
    star.computeBoundingSphere();
    group.add(star);
  }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  group.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: FESTOON.wire })));
  return { group, trees, bulbs: [...buckets.values()].reduce((n, b) => n + b.pts.length, 0) };
}
