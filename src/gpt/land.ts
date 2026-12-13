import { seeded } from '@/island/geo';
import { ball, box, drum, gold, group, lit, rock, rod, snow, TAU, wood, type Parent } from './workshop';
import { christmasTree, evergreen, garland, parcel, snowman, streetLight } from './festival';
import { promenade } from './garden';
import { GROUND, PIER, QUAY, RAIL_RADIUS, RINK, TREE, onQuay } from './layout';
import { buildVillage } from './village';
import { clockHouse } from './landmarks';
import { station } from './station';
import { market } from './market';
import { waterfront } from './canal';

const rnd = seeded(9317);
const drumRim = '#8196b0';

function iceFloes(g: Parent) {
  for (let i = 0; i < 92; i++) {
    const a = rnd() * TAU, d = 1.12 + rnd() * 0.84;
    const x = Math.cos(a) * QUAY.xRadius * d, z = Math.sin(a) * QUAY.zRadius * d;
    if (z > 8 && x > -19 && x < 19) continue;
    if (Math.abs(Math.hypot(x/RAIL_RADIUS.x, z/RAIL_RADIUS.z) - 1) < 0.13) continue;
    if (Math.hypot(x-20, z) < 4.98) continue;
    const r = 0.16 + rnd() * 0.98;
    rock(g, '#6492ac', x, -0.074, z, r * 1.5, r * 0.30, r).rotation.y = a;
    rock(g, snow, x, 0.046, z, r * 1.42, r * 0.21, r * 0.98).rotation.y = a;
  }
}

function boardwalk(g: Parent) {
  const dock = group(g, PIER.x, 0, PIER.z, PIER.turn);
  for (let i = 0; i <= PIER.length * 2; i++) {
    box(dock, i % 3 ? '#945c44' : '#ac7449', 0, 0.91, i * 0.5, 2.45, 0.15, 0.48);
    if (i < 7) {
      const height = (7 - i) * 0.208;
      box(dock, wood, 0, 0.97 + height / 2, i * 0.5, 2.4, height, 0.53);
      box(dock, '#c49774', 0, 0.97 + height, i * 0.5, 2.46, 0.062, 0.54);
    }
    if (i % 4 !== 0 && i !== PIER.length * 2) continue;
    for (const s of [-1, 1]) {
      drum(dock, wood, s * 1.12, 0.64, i * 0.5, 0.142, 2.0);
      ball(dock, snow, s * 1.12, 1.66, i * 0.5, 0.16, 0.087, 0.16);
    }
  }
  for (const s of [-1, 1]) {
    streetLight(dock, s * 1.11, 1, PIER.length);
    rod(dock, wood, [s * 1.12, 3, 0], [s * 1.12, 1.61, 3.6], 0.07);
    for (const z of [0, 2, 3.6]) {
      const height = 2.1 - z * 0.39;
      drum(dock, wood, s * 1.12, 0.96 + height / 2, z, 0.087, height);
    }
    garland(dock, [s * 1.12, 1.61, 4], [s * 1.12, 1.55, 6], 0.24, 6);
  }
  parcel(dock, 0.67, 1, PIER.length - 0.53, 0.65);
  parcel(dock, 0.65, 1, PIER.length - 1.23, 0.56, gold);
}

function trees(g: Parent) {
  for (let i = 0; i < 89; i++) {
    const a = i * 2.4;
    const x = Math.sin(a) * (18.7 - rnd()*2.5), z = -7.91 - rnd() * 5.1;
    if (!onQuay(x,z) || !onQuay(x-0.48,z-0.63) || !onQuay(x+0.48,z-0.63)) continue;
    if (Math.abs(x + 8.7) < 3.9 && z > -9.97) continue;
    evergreen(g, x, GROUND, z, 2.65 + rnd() * 3.84, i % 6 !== 2);
  }
  for (const [x, z, h] of [
    [-17.86,-3.51,4.42],[-16.47,-4.73,3.67],[-17.75,2.86,4.61],[-16.76,5.78,3.29],
    [-5.52,1.85,3.4],[-1.22,-2.56,3.6],[5.35,-2.63,4.45],[6.20,1.93,2.95],
    [14.33,4.02,2.83],[17.47,3.72,4.51],[16.38,-3.82,4.11],[17.45,-2.68,3.4],
    [18.42,1.28,3.59],[15.13,6.30,2.79],[-2.62,3.20,2.42],[-5.47,9.09,2.43],
  ]) evergreen(g, x, GROUND, z, h);
}

function square(g: Parent) {
  christmasTree(g, TREE.x, GROUND, TREE.z, 1.13);
  snowman(g, 5.19, GROUND, 3.33);
  snowman(g, -15.23, GROUND, 7.37);
  for (const [x,z] of [[-5.89, 11.70], [13.92, 7.07],
    [-16.69, 1.91], [-11.83, 6.31], [6.43, 4.83], [-1.88, -1.97], [15.29, 4.64],
    [-5.60,-2.26],[-11.77,-3.41],[-4.26,-9.1],[10.57,-9.09]]) streetLight(g,x,GROUND,z);
  for (const [x,z] of [[-16.97,2.23],[-11.93,1.28],[4.71,4.13],[13.03,2.98]]) {
    drum(g, wood, x, GROUND+2, z, 0.067, 4);
    ball(g, lit('#ffebad'), x, GROUND+4.04,z,0.127);
  }
  garland(g, [-16.97,6.39,2.23],[-11.93,6.39,1.28],0.83,14,true);
  garland(g, [4.71,6.39,4.13],[13.03,6.39,2.98],0.8,18,true);
}

function rink(g: Parent) {
  const pool = group(g, RINK.x, GROUND+0.02, RINK.z, RINK.turn);
  const ice = drum(pool, '#81cbe2', 0, 0.04, 0, RINK.rx, 0.12, 1, 48);
  ice.scale.z = RINK.rz;
  for (let i = 0; i < 40; i++) {
    const a = TAU * i / 40;
    const x = Math.sin(a) * RINK.rx, z = Math.cos(a) * RINK.rz;
    ball(pool, drumRim, x, 0.065, z, 0.30, 0.15, 0.33);
    ball(pool, snow, x, 0.171, z, 0.32, 0.117 + rnd()*0.1, 0.34);
  }
  for (let i = 0; i < 24; i++) {
    const a = rnd() * TAU;
    const scratch = box(pool, '#bdeaf2', Math.sin(a)*rnd()*1.73,0.11,Math.cos(a)*rnd()*2.21,0.28 + rnd()*0.7,0.008,0.025);
    scratch.rotation.y = rnd()*TAU;
  }
  return pool;
}

export function buildLand(root: Parent) {
  waterfront(root);
  station(root);
  iceFloes(root);
  trees(root);
  buildVillage(root);
  clockHouse(root);
  square(root);
  boardwalk(root);
  promenade(root);
  market(root);
  return rink(root);
}
