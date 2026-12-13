import * as T from 'three';
import { ball, box, cream, dark, gold, group, piece, rod, snow, wood, type Parent } from './workshop';

export type Gable = 'step' | 'bell' | 'neck' | 'peak';
type Edge = [number, number];

// Half-profiles of a trapgevel, klokgevel, halsgevel and simple triangular gable.
// The same outline drives the wall face, projecting stone cap and line of snow.
function outline(style: Gable): Edge[] {
  if (style === 'peak') return [[1, 0], [0, 1]];
  if (style === 'step') {
    const profile: Edge[] = [[1, 0]];
    for (let i = 1; i <= 5; i++) {
      profile.push([(6-i)/5, i/5], [(5-i)/5, i/5]);
    }
    return profile;
  }
  const neck = style === 'neck';
  const foot = neck ? 0.22 : 0.10;
  const half = neck ? 0.38 : 0.29;
  const edge: Edge[] = [[1, 0], [1, foot]];
  const curve = new T.CubicBezierCurve(
    new T.Vector2(1, foot), new T.Vector2(0.75, foot + 0.02),
    new T.Vector2(half, 0.40), new T.Vector2(half, neck ? 0.62 : 0.84),
  );
  for (const p of curve.getPoints(12).slice(1)) edge.push([p.x, p.y]);
  if (neck) edge.push([half, 0.91], [half + 0.07, 0.91], [half + 0.07, 1], [0, 1]);
  else for (let i = 1; i <= 9; i++) {
    const a = i * Math.PI / 18;
    edge.push([half * Math.cos(a), 0.84 + 0.16 * Math.sin(a)]);
  }
  return edge;
}

const profiles = new Map<Gable, { face: T.ExtrudeGeometry; edge: Edge[] }>();
function gableGeometry(style: Gable) {
  const cached = profiles.get(style);
  if (cached) return cached;
  const half = outline(style);
  const edge: Edge[] = [...half, ...half.slice(0, -1).reverse().map(([x,y]): Edge => [-x, y])];
  const shape = new T.Shape(edge.map(([x, y]) => new T.Vector2(x, y)));
  shape.closePath();
  const face = new T.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
  const data = { edge, face };
  profiles.set(style, data);
  return data;
}

function cap(g: Parent, x0: number, y0: number, x1: number, y1: number) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const mid = group(g, (x0+x1) / 2, (y0+y1) / 2, 0.083);
  mid.rotation.z = Math.atan2(y0 - y1, x0 - x1);
  box(mid, cream, 0, 0, 0, len + 0.06, 0.109, 0.25);
  if (Math.abs(x0 - x1) > 0.04) box(mid, snow, 0, 0.072, 0, len + 0.07, 0.077, 0.26);
}

export function gable(g: Parent, style: Gable, wall: string, width: number, height: number) {
  const { edge, face } = gableGeometry(style);
  const radius = width / 2;
  piece(g, face, wall, 0, -0.025, 0).scale.set(radius, height, 1);
  for (let i = 1; i < edge.length; i++) {
    const [x0, y0] = edge[i-1], [x1, y1] = edge[i];
    cap(g, radius * x0, height * y0, radius * x1, height * y1);
  }
  // The hoisting beam and block are visible from the canal.
  box(g, wood, 0, height * 0.76, 0.36, 0.105, 0.144, 0.79);
  rod(g, dark, [0,height * 0.74,0.65], [0,height * 0.74-0.23,0.65], 0.019);
  ball(g, gold, 0, height * 0.74 - 0.25, 0.65, 0.051);
  if (style === 'neck') {
    for (const side of [-1, 1]) {
      ball(g, cream, side * radius * 0.87, height * 0.30, 0.10, 0.115);
    }
  }
}

/** A continuous snow-covered roof with two timber fascia boards and a capped ridge. */
export function pitchedRoof(g: Parent, y: number, width: number, depth: number, rise: number, color: string) {
  const run = width / 2, angle = Math.atan2(rise, run);
  const length = Math.hypot(rise, run);
  for (const side of [-1, 1]) {
    const plane = group(g, side * run / 2, y + rise / 2, 0);
    plane.rotation.z = -side * angle;
    box(plane, color, 0, 0, 0, length + 0.11, 0.17, depth);
    box(plane, snow, 0, 0.115, 0, length + 0.135, 0.13, depth);
    box(plane, dark, side * length / 2, -0.014, 0, 0.12, 0.15, depth + 0.035);
    for (let i = 0; i < 6; i++) {
      const z = (i / 6 - 5/12) * depth;
      ball(plane, snow, side * (length / 2 + 0.03), 0.111, z, 0.126, 0.11, depth * 0.11);
    }
  }
  rod(g, snow, [0,y+rise+0.13,-depth/2], [0,y+rise+0.13,depth/2], 0.12);
}
