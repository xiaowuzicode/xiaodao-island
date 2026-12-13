import * as T from 'three';
import { garland, parcel, wreath } from './festival';
import { CLOCK, GROUND, MILL } from './layout';
import { windowPane } from './village';
import { ball, box, cream, dark, drum, glow, gold, group, lit, pack, piece, pine, rod, ruby, snow, star, TAU, type Parent } from './workshop';

const teal = '#205760', ink = '#162938', limestone = '#f4dbb6';
const timber = '#633b2c', patina = '#3f867e';

function clock(g: Parent, y: number, z: number) {
  const f = group(g, 0, y, z);
  drum(f, gold, 0, 0, 0, 0.87, 0.21, 1, 32).rotation.x = Math.PI / 2;
  drum(f, lit('#ffe5a2'), 0, 0, 0.09, 0.76, 0.09, 1, 32).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = TAU * i / 12;
    box(f, timber, Math.sin(a) * 0.65, Math.cos(a) * 0.65, 0.15, 0.06, 0.16, 0.045).rotation.z = -a;
  }
  rod(f, dark, [0, 0, 0.17], [-0.29, 0.29, 0.17], 0.055);
  rod(f, dark, [0, 0, 0.17], [0.45, 0.27, 0.17], 0.04);
  glow(f, 0, 0, 0.28, 3.3);
}

function belfry(root: Parent) {
  const g = group(root, 0, 9.78, 0, Math.PI/8);
  drum(g, ink, 0, 0.36, 0, 2.28, 0.95, 0.62, 8);
  drum(g, snow, 0, 0.69, 0, 2.08, 0.72, 0.65, 8);
  drum(g, patina, 0, 1.17, 0, 1.34, 0.32, 1, 8);
  drum(g, '#a27038', 0, 1.98, 0, 0.62, 1.13, 0.5);
  drum(g, gold, 0, 1.52, 0, 0.73, 0.123);
  for (let i = 0; i < 8; i++) {
    const col = group(g, 0, 0, 0, i * TAU / 8);
    drum(col, limestone, 0, 2.07, 1.03, 0.099, 1.69);
    ball(col, lit('#ffecae'), 0, 1.32, 1.21, 0.079);
  }
  glow(g, 0, 1.91, 0.64, 3.86);
  drum(g, teal, 0, 2.93, 0, 1.25, 0.24, 1.12, 8);
  drum(g, snow, 0, 3.11, 0, 1.44, 0.17, 0.91, 8);
  const cap = [[1.37, 3.16], [0.81, 3.53], [0.69, 3.85], [0.81, 4.07],
    [0.64, 4.5], [0.27, 4.79], [0.078, 5.97], [0, 5.99]];
  piece(g, new T.LatheGeometry(cap.map(([x, y]) => new T.Vector2(x,y)), 16), patina, 0, 0, 0);
  for (const [r, y] of [[0.82, 4.07],[0.30, 4.77]]) drum(g, gold, 0, y, 0, r, 0.10);
  star(g, 0, 6.16, 0, 0.56).rotation.y = -Math.PI / 8;
  glow(g, 0, 6.15, 0.22, 2.7);
}

export function clockHouse(root: Parent) {
  const g = group(root, CLOCK.x, GROUND, CLOCK.z, 0.06);
  const brick = '#983d31';
  box(g, brick, 0, 4.82, 0, 3.83, 9.64, 3.83);
  for (const [y, height, color] of [[0.39,0.78,'#85665a'],[3.45,0.23,limestone],[6.45,0.20,limestone],[9.41,0.25,cream],[9.73,0.29,snow]] as const) {
    box(g, color, 0, y, 0, 4.07, height, 4.07);
  }
  for (let i = 0; i < 4; i++) {
    const f = group(g, 0, 0, 0, i * Math.PI / 2);
    const face = group(f, 0, 0, 1.92);
    for (const s of [-1, 1]) {
      box(face, limestone, s * 1.8, 4.79, 0, 0.25, 9.6, 0.14);
      windowPane(face, s * 0.67, 4.96, 0, 0.64, 1.54, 1);
      for (let j = 0; j < 10; j++) box(face, limestone, s * 1.69, 0.56 + j * 0.89, 0, 0.55, 0.19, 0.14);
    }
    clock(face, 7.94, 0.08);
    garland(face, [-1.93, 9.42, 0.17], [1.93, 9.42, 0.17], 0.38, 14);
    box(face, limestone, 0, 1.2, 0.09, 1.90, 2.4, 0.2);
    drum(face, limestone, 0, 2.4, 0.10, 0.95, 0.18, 1, 24).rotation.x = Math.PI/2;
    drum(face, lit('#ffc779'), 0, 2.27, 0.179, 0.77, 0.095, 1, 24).rotation.x = Math.PI/2;
    box(face, pine, 0, 1.17, 0.18, 1.51, 2.34, 0.15);
    box(face, gold, 0, 1.12, 0.27, 0.033, 2.18, 0.032);
    wreath(face, 0, 1.57, 0.33, 0.4);
  }
  belfry(g);
}

