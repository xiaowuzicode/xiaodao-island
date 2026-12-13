/** 海上浮轨。轨枕与车轮共用闭合曲线，列车从海面顺着长坡升空，再缓缓落向水面。 */
import * as T from 'three';
import { carriageRoof, engineFront } from './locomotive';
import { ball, box, drum, glow, gold, gradient, group, lit, pack, piece, rod, ruby, TAU, wood, type Parent } from './workshop';
import { RAIL_RADIUS, CAR_SPACING } from './layout';

const iron = '#283143', coach = '#aa2021', brass = '#ec973b';
export const LAP_SECONDS = 65;
const railSteps = 288;
const carriageHeight = 0.065;

function trackAt(a: number) {
  const lift = Math.pow((1 - Math.cos(a + 0.69)) / 2, 2.7);
  return new T.Vector3(
    RAIL_RADIUS.x * Math.sin(a),
    0.60 + lift * 5.70 + Math.cos(a * 4.0 + 0.5) * 0.11,
    RAIL_RADIUS.z * Math.cos(a),
  );
}

export function railPath() {
  const route = new T.CatmullRomCurve3(Array.from({ length: railSteps }, (_, i) => trackAt(TAU * i / railSteps)), true);
  route.arcLengthDivisions = railSteps * 3;
  return route;
}

function ribbon(route: T.CatmullRomCurve3, offset: number, h: number) {
  const pts: T.Vector3[] = [];
  for (let i = 0; i < railSteps; i++) {
    const u = i / railSteps, p = route.getPointAt(u), d = route.getTangentAt(u);
    pts.push(p.add(new T.Vector3(-d.z * offset, h, d.x * offset)));
  }
  return new T.CatmullRomCurve3(pts, true);
}

export function railway(root: Parent) {
  const route = railPath();
  for (const s of [-1, 1]) {
    const line = ribbon(route, s * 0.40, 0);
    piece(root, new T.TubeGeometry(line, railSteps, 0.083, 8, true), '#bf7133', 0, 0, 0);
    const glowLine = ribbon(route, s * 0.607, -0.11);
    piece(root, new T.TubeGeometry(glowLine, railSteps, 0.035, 6, true), lit('#ffca6b'), 0, 0, 0);
  }
  for (let i = 0; i < railSteps; i++) {
    const u = i / railSteps, p = route.getPointAt(u), d = route.getTangentAt(u);
    const tie = group(root, p.x, p.y - 0.123, p.z, Math.atan2(-d.z, d.x));
    box(tie, wood, 0, 0, 0, 0.178, 0.128, 1.39);
    if (i % 2 === 0) {
      for (const s of [-1, 1]) ball(tie, lit('#ffda7e'), 0, 0.025, 0.68 * s, 0.061);
    }
    if (i % 8 === 0) floatLantern(tie, p.y);
  }
}

function floatLantern(g: Parent, height: number) {
  drum(g, '#136267', 0, -0.18, 0, 0.65, 0.24, 1.20, 16);
  drum(g, gold, 0, -0.27, 0, 0.69, 0.057, 1, 16);
  drum(g, lit('#87ecdb'), 0, -0.35, 0, 0.39, 0.115, 1.50, 16);
  for (const s of [-1,1]) {
    ball(g, ruby, 0, -0.119, 0.73 * s, 0.165, 0.19, 0.16);
    ball(g, lit('#ffb042'), 0, -0.093, 0.85 * s, 0.085);
  }
  glow(g, 0, -0.41, 0, 2.38, '#35cfc4');
  if (height < 1.8) {
    const foam = piece(g, wake, lit('#618fa2'), 0, 0.16 - height, 0);
    foam.rotation.x = Math.PI / 2;
    foam.scale.set(1.33, 0.62, 1);
  } else {
    drum(g, lit('#ffd978'), 0, -0.57, 0, 0.028, 0.47);
    ball(g, lit('#ffa646'), 0, -0.88, 0, 0.13, 0.23, 0.13);
  }
}

const wake = new T.TorusGeometry(0.82, 0.013, 4, 30);

