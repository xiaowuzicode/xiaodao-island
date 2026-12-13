/** The stalls share a counter height. All food and equipment sit on that local plane. */
import * as T from 'three';
import { seeded } from '@/island/geo';
import { parcel } from './festival';
import { ball, box, cream, dark, drum, glow, gold, group, lit, piece, pine, rod, ruby, snow, TAU, wood, type Parent } from './workshop';

const rng = seeded(504);
const sugar = lit('#fff5df'), berry = '#db101f', copper = '#b3622d';
const handle = new T.TorusGeometry(0.082, 0.023, 6, 14);
const panRim = new T.TorusGeometry(0.42, 0.025, 6, 24);

export function skewer(g: Parent, length = 5) {
  const step = 0.157;
  drum(g, '#e8b976', 0, 0.24 + step * length / 2, 0, 0.014, 0.45 + length * step, 1, 7);
  for (let j = 0; j < length; j++) {
    const y = 0.34 + step * j, r = 0.093 - j * 0.0025;
    ball(g, j % 2 ? berry : '#f22822', 0, y, 0, r, r * 0.93, r);
    ball(g, sugar, -0.036, y + 0.041, r * 0.78, 0.019, 0.022, 0.013);
    ball(g, lit('#ff854c'), 0.026, y + 0.048, -r * 0.72, 0.012);
  }
}

function basket(g: Parent, x: number, z: number) {
  drum(g, '#ce8743', x, 0.14, z, 0.19, 0.29, 1.23);
  drum(g, wood, x, 0.279, z, 0.225, 0.024);
  for (const h of [0.06,0.25]) drum(g, '#f2bd73', x, h, z, 0.206 + h*0.14, 0.036);
}

export function hawthorns(g: Parent) {
  for (const side of [-1, 1]) {
    basket(g, side * 0.92, 0.08);
    for (let j = -2; j <= 2; j++) {
      const fan = group(g, side * 0.92 + j * 0.047, 0.205, 0.05);
      fan.rotation.z = -j * 0.168;
      skewer(fan, j === 0 ? 6 : 5);
    }
  }
  box(g, wood, 0, 0.06, 0.08, 1.14, 0.11, 0.48);
  box(g, cream, 0, 0.122, 0.08, 1.06, 0.026, 0.44);
  for (let j = 0; j < 2; j++) {
    const stick = group(g, -0.50, 0.21, -0.04 + j * 0.21);
    stick.rotation.z = -Math.PI / 2;
    skewer(stick, 5);
  }
  for (let i = 0; i < 2; i++) {
    const branch = group(g, -1.70, -0.96, -0.09, -0.29, 0.88);
    if (i === 0) {
      drum(branch, wood, 0, 0.49, 0, 0.061, 0.98);
      drum(branch, '#d4a554', 0, 1.24, 0, 0.20, 0.89, 0.74);
      for (const y of [0.91,1.52]) drum(branch, ruby, 0, y, 0, 0.213 - (y-0.9)*0.07, 0.071);
      drum(branch, wood, 0, 0.075, 0, 0.33, 0.17);
    }
    for (let j = -2; j <= 2; j++) {
      const pos = group(branch, 0.065 * j, 1.41 - i * 0.55, 0.06 + i * 0.088);
      pos.rotation.z = -j * (0.189 + i * 0.15);
      pos.rotation.x = i * 0.65;
      skewer(pos);
    }
  }
}

export function chocolate(g: Parent) {
  const jug = group(g, -0.93, 0, 0);
  drum(jug, copper, 0, 0.338, 0, 0.273, 0.68);
  for (const h of [0.096,0.64]) drum(jug, gold, 0, h, 0, 0.297, 0.043);
  drum(jug, '#da9248', 0, 0.74, 0, 0.29, 0.16, 0.38);
  ball(jug, wood, 0, 0.858, 0, 0.061);
  rod(jug, copper, [0.19,0.31,0], [0.41,0.55,0], 0.057);
  for (let i = 0; i < 5; i++) {
    const mug = group(g, -0.4 + i * 0.368, 0, i % 2 === 0 ? 0.153 : -0.084, -0.23);
    drum(mug, i % 2 === 0 ? ruby : pine, 0, 0.14, 0, 0.12, 0.28, 1.12);
    piece(mug, handle, cream, 0.141, 0.153, 0);
    drum(mug, cream, 0, 0.27, 0, 0.14, 0.03);
    drum(mug, '#68351f', 0, 0.286, 0, 0.113, 0.013);
    for (let j = 0; j < 3; j++) ball(mug, snow, 0.053*Math.cos(j*2), 0.313, 0.053*Math.sin(j*2), 0.048);
    rod(mug, cream, [0.05,0.23,0], [0.129,0.49,0], 0.019);
    ball(mug, ruby, 0.128, 0.48, 0, 0.026);
  }
}