function millGallery(g: Parent) {
  const y = 3.69;
  drum(g, timber, 0, y, 0, 3.19, 0.26, 1, 24);
  drum(g, snow, 0, y + 0.16, 0, 3.24, 0.12, 1, 24);
  const rail = new T.TorusGeometry(3.12, 0.055, 6, 32);
  for (let i = 0; i < 32; i++) {
    const post = group(g, 0, y, 0, TAU * i / 32);
    box(post, cream, 0, 0.56, 3.12, 0.066, 0.90, 0.069);
    if (i % 2 === 0) rod(post, timber, [0,-1.37,2.20], [0,-0.11,3.02], 0.078);
    ball(post, lit(i % 3 ? '#ffdc80' : '#ff653e'), 0, -0.084, 3.22, 0.087);
    if (i % 4 === 0) glow(post, 0, -0.08, 3.27, 1);
  }
  for (const dy of [0.55,0.99]) piece(g, rail, cream, 0, y + dy, 0).rotation.x = Math.PI/2;
}

function millBody(root: Parent) {
  const g = group(root, MILL.x, MILL.base, MILL.z, MILL.yaw);
  drum(g, '#a04a32', 0, 1.85, 0, 2.49, 3.70, 0.87, 16);
  drum(g, '#583c3d', 0, 0.27, 0, 2.59, 0.54, 0.99, 16);
  drum(g, '#1d5951', 0, 6.41, 0, 2.15, 5.15, 0.67, 8).rotation.y = Math.PI/8;
  for (let i = 0; i < 8; i++) {
    const face = group(g, 0, 0, 0, TAU * i / 8);
    if (i === 0) {
      box(face, limestone, 0, 1.16, 2.47, 1.42, 2.32, 0.18);
      box(face, pine, 0, 1.07, 2.6, 1.13, 2.14, 0.12);
      wreath(face, 0, 1.38, 2.73, 0.32);
      box(face, snow, 0, 0.11, 2.77, 1.61, 0.22, 0.50);
    } else windowPane(face, 0, 1.91, 2.35, 0.68, 0.92, 0);
    windowPane(face, 0, 5.73, 1.81, 0.59, 0.86, 1);
    rod(face, '#91a58b', [-0.81,3.92,1.98], [-0.54,8.99,1.34], 0.051);
  }
  millGallery(g);
  drum(g, ruby, 0, 8.95, 0, 1.65, 0.32, 1, 16);
  drum(g, limestone, 0, 9.56, 0, 1.56, 1.06, 0.91, 16);
  const hat = [[1.89,9.99],[1.90,10.25],[1.72,10.81],[1.17,11.26],[0.62,11.47],[0.01,11.54]];
  piece(g, new T.LatheGeometry(hat.map(([r, y]) => new T.Vector2(r,y)),24), ink, 0, 0, 0);
  ball(g, snow, 0, 11.09, 0, 1.46, 0.51, 1.45);
  drum(g, gold, 0, 11.93, 0, 0.046, 1.32);
  for (let i = 0; i < 3; i++) box(g, [ruby,cream,'#2a5498'][i], 0.61, 12.54 - i*0.19, 0, 1.16, 0.20, 0.05);
  drum(g, timber, 0, MILL.hub, 1.76, 0.23, 2.88).rotation.x = Math.PI / 2;
  parcel(g, 1.51, 0, 2.58, 0.80, ruby);
  parcel(g, 2.25, 0, 2.21, 0.59, gold);
}

function sail(g: Parent, angle: number) {
  const blade = group(g);
  blade.rotation.z = angle;
  const r = MILL.reach;
  box(blade, timber, 0, r / 2, 0, 0.195, r, 0.18);
  box(blade, ruby, -0.101, r / 2, 0.095, 0.08, r - 0.06, 0.05);
  // Slender open lattice at the hub, linen stretched over the outer two thirds.
  box(blade, '#ffe2a8', 0.49, 4.08, 0, 0.91, 3.73, 0.045);
  for (let j = 0; j <= 14; j++) {
    const y = 1.06 + j * 0.352;
    box(blade, j % 3 ? '#895544' : timber, 0.45, y, 0.05, 1.17, 0.049, 0.059);
    if (j % 2 === 0) ball(blade, lit('#ffe5a4'), 1.026, y, 0.065, 0.051);
  }
  for (const dx of [0.38,0.69,0.99]) box(blade, timber, dx, 3.51, 0.075, 0.042, r - 1.07, 0.05);
  box(blade, ruby, 0.47, r - 0.11, 0.13, 1.2, 0.21, 0.066);
}

export function windmill(island: Parent, scene: Parent) {
  millBody(island);
  const tower = group(scene, MILL.x, MILL.base + MILL.hub, MILL.z, MILL.yaw);
  const rotor = group(tower, 0, 0, 3.23);
  for (let i = 0; i < 4; i++) sail(rotor, i * TAU / 4);
  drum(rotor, ruby, 0, 0, 0.17, 0.56, 0.40, 1, 16).rotation.x = Math.PI / 2;
  drum(rotor, gold, 0, 0, 0.38, 0.41, 0.12, 1, 16).rotation.x = Math.PI / 2;
  star(rotor, 0, 0, 0.48, 0.31);
  pack(rotor);
  rotor.traverse(o => o.castShadow = false);
  return { tower, spin(t: number) { rotor.rotation.z = -0.60 - t * 0.27; } };
}
