/** Canal railings, bicycles and the long lamp-lit promenade. */
import * as T from 'three';
import { GROUND, landDepth, QUAY } from './layout';
import { ball, box, dark, gold, group, lit, piece, rod, ruby, snow, wood, type Parent, type Point } from './workshop';

const tire = new T.TorusGeometry(0.302, 0.026, 6, 28);
const iron = '#233b47';

function bicycle(root: Parent, x: number, z: number, turn: number, color: string) {
  const g = group(root, x, GROUND, z, turn, 1.07);
  g.rotation.z = -0.025;
  const axle: Point = [-0.54,0.327,0], pedal: Point = [-0.04,0.32,0];
  const front: Point = [0.54,0.327,0], seat: Point = [-0.19,0.865,0], bar: Point = [0.384,0.906,0];
  for (const center of [axle,front]) {
    piece(g, tire, dark, ...center);
    for (let j = 0; j < 6; j++) {
      const dx = Math.sin(j * Math.PI / 6) * 0.29, dy = Math.cos(j * Math.PI / 6) * 0.29;
      rod(g, '#b3bcbb', [center[0]-dx,center[1]-dy,0], [center[0]+dx,center[1]+dy,0], 0.008);
    }
    ball(g, gold, ...center, 0.04);
  }
  for (const [a,b] of [[axle,seat],[axle,pedal],[seat,pedal],[pedal,bar],[bar,front],[seat,bar]]) rod(g, color, a, b, 0.023);
  rod(g, iron, bar, [0.33,1.08,0], 0.025);
  rod(g, iron, [0.33,1.08,-0.22], [0.33,1.08,0.22], 0.021);
  box(g, wood, -0.21,0.897,0,0.25,0.083,0.12);
  box(g, '#bc7846', 0.61,0.82,0,0.31,0.23,0.30);
  ball(g, snow, 0.61,0.938,0,0.16,0.061,0.16);
  ball(g, lit('#ffbd50'), 0.77,0.84,0,0.043);
}

function fence(g: Parent, start: number, end: number) {
  const n = Math.ceil((end-start) / 1.47);
  let last: Point | undefined;
  for (let i = 0; i <= n; i++) {
    const x = start + (end-start) * i / n, z = landDepth(x) - 0.29;
    const y = GROUND + 0.69;
    const current: Point = [x, y, z];
    box(g, iron, x, GROUND + 0.36, z, 0.096, 0.748, 0.096);
    ball(g, gold, x, y+0.057, z, 0.089);
    if (last) {
      rod(g, iron, last, current, 0.049);
      rod(g, snow, [last[0],y+0.051,last[2]], [x,y+0.051,z], 0.033);
      rod(g, iron, [last[0],y-0.43,last[2]], [x,y-0.43,z], 0.033);
      for (let j = 1; j < 5; j++) {
        const u = j / 5;
        const xx = last[0]*(1-u) + x*u, zz = last[2]*(1-u) + z*u;
        box(g, iron, xx, y-0.22, zz, 0.034,0.45,0.034);
        ball(g, lit('#ffdf97'), xx, y+0.015, zz+0.076, 0.047);
      }
    }
    last = current;
  }
}

export function promenade(root: Parent) {
  fence(root, QUAY.east + 0.16, 8.98);
  fence(root, -17.36, -15.1);
  fence(root, 12.90, 16.48);
  bicycle(root, -4.95, 10.23, 1.23, ruby);
  bicycle(root, 7.14, 11.71, 0.23, '#247b7a');
  bicycle(root, 8.65, 2.49, -0.14, '#d15e22');
  bicycle(root, -12.11, 0.79, -0.72, '#e39331');
}
