import * as T from 'three';
import { sign } from '@/island/signs';
import { GROUND, MARKET, type Stall } from './layout';
import { garland, parcel, wreath } from './festival';
import { villager } from './people';
import { chocolate, chestnuts, gifts, hawthorns, waffles } from './treats';
import { ball, box, cream, dark, drum, glow, gold, gradient, group, lit, pine, rod, ruby, snow, soft, star, wood, type Parent } from './workshop';

const menus = { tanghulu: hawthorns, chestnuts, waffles, cocoa: chocolate, gifts };
const brass = '#db9d4a', board = '#925133', edge = '#52291d';
const lightGold = lit('#ffe39a');
const HALF = 1.47;
const COUNTER = 0.955;
const accents = ['#386253', '#bc2826', '#b56020', '#a23224', '#265878'];

function booth(g: Parent, color: string) {
  soft(g, 0, 0, 0, 4.8, 3.86);
  box(g, edge, 0, 0.093, 0, 3.2, 0.18, 1.88);
  for (let i = 0; i < 11; i++) {
    const x = (i-5) * 0.27;
    box(g, i % 2 ? '#a86842' : board, x, 1.35, -0.804, 0.266, 2.54, 0.115);
    box(g, i % 2 ? board : '#86422b', x, 0.504, 0.734, 0.266, 0.80, 0.12);
  }
  box(g, color, 0, 0.515, 0.821, 2.8, 0.57, 0.09);
  for (const height of [0.24,0.78]) box(g, brass, 0, height, 0.873, 2.78, 0.04, 0.045);
  for (const s of [-1,1]) {
    box(g, wood, s * HALF, 0.61, 0, 0.124, 1.09, 1.76);
    for (const side of [-1,1]) {
      box(g, edge, s * HALF, 1.39, side * 0.79, 0.153, 2.69, 0.149);
      box(g, brass, s * HALF, 1.173, side * 0.79, 0.175, 0.092, 0.169);
    }
    rod(g, board, [s*HALF,1.73,-0.78], [s*HALF,2.51,0.43], 0.072);
    box(g, cream, s * 1.295, 0.512, 0.905, 0.045, 0.52, 0.043);
  }
  box(g, '#d7935a', 0, COUNTER-0.06, 0.714, 3.25, 0.12, 0.71);
  box(g, brass, 0, COUNTER-0.098, 1.075, 3.24, 0.034, 0.025);
  for (const x of [-0.96,0,0.96]) star(g, x, 0.513, 0.906, 0.17, x === 0 ? lightGold : gold);
  soft(g, 0, 0.028, 1.15, 4.25, 3.18, true);
}

function canopy(g: Parent, color: string) {
  const stripe = 3.51 / 13;
  for (const side of [-1,1]) {
    const panel = group(g, 0, 2.85, side * 0.559);
    panel.rotation.x = side * 0.461;
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * stripe;
      const cloth = j % 2 === 0 ? color : '#ffe7b0';
      box(panel, cloth, x, 0, 0, stripe + 0.003, 0.092, 1.31);
      ball(panel, cloth, x, -0.048, side * 0.656, stripe/2, 0.144, 0.059);
    }
    box(panel, snow, 0, 0.053, -side * 0.328, 3.57, 0.12, 0.68);
    box(g, wood, 0, 2.48, side * 0.81, 3.42, 0.11, 0.126);
  }
  rod(g, snow, [-1.806,3.20,0], [1.806,3.20,0], 0.115);
  for (const side of [-1,1]) {
    for (let i = 0; i < 14; i++) {
      const x = (i-6.5)*0.25;
      const y = 2.44 - 0.13 * Math.cos(3.6*x);
      ball(g, pine, x, y, side*1.044, 0.186, 0.112, 0.127);
      ball(g, i % 3 ? lightGold : lit('#ff6454'), x, y-0.084, side*1.165, 0.058);
      if (i % 4 === 2) glow(g, x, y-0.09, side*1.19, 0.62);
    }
  }
}

function nameplate(g: Parent, stall: Stall) {
  const a = group(g, 0, 2.96, 0.944);
  box(a, edge, 0, 0, 0, 2.46, 0.67, 0.145);
  const plaque = sign(a, stall.name, 2.39, 0.595, 0, 0, 0.087, {
    bg: stall.color, fg: '#fff0cc', border: '#f3bf6e', w: 704, h: 180, font: 108,
  });
  if (plaque.material instanceof T.MeshStandardMaterial) {
    plaque.material.emissiveMap = plaque.material.map;
    plaque.material.emissive.setScalar(0.70);
  }
  for (const side of [-1,1]) {
    star(a, 1.36 * side, 0, 0.13, 0.159);
    box(a, wood, 0.81 * side, -0.36, -0.037, 0.096, 0.5, 0.116);
    glow(a, 0.97 * side, -0.26, 0.03, 0.89, '#ffae53');
  }
  box(a, snow, 0, 0.346, 0.015, 2.53, 0.093, 0.206);
}

