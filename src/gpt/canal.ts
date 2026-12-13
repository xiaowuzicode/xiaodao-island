import * as T from 'three';
import { seeded } from '@/island/geo';
import { BRIDGE_Z, GROUND, MILL, QUAY, landDepth } from './layout';
import { garland, streetLight, wreath } from './festival';
import { ball, box, cream, dark, drum, glow, gold, group, lit, pack, piece, pine, rod, ruby, snow, TAU, wood, type Parent, type Point } from './workshop';

const brick = '#83483e', brickDark = '#693c3a', granite = '#969195', iron = '#233448';
const rnd = seeded(882);
const HALF_SPAN = 3.57;
const MIDDLE = (QUAY.west + QUAY.east) / 2;
const ARCH_RISE = 0.79;

function bankShape(edge: number, west: boolean) {
  const angle = Math.acos(edge / QUAY.xRadius);
  const start = west ? angle : -angle, end = west ? TAU - angle : angle;
  const shape = new T.Shape();
  const rim: T.Vector2[] = [];
  for (let j = 0; j <= 96; j++) {
    const a = start + (end - start) * j / 96;
    const x = QUAY.xRadius * Math.cos(a), z = QUAY.zRadius * Math.sin(a);
    if (j === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
    rim.push(new T.Vector2(x, z));
  }
  shape.closePath();
  return { shape, rim };
}

function quay(g: Parent, edge: number, west: boolean) {
  const { shape, rim } = bankShape(edge, west);
  const bed = new T.ExtrudeGeometry(shape, { depth: GROUND + 0.19, bevelEnabled: false });
  piece(g, bed.rotateX(-Math.PI / 2), brickDark, 0, -0.44, 0);
  const crust = new T.ExtrudeGeometry(shape, {
    depth: 0.135, bevelSegments: 3, bevelSize: 0.138, bevelThickness: 0.125,
  });
  piece(g, crust.rotateX(-Math.PI / 2), snow, 0, GROUND - 0.26, 0);
  for (let j = 1; j < rim.length; j++) {
    const a = rim[j-1], b = rim[j], mid = a.clone().lerp(b, 0.5);
    const span = group(g, mid.x, 0, mid.y, Math.atan2(a.y-b.y, b.x-a.x));
    const length = a.distanceTo(b);
    box(span, granite, 0, GROUND-0.29, 0, length + 0.045, 0.27, 0.29);
    box(span, '#384553', 0, 0.12, 0, length + 0.042, 0.42, 0.22);
    if (j % 4 === 0) {
      box(span, wood, 0, 0.99, 0.12, 0.18, 2.39, 0.25);
      box(span, snow, 0, 2.20, 0.12, 0.26, 0.09, 0.31);
    }
    if (j % 2 === 0) ball(span, snow, 0, 2.33, 0, length * 1.06, 0.18, 0.38);
    if (j % 3 === 0) box(span, brick, 0, 0.54 + rnd(), 0, length * 0.86, 0.18, 0.057);
  }
  canalWall(g, edge, west);
}

function canalWall(g: Parent, edge: number, west: boolean) {
  const wall = group(g, edge, 0, 0, west ? Math.PI / 2 : -Math.PI / 2);
  const half = landDepth(edge);
  box(wall, granite, 0, GROUND-0.27, 0.02, half * 2, 0.22, 0.29);
  box(wall, '#394b58', 0, 0.12, 0, half * 2, 0.36, 0.23);
  for (let i = 0; i < 8; i++) {
    const x = half * 2 * (i-3.5) / 8;
    box(wall, wood, x, 1.18, 0.16, 0.18, 2.64, 0.17);
    box(wall, snow, x, 2.515, 0.17, 0.21, 0.075, 0.20);
    for (let j = 0; j < 5; j++) {
      box(wall, j % 2 ? brick : '#a3624c', x + rnd() - 0.5, 0.52 + 0.295 * j, 0, 0.55, 0.18, 0.049);
    }
  }
}

const crossingY = (u: number) => GROUND + 0.028 + ARCH_RISE * (1 - u*u);
function arch() {
  const s = new T.Shape();
  s.moveTo(-HALF_SPAN,-0.44);
  for (let i = -24; i <= 24; i++) s.lineTo(i * HALF_SPAN / 24, crossingY(i/24) - 0.10);
  s.lineTo(HALF_SPAN,-0.44);
  s.lineTo(2.31,-0.44);
  s.lineTo(2.31,0.46);
  s.bezierCurveTo(2.31,3.41,-2.31,3.41,-2.31,0.46);
  s.lineTo(-2.31,-0.44);
  s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 1.73, bevelEnabled: false }).translate(0, 0, -0.865);
}