function buildCar(train: Parent, engine: boolean) {
  const car = group(train);
  box(car, iron, 0, 0.33, 0, 2.51, 0.23, 1.14);
  box(car, brass, 0, 0.49, 0, 2.42, 0.1, 1.12);
  for (const s of [-1, 1]) {
    for (const x of [-0.76, 0.76]) {
      drum(car, iron, x, 0.225, s * 0.432, 0.24, 0.14).rotation.x = Math.PI / 2;
      drum(car, ruby, x, 0.225, s * 0.51, 0.164, 0.035).rotation.x = Math.PI / 2;
      ball(car, brass, x, 0.225, s * 0.55, 0.062);
    }
    if (!engine) rod(car, brass, [-0.76, 0.21, s * 0.57], [0.76, 0.21, s * 0.57], 0.035);
  }
  const w = engine ? 0.99 : 2.35, cx = engine ? -0.62 : 0;
  box(car, coach, cx, 1.04, 0, w, 1.12, 1.06);
  box(car, iron, cx, 1.66, 0, w + 0.23, 0.19, 1.27);
  carriageRoof(car, cx, w);
  for (const side of [-1, 1]) {
    box(car, brass, cx, 0.8, side * 0.54, w, 0.056, 0.045);
    for (const dx of engine ? [0] : [-0.81, -0.27, 0.27, 0.81]) {
      box(car, lit('#ffdb80'), cx + dx, 1.23, side * 0.54, 0.40, 0.51, 0.036);
      box(car, wood, cx + dx, 1.33, side * 0.565, 0.40, 0.036, 0.015);
      box(car, wood, cx + dx, 1.23, side * 0.565, 0.029, 0.51, 0.015);
    }
  }
  if (engine) engineFront(car);
  pack(car);
  car.traverse(o => o.castShadow = false);
  return car;
}

export function createTrain(scene: Parent) {
  const train = group(scene);
  const cars = Array.from({ length: 4 }, (_, i) => buildCar(train, i === 0));
  const pistons = [-1, 1].map(s => {
    const lever = group(cars[0],0,0.21,s*0.576);
    rod(lever, brass, [-0.76,0,0],[0.76,0,0],0.036);
    for (const x of [-0.76,0.76]) ball(lever,gold,x,0,0,0.058);
    pack(lever);
    lever.traverse(o => o.castShadow = false);
    return lever;
  });
  const route = railPath();
  const spacing = CAR_SPACING / route.getLength();
  const tangent = new T.Vector3();
  const puffMat = new T.SpriteMaterial({ color: '#d5e4fc', map: gradient(), transparent: true, depthWrite: false });
  const steam = Array.from({ length: 10 }, () => {
    const p = new T.Sprite(puffMat.clone());
    scene.add(p);
    return p;
  });
  function ride(t: number) {
    const lead = 1 + t / LAP_SECONDS;
    cars.forEach((car, i) => {
      const position = (lead - i * spacing) % 1;
      route.getPointAt(position, car.position);
      route.getTangentAt(position, tangent);
      car.position.y += carriageHeight;
      car.rotation.order = 'YXZ';
      car.rotation.y = Math.atan2(-tangent.z, tangent.x);
      car.rotation.z = Math.asin(tangent.y);
    });
    const rotation = t * route.getLength() / (LAP_SECONDS * 0.24);
    for (const piston of pistons) {
      piston.position.x = 0.106 * Math.sin(rotation);
      piston.position.y = 0.225 + 0.106 * Math.cos(rotation);
    }
    steam.forEach((p, i) => {
      const age = (i / steam.length + t * 0.54) % 1;
      route.getPointAt((lead + spacing * 0.291 - age * 1.72 / LAP_SECONDS) % 1, p.position);
      p.position.y += 1.97 + age * 2.32;
      p.position.x -= age * age * 0.82;
      p.scale.setScalar(0.64 + age * 2.1);
      p.material.opacity = 0.71 * (1 - age) ** 1.5;
    });
  }
  return { ride, train, engine: cars[0], coach: cars[1] };
}
