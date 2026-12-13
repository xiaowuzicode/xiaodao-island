/** Narrow brick canal houses with deep sash windows and individually shaped front walls. */
import * as T from 'three';
import { sign } from '@/island/signs';
import { seeded } from '@/island/geo';
import { gable, pitchedRoof, type Gable } from './eaves';
import { garland, wreath } from './festival';
import { GROUND } from './layout';
import { ball, box, cream, dark, drum, glow, gold, group, lit, pine, ruby, snow, soft, type Parent } from './workshop';

const ivory = '#f8ead4', oak = '#55312b';
const wallColors = ['#a93429', '#de8c4c', '#116061', '#ad5432', '#36465e', '#d15c42', '#7d3436', '#458992'];
const shades = ['#ffca7b', '#ffe3a4', '#ffbd6c', '#ec8b41'];
const trim = '#dac7aa';
const rng = seeded(1701);
export const chimneys: T.Vector3[] = [];

type House = {
  x: number; z: number; turn: number; width: number; stories: number;
  color: number; gable: Gable; shop?: string;
};

const houses: House[] = [
  { x: -16.18, z: -0.59, turn: 0.20, width: 3.05, stories: 3, color: 2, gable: 'bell', shop: 'BROOD' },
  { x: -12.92, z: -1.25, turn: 0.20, width: 2.98, stories: 3, color: 0, gable: 'step' },
  { x: -13.58, z: -5.45, turn: 1.51, width: 3.16, stories: 4, color: 1, gable: 'neck' },
  { x: 0.02, z: -5.98, turn: 0.01, width: 3.09, stories: 3, color: 2, gable: 'step', shop: 'KAAS' },
  { x: 3.42, z: -6.00, turn: 0.01, width: 3.31, stories: 4, color: 0, gable: 'bell' },
  { x: 6.89, z: -6.02, turn: 0.01, width: 3.23, stories: 3, color: 1, gable: 'neck', shop: 'BOEKEN' },
  { x: 10.15, z: -5.93, turn: -0.04, width: 2.97, stories: 3, color: 4, gable: 'step' },
  { x: 13.47, z: -5.32, turn: -0.25, width: 3.12, stories: 3, color: 5, gable: 'peak' },
  { x: 8.42, z: -0.04, turn: -0.14, width: 3.21, stories: 2, color: 6, gable: 'step', shop: 'CAFÉ' },
  { x: 11.92, z: 0.41, turn: -0.14, width: 3.28, stories: 3, color: 7, gable: 'bell' },
  { x: 15.29, z: 0.92, turn: -0.16, width: 3.03, stories: 2, color: 0, gable: 'neck', shop: 'BLOEMEN' },
  { x: -3.97, z: -0.75, turn: -0.07, width: 3.01, stories: 2, color: 3, gable: 'bell', shop: 'POST' },
];

export function windowPane(root: Parent, x: number, y: number, z: number, w: number, h: number, shade = 0) {
  const g = group(root, x, y, z);
  box(g, oak, 0, 0, 0, w + 0.19, h + 0.22, 0.12);
  box(g, ivory, 0, 0, 0.047, w + 0.111, h + 0.117, 0.074);
  box(g, lit(shades[shade % shades.length]), 0, 0, 0.09, w, h, 0.02);
  box(g, '#775043', 0, 0, 0.115, 0.035, h, 0.04);
  for (const s of [-1, 1]) box(g, oak, 0, h * 0.168 * s, 0.117, w, 0.035, 0.038);
  box(g, trim, 0, -h / 2 - 0.115, 0.085, w + 0.29, 0.086, 0.247);
  box(g, snow, 0, -h / 2 - 0.068, 0.145, w + 0.24, 0.052, 0.194);
  box(g, ivory, 0, h / 2 + 0.105, 0.064, w + 0.22, 0.089, 0.14);
  if (shade !== 3) glow(g, 0, 0, 0.21, w * 2.45, '#ff8c31');
}

function entrance(g: Parent, x: number, z: number, door: string) {
  const frame = group(g, x, 0, z);
  box(frame, ivory, 0, 0.95, 0.041, 1.04, 1.89, 0.18);
  box(frame, door, 0, 0.93, 0.14, 0.854, 1.71, 0.076);
  box(frame, lit('#ffdc85'), 0, 1.49, 0.193, 0.69, 0.32, 0.041);
  for (const s of [-1, 1]) {
    box(frame, dark, s * 0.11, 1.49, 0.22, 0.028, 0.34, 0.033);
    box(frame, oak, s * 0.185, 0.51, 0.193, 0.296, 0.52, 0.025);
  }
  ball(frame, gold, 0.31, 0.91, 0.23, 0.045);
  wreath(frame, 0, 1.04, 0.221, 0.226);
  box(frame, '#7b6e6a', 0, 0.11, 0.24, 1.2, 0.21, 0.49);
  box(frame, snow, 0, 0.22, 0.25, 1.2, 0.071, 0.51);
  soft(frame, 0, 0.02, 0.55, 2.47, 2.6, true);
}

