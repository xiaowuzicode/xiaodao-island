import * as T from 'three';
import { wreath } from './festival';
import { ball, box, cream, drum, glow, gold, group, lit, piece, pine, rod, ruby, snow, type Parent } from './workshop';

const brass = '#ecac47', iron = '#202f3e', red = '#ab2128';
const roofShapes = new Map<number, T.BufferGeometry>();

export function carriageRoof(g: Parent, cx: number, width: number) {
  let barrel = roofShapes.get(width);
  if (!barrel) {
    barrel = new T.CylinderGeometry(0.71, 0.71, width + 0.24, 20, 1, false, -Math.PI / 2, Math.PI);
    barrel.rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
    roofShapes.set(width, barrel);
  }
  piece(g, barrel, iron, cx, 1.64, 0).scale.y = 0.52;
  for (const s of [-1, 1]) {
    box(g, brass, cx, 1.64, 0.7 * s, width + 0.26, 0.082, 0.069);
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = cx + (u-0.5) * (width - 0.12);
      const y = 0.715 - 0.081 * Math.sin(Math.PI*u);
      ball(g, pine, x, y, s * 0.539, width/14, 0.097, 0.078);
      if (i % 2 === 0) ball(g, lit('#ffdd83'), x, y, s * 0.612, 0.043);
    }
    box(g, cream, cx + s * (width / 2 - 0.07), 1.06, 0, 0.058, 1.05, 1.11);
  }
  ball(g, snow, cx, 1.967, 0, width * 0.55, 0.10, 0.47);
  for (const s of [-1,1]) drum(g, brass, cx + s * (width / 2 - 0.21), 2.05, 0, 0.076, 0.12);
}

export function engineFront(g: Parent) {
  drum(g, pine, 0.52, 0.91, 0, 0.425, 1.38).rotation.z = Math.PI / 2;
  for (const x of [0.1, 0.74, 1.20]) drum(g, brass, x, 0.91, 0, 0.445, 0.089).rotation.z = Math.PI / 2;
  drum(g, iron, 1.27, 0.91, 0, 0.40, 0.13).rotation.z = Math.PI / 2;
  drum(g, iron, 0.81, 1.55, 0, 0.138, 0.59, 1.57);
  drum(g, red, 0.81, 1.83, 0, 0.241, 0.17);
  drum(g, gold, 0.81, 1.92, 0, 0.24, 0.073);
  drum(g, brass, 0.14, 1.38, 0, 0.155, 0.22);
  ball(g, brass, 0.14, 1.49, 0, 0.162, 0.12, 0.162);
  const nose = group(g, 1.36, 0.935, 0, Math.PI / 2);
  wreath(nose, 0, 0, 0, 0.325);
  ball(nose, lit('#fff2a0'), 0, 0.025, 0.06, 0.17);
  glow(nose, 0, 0.05, 0.25, 2.13);
  for (let i = -3; i <= 3; i++) {
    rod(nose, ruby, [i*0.13,-0.46,0], [i*0.17,-0.79,0.39], 0.045);
  }
  box(nose, gold, 0, -0.78, 0.4, 1.19, 0.058, 0.086);
}