function canalBridge(g: Parent, z: number, scale: number) {
  const crossing = group(g, MIDDLE, 0, z);
  crossing.scale.z = scale;
  piece(crossing, arch(), brick, 0, 0, 0);
  for (let j = 0; j < 30; j++) {
    const u = (j + 0.5) / 15 - 1;
    const tile = box(crossing, snow, u * HALF_SPAN, crossingY(u)-0.05, 0, HALF_SPAN / 15 + 0.035, 0.15, 1.96);
    tile.rotation.z = Math.atan(-2 * ARCH_RISE * u / HALF_SPAN);
  }
  for (const side of [-1, 1]) {
    const rail = group(crossing, 0, 0, 0, side < 0 ? Math.PI : 0);
    decorativeRail(rail);
    for (let j = 0; j <= 20; j++) {
      const a = j * Math.PI / 20;
      const stone = box(rail, j % 2 ? '#ebc196' : '#b98a72', Math.cos(a) * 2.41, 0.46 + 2.29 * Math.sin(a), 0.875, 0.31, 0.247, 0.098);
      stone.rotation.z = a + Math.PI / 2;
      ball(rail, lit('#ffd97e'), Math.cos(a) * 2.44, 0.46 + 2.29 * Math.sin(a), 0.954, 0.063);
    }
    if (z === BRIDGE_Z) streetLight(rail, -HALF_SPAN, GROUND, 0.95);
  }
}

function decorativeRail(g: Parent) {
  let last: Point | undefined;
  for (let i = -12; i <= 12; i++) {
    const x = i / 12 * HALF_SPAN, y = crossingY(i / 12);
    const point: Point = [x, y+0.76, 0.86];
    rod(g, iron, [x,y,0.86], point, 0.028);
    if (last) rod(g, iron, last, point, 0.046);
    if (i % 6 === 0) ball(g, gold, x, y + 0.79, 0.86, 0.077);
    last = point;
  }
  for (const s of [-1,1]) {
    garland(g, [s*HALF_SPAN, GROUND+0.69, 0.93], [0,GROUND+1.46,0.93], 0.33, 11);
  }
  wreath(g, 0, GROUND+1.13, 0.99, 0.30);
}

export function waterfront(root: Parent) {
  quay(root, QUAY.west, true);
  quay(root, QUAY.east, false);
  canalBridge(root, BRIDGE_Z, 1);
  canalBridge(root, -8.27, 0.87);
  const mound = group(root, MILL.x, MILL.base, MILL.z);
  drum(mound, '#675b5f', 0, -1.67, 0, 4.1, 2.99, 0.89, 32);
  drum(mound, snow, 0, -0.16, 0, 3.82, 0.32, 0.98, 32);
  for (let i = 0; i < 27; i++) {
    const a = i * TAU / 27;
    ball(mound, snow, 3.7 * Math.cos(a), -0.18, 3.70 * Math.sin(a), 0.61, 0.21, 0.49);
  }
}

function launch(g: Parent, size: number, roof: boolean) {
  const hull = group(g, 0, 0, 0, 0, size);
  for (let i = 0; i < 21; i++) {
    const u = (i - 10) / 10, w = 1.88 * Math.sqrt(1 - 0.93 * u*u);
    const y = 0.48 + 0.23 * u ** 4;
    box(hull, pine, 0, y / 2 - 0.04, u * 2.47, w, y + 0.13, 0.258);
    box(hull, cream, 0, y + 0.061, u * 2.47, w + 0.035, 0.098, 0.255);
    box(hull, '#a96739', 0, y + 0.128, u * 2.47, w - 0.15, 0.062, 0.257);
  }
  if (roof) {
    box(hull, ruby, 0, 1, 0.05, 1.49, 0.85, 2.86);
    for (const s of [-1,1]) {
      for (let i = -2; i <= 2; i++) box(hull, lit('#ffca70'), s*0.75, 1.08, i * 0.55 + 0.04, 0.04, 0.53, 0.43);
      box(hull, lit('#ffdf85'), 0, 1.08, s*1.45 + 0.05, 1.28, 0.56, 0.06);
      garland(hull, [s*0.84,1.5,-1.55], [s*0.84,1.5,1.55], 0.20, 12);
    }
    box(hull, dark, 0, 1.52, 0.02, 1.74, 0.18, 3.21);
    box(hull, snow, 0, 1.66, 0.02, 1.70, 0.13, 3.17);
    drum(hull, iron, 0, 1.98, -0.92, 0.18, 0.68);
    drum(hull, ruby, 0, 2.24, -0.92, 0.20, 0.12);
  } else {
    for (const z of [-1,0,1]) box(hull, wood, 0, 0.8, z, 1.42, 0.12, 0.37);
  }
  drum(hull, wood, 0, 1.0, 2.07, 0.05, 0.87);
  ball(hull, lit('#ffde76'), 0, 1.48, 2.07, 0.145);
  glow(hull, 0, 1.52, 2.07, 1.58);
  pack(hull);
  hull.traverse(o => o.castShadow = false);
  return hull;
}

export function boats(scene: Parent) {
  const ferry = launch(scene, 1.04, true);
  const skiff = launch(scene, 0.62, false);
  ferry.position.set(14.91,0,13.65);
  ferry.rotation.y = -0.93;
  skiff.position.set(MIDDLE - 0.86, 0, 8.82);
  skiff.rotation.y = 0.15;
  return (t: number) => {
    ferry.position.y = Math.sin(t * 1.17) * 0.066;
    ferry.rotation.z = Math.cos(t * 1.06) * 0.043;
    ferry.rotation.x = Math.sin(t * 0.84) * 0.039;
    skiff.position.y = Math.sin(t * 1.63) * 0.053;
    skiff.rotation.z = Math.sin(t * 1.1) * 0.033;
  };
}
