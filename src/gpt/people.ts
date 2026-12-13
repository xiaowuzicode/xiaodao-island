import * as T from 'three';
import { ball, box, cream, dark, drum, gold, group, lit, pack, piece, rod, ruby, snow, soft, wood, type Parent } from './workshop';
import { GROUND } from './layout';
import { skewer } from './treats';

const scarfKnit = new T.TorusGeometry(0.214, 0.055, 6, 16);
const smile = new T.TorusGeometry(0.064, 0.011, 5, 10, Math.PI * 0.71);

function face(g: Parent, hat: string, merchant: boolean) {
  const skin = '#ffca99';
  ball(g, skin, 0, 1.067, 0, 0.289, 0.291, 0.288);
  ball(g, '#653e30', 0, 1.13, -0.052, 0.312, 0.29, 0.265);
  for (const s of [-1, 1]) {
    ball(g, skin, s * 0.274, 1.049, 0, 0.057, 0.072, 0.055);
    ball(g, '#251f27', s * 0.104, 1.10, 0.267, 0.031, 0.041, 0.022);
    ball(g, lit('#fff3cc'), s * 0.104 + 0.006, 1.114, 0.287, 0.008);
    ball(g, '#eb8b70', s * 0.169, 1.038, 0.226, 0.051, 0.025, 0.021);
  }
  piece(g, smile, '#842d29', 0, 1.056, 0.281).rotation.z = -0.855 * Math.PI;
  ball(g, '#ed9773', 0, 1.057, 0.29, 0.033);
  ball(g, hat, 0, 1.34, -0.02, 0.326, 0.241, 0.32);
  drum(g, merchant ? cream : hat, 0, 1.257, 0, 0.338, 0.114, 0.99, 24);
  for (let i = 0; i < 20; i++) {
    const a = Math.PI * i / 10;
    ball(g, merchant ? cream : hat, 0.318 * Math.sin(a), 1.25, 0.318 * Math.cos(a), 0.038, 0.065, 0.04);
  }
  ball(g, snow, 0, 1.612, -0.03, 0.108);
}

function boot(g: Parent, x: number, skate = false) {
  const knee = group(g, x, 0.36, 0);
  box(knee, dark, 0, -0.144, 0, 0.157, 0.34, 0.176);
  ball(knee, '#442d2a', 0, -0.275, 0.036, 0.10, 0.092, 0.176);
  if (skate) box(knee, cream, 0, -0.372, 0.04, 0.032, 0.039, 0.33);
  return knee;
}

export function movingFeet(person: T.Group, skating: boolean) {
  const feet = [-1,1].map(s => {
    const leg = boot(person, s * 0.11, skating);
    pack(leg);
    return leg;
  });
  return (angle: number, speed: number) => {
    const stride = Math.sin(angle) * speed;
    feet.forEach((leg, i) => {
      const step = i === 0 ? stride : -stride;
      leg.rotation.x = skating ? Math.max(0,step) * 0.57 : step * 0.46;
      leg.rotation.z = skating ? (i ? 1 : -1) * (0.091 + 0.38*Math.max(0,step)) : 0;
    });
  };
}

export function villager(parent: Parent, jacket: string, hat: string, merchant = false, moving = false) {
  const g = group(parent);
  for (const s of [-1, 1]) {
    if (!moving) boot(g, s * 0.11);
    const y = merchant ? 0.684 : 0.617;
    const z = merchant ? 0.166 : 0.03;
    ball(g, jacket, s * 0.26, y, z, 0.095, 0.221, 0.106).rotation.set(merchant ? -1.18 : -0.25, 0, s * 0.28);
    ball(g, merchant ? '#ffca99' : dark, s * 0.325, merchant ? 0.655 : 0.423, merchant ? 0.335 : 0.095, 0.098);
  }
  drum(g, jacket, 0, 0.58, 0, 0.281, 0.52, 0.82, 16);
  ball(g, jacket, 0, 0.76, 0, 0.25, 0.156, 0.23);
  for (const y of [0.43, 0.579, 0.715]) ball(g, gold, 0, y, 0.266 - (y-0.43)*0.11, 0.024);
  face(g, hat, merchant);
  const scarf = merchant ? ruby : hat;
  piece(g, scarfKnit, scarf, 0, 0.848, 0).rotation.x = Math.PI / 2;
  box(g, scarf, 0.117, 0.72, 0.227, 0.10, 0.266, 0.066);
  if (merchant) box(g, '#ffeed2', 0, 0.593, 0.249, 0.329, 0.446, 0.060);
  return g;
}

function stroll(g: Parent, jacket: string, hat: string, candy: boolean) {
  const person = villager(g, jacket, hat, false, true);
  if (candy) {
    const stick = group(person, 0.334, 0.409, 0.11, 0, 0.83);
    stick.rotation.z = -0.235;
    stick.rotation.x = 0.21;
    skewer(stick, 4);
    ball(person, dark, 0.32, 0.47, 0.11, 0.105);
  } else {
    box(person, '#c38545', -0.35, 0.246, 0.122, 0.295, 0.298, 0.198);
    for (const s of [-1,1]) rod(person, wood, [-0.35 + s*0.11,0.38,0.11], [-0.327,0.466,0.09], 0.013);
  }
  soft(person, 0, 0, 0, 1.08, 0.84);
  const stride = movingFeet(person,false);
  pack(person);
  person.traverse(o => o.castShadow = false);
  return { person, stride };
}

export function shoppers(root: Parent) {
  const pair = [stroll(root, '#c03332', '#ffd473', true), stroll(root, '#265974', '#c63138', false)];
  pair[0].person.scale.setScalar(0.84);
  return (time: number) => {
    // Slow down at each end of the promenade, then turn back towards the stalls.
    const a = time * 0.187 + 0.60;
    const x = 2.31 + Math.sin(a) * 6.18;
    const heading = Math.atan2(Math.cos(a), -0.10);
    pair.forEach(({ person, stride: step }, i) => {
      const walk = time * 7.6 + i;
      const stride = Math.abs(Math.cos(a));
      step(walk, stride);
      person.position.set(x + i * 0.47, GROUND + 0.038, 9.94 + i * 0.67 - 0.022 * (x-1)**2);
      person.rotation.set(0, heading, stride * 0.046 * Math.sin(walk), 'YXZ');
    });
  };
}