function storefront(g: Parent, width: number, label: string, color: string) {
  const w = width * 0.51;
  const bay = group(g, width * 0.16, 0, 0.095);
  box(bay, oak, 0, 1.02, 0, w + 0.14, 1.52, 0.21);
  box(bay, lit('#ffbf56'), 0, 1.01, 0.12, w, 1.13, 0.051);
  for (let j = -1; j <= 1; j++) {
    box(bay, ivory, j * w / 2, 1.08, 0.171, 0.06, 1.38, 0.054);
    drum(bay, j ? ruby : gold, j * w / 3.2, 0.56, 0.19, 0.119, 0.26);
  }
  box(bay, trim, 0, 0.44, 0.19, w + 0.22, 0.116, 0.32);
  box(bay, snow, 0, 1.73, 0.17, w + 0.31, 0.137, 0.41);
  const plaque = sign(bay, label, w + 0.12, 0.41, 0, 2.025, 0.138, { bg: color, fg: cream, border: '#dfbd7d' });
  if (plaque.material instanceof T.MeshStandardMaterial) {
    plaque.material.emissiveMap = plaque.material.map;
    plaque.material.emissive.setScalar(0.56);
  }
  glow(bay, 0, 1.1, 0.25, 2);
}

function brickwork(g: Parent, color: string, w: number, h: number) {
  const tint = new T.Color(color);
  const light = '#' + tint.clone().multiplyScalar(1.19).getHexString();
  const shade = '#' + tint.clone().multiplyScalar(0.80).getHexString();
  for (let n = 0; n < h * 6; n++) {
    const u = Math.floor(rng() * 9), v = Math.floor(rng() * (h - 0.46) / 0.147);
    const x = (u - 4 + (v % 2 ? 0.24 : -0.24)) * w / 10;
    box(g, n % 2 ? light : shade, x, 0.26 + v * 0.147, 0, w / 10, 0.108, 0.017);
  }
}

function topWindows(f: Parent, house: House, h: number, index: number) {
  const { width, stories } = house;
  for (let level = 1; level < stories; level++) {
    const y = 1.45 + level * 1.88;
    for (const s of [-1, 1]) {
      const x = s * width * 0.224;
      windowPane(f, x, y, 0, 0.715, 1.075, Math.floor(rng() * 4));
      if (level === 1 && index % 2) {
        box(f, pine, x, y - 0.665, 0.17, 0.92, 0.16, 0.28);
        for (const dx of [-0.31,0,0.31]) ball(f, ruby, x + dx, y - 0.56, 0.26, 0.084);
      }
    }
  }
  const attic = group(f, 0, h - 0.015, 0);
  gable(attic, house.gable, wallColors[house.color], width, 2.24);
  windowPane(attic, 0, 0.76, 0.169, 0.60, 0.73, index % 3);
  box(f, ivory, 0, h, 0.095, width + 0.05, 0.14, 0.20);
}

function house(root: Parent, house: House, index: number) {
  const { x, z, width, stories, turn, color, shop } = house;
  const g = group(root, x, GROUND, z, turn);
  const depth = 3.60, h = 0.57 + stories * 1.88;
  const material = wallColors[color];
  soft(g, 0, 0, 0, width + 2.6, depth + 2.1);
  box(g, material, 0, h / 2, 0, width, h, depth);
  box(g, '#645660', 0, 0.15, 0, width + 0.08, 0.30, depth + 0.11);
  box(g, ivory, 0, 2.34, 0, width + 0.058, 0.122, depth + 0.06);
  pitchedRoof(g, h - 0.10, width - 0.21, depth + 0.01, 1.91, '#283447');
  for (const side of [-1, 1]) {
    const f = group(g, 0, 0, side * depth / 2, side === 1 ? 0 : Math.PI);
    brickwork(f, material, width, h);
    entrance(f, -width * 0.228, 0, color % 2 ? pine : ruby);
    if (side === 1 && shop) storefront(f, width, shop, color % 2 ? '#345a55' : '#77252a');
    else windowPane(f, width * 0.202, 1.21, 0.01, 0.87, 1.16, index % 3);
    topWindows(f, house, h, index);
    garland(f, [-width/2, h-0.10, 0.19], [width/2, h-0.10, 0.19], 0.27, 12);
    if (index % 2 === 0) {
      const wall = group(g, side * width / 2, 0, 0, side * Math.PI / 2);
      for (let level = 0; level < stories; level++) windowPane(wall, 0, 1.28 + level * 1.88, 0, 0.76, 1.02, 1);
    }
  }
  if (index % 2) {
    const top = h + 1.93;
    box(g, '#7e4134', -0.84, top - 0.64, -0.77, 0.52, 2.25, 0.56);
    box(g, oak, -0.84, top + 0.49, -0.77, 0.69, 0.15, 0.69);
    box(g, snow, -0.84, top + 0.61, -0.77, 0.69, 0.12, 0.69);
    chimneys.push(g.localToWorld(new T.Vector3(-0.84, top + 0.62, -0.77)));
  }
}

export function buildVillage(g: Parent) {
  houses.forEach((spec, i) => house(g, spec, i));
}