function display(g: Parent, stall: Stall, index: number) {
  const seller = villager(g, index % 2 ? '#135e4c' : '#ae3633', accents[index], true);
  seller.position.set(0, 0.25, -0.07);
  seller.rotation.y = -0.13 + index * 0.057;
  seller.scale.setScalar(1.20);
  const counter = group(g, 0, COUNTER, 0.739);
  menus[stall.id](counter);
  for (const side of [-1,1]) {
    box(g, wood, side * 0.98, 1.27, -0.535, 0.79, 0.11, 0.36);
    for (let i = 0; i < 3; i++) {
      const x = side * (0.73 + i * 0.26);
      drum(g, index % 2 ? pine : ruby, x, 1.501, -0.53, 0.089, 0.326);
      drum(g, gold, x, 1.68, -0.53, 0.095, 0.065);
    }
    ball(g, lightGold, side * 1.213, 2.047, 0.35, 0.10, 0.136, 0.10);
    rod(g, dark, [side * 1.213,2.20,0.35], [side * 1.213,2.86,0.35], 0.022);
    glow(g, side * 1.21, 2.057, 0.39, 1.71);
  }
  wreath(g, 0, 1.90, -0.66, 0.323);
  garland(g, [-1.39,2.28,-0.53], [1.39,2.28,-0.53], 0.22, 11);
}

function walkway(g: Parent) {
  for (let i = 0; i < 35; i++) {
    const x = -5.26 + i * 0.539, z = 9.63 - 0.0217 * (x-1.0)**2;
    for (let j = -2; j <= 2; j++) {
      box(g, (i + j) % 2 ? '#b9a9a1' : '#afa6a2', x, 0.017, z + j * 0.357, 0.526, 0.042, 0.343);
    }
  }
  for (const x of [-5.89, 1.83, 13.83]) {
    const post = 8.92 - 0.024 * (x-1.35)**2;
    drum(g, wood, x, 2.11, post, 0.065, 4.22);
    ball(g, lightGold, x, 4.28, post, 0.092);
  }
  garland(g, [-5.89,4.21,7.66], [1.83,4.21,8.92], 0.46, 22, true);
  garland(g, [1.83,4.21,8.92], [13.83,4.21,5.18], 0.46, 22, true);
}

export function market(root: Parent) {
  const street = group(root, 0, GROUND, 0);
  walkway(street);
  for (const [i, stall] of MARKET.entries()) {
    const g = group(street, stall.x, 0, stall.z, stall.turn);
    booth(g, stall.color);
    canopy(g, stall.color);
    display(g, stall, i);
    nameplate(g, stall);
    if (stall.id === 'gifts') {
      parcel(g, 1.65, 0, 0.89, 0.68, pine);
      parcel(g, 1.52, 0, 1.48, 0.49, ruby);
    }
  }
}

export function steam(scene: Parent) {
  const texture = gradient();
  const puffs: { sprite: T.Sprite; base: T.Vector3; phase: number }[] = [];
  for (const { id, x, z, turn } of MARKET) {
    if (id !== 'chestnuts' && id !== 'cocoa') continue;
    const origin = new T.Vector3(id === 'cocoa' ? 0.3 : -0.67, GROUND + 1.39, 0.74);
    origin.applyAxisAngle(new T.Vector3(0,1,0), turn).add(new T.Vector3(x,0,z));
    for (let i = 0; i < 8; i++) {
      const mat = new T.SpriteMaterial({ map: texture, color: '#ffefd3', transparent: true, depthWrite: false });
      const sprite = new T.Sprite(mat);
      scene.add(sprite);
      puffs.push({ sprite, base: origin, phase: i / 8 });
    }
  }
  return (t: number) => {
    for (const { sprite, base, phase } of puffs) {
      const a = (t * 0.56 + phase) % 1;
      sprite.position.copy(base);
      sprite.position.y += a * 0.98;
      sprite.position.x += Math.sin(t * 2 + a * 5.4) * 0.109;
      sprite.scale.setScalar(0.21 + a * 0.43);
      sprite.material.opacity = 0.55 * Math.sin(a * Math.PI) * (1-a);
    }
  };
}