function waffle(g: Parent, x: number, y: number, z: number, tilt = 0) {
  const cookie = group(g, x, y, z);
  cookie.rotation.x = tilt;
  drum(cookie, '#ffb747', 0, 0, 0, 0.245, 0.082, 1, 20);
  drum(cookie, '#a35420', 0, 0, 0, 0.25, 0.027, 1, 20);
  for (let i = -3; i <= 3; i++) {
    const u = i * 0.064, d = 2 * Math.sqrt(0.237 ** 2 - u*u);
    box(cookie, '#c47326', u, 0.04, 0, 0.023, 0.012, d);
    box(cookie, '#c47326', 0, 0.042, u, d, 0.012, 0.023);
  }
}

export function waffles(g: Parent) {
  for (const x of [-0.92,-0.28,0.36]) {
    drum(g, ivoryPlate, x, 0.066, 0, 0.282, 0.12, 1.06);
    const layers = x < -0.5 ? 4 : 3;
    for (let i = 0; i < layers; i++) waffle(g, x, 0.18 + i * 0.083, 0);
    if (x < -0.5) waffle(g, x + 0.09, 0.31, 0.269, 1.39);
  }
  const iron = group(g, 1.02, 0, 0.03);
  box(iron, dark, 0, 0.093, 0, 0.53, 0.15, 0.49);
  drum(iron, '#404854', 0, 0.196, 0, 0.247, 0.10);
  waffle(iron, 0, 0.276, 0);
  drum(iron, '#464e53', 0, 0.45, -0.28, 0.256, 0.115).rotation.x = 1.73;
  box(iron, wood, 0, 0.74, -0.36, 0.18, 0.12, 0.08);
}

const ivoryPlate = '#ffead2';
export function chestnuts(g: Parent) {
  const pan = group(g, -0.67, 0.046, 0);
  drum(pan, dark, 0, 0.063, 0, 0.43, 0.13);
  drum(pan, lit('#ff711f'), 0, 0.15, 0, 0.385, 0.076);
  drum(pan, '#4e3935', 0, 0.25, 0, 0.38, 0.19, 1.14);
  piece(pan, panRim, copper, 0, 0.346, 0).rotation.x = Math.PI / 2;
  glow(pan, 0, 0.147, 0.24, 1.02, '#ff611e');
  for (let i = 0; i < 29; i++) {
    const u = Math.sqrt(i/29), a = i * 2.4;
    const nut = group(pan, Math.sin(a) * u * 0.358, 0.374 + 0.107 * (1-u), Math.cos(a) * u * 0.358, a);
    ball(nut, i % 2 ? '#954521' : '#6e3119', 0,0,0, 0.073,0.077,0.061);
    box(nut, '#f7b052', 0,0.073,0, 0.074,0.011,0.018);
  }
  rod(pan, wood, [-0.22,0.39,0], [-0.45,0.79,-0.04], 0.034);
  for (let i = 0; i < 4; i++) {
    const bag = group(g, 0.109 + 0.326 * i, 0, i % 2 ? -0.064 : 0.146);
    drum(bag, '#e9b377', 0, 0.19, 0, 0.09, 0.36, 1.82, 6);
    for (let k = 0; k < 5; k++) {
      const angle = k * TAU / 5;
      ball(bag, '#88391a', 0.076 * Math.sin(angle), 0.36 + rng() * 0.058, 0.076 * Math.cos(angle), 0.066);
    }
  }
}

export function gifts(g: Parent) {
  for (let i = 0; i < 5; i++) {
    const x = i * 0.497 - 1;
    parcel(g, x, 0, 0, 0.37 + rng()*0.11, [pine, ruby, gold][i % 3]);
    if (i === 1 || i === 4) parcel(g, x, 0.42, 0, 0.32, ruby);
  }
}
