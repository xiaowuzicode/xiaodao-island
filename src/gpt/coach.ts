import * as T from 'three';
import { contact } from './occlusion';
import { roundedBox } from '@/island/geo';
import { ball, box, drum, glow, group, lit, piece, rod, star, TAU, type Parent, type Point } from './workshop';
import { bell, brass, fuse, gilt, leaf, leather, oval, pearl, scarlet, sweep, wine, wool } from './sculpt';
import { santa } from './santa';

const carmine = '#b3192a', lacquer = '#8c1122', trim = '#f8bb47';
const hullWidth = 0.77;
const sideProfile = new T.Shape();
sideProfile.moveTo(-1.42,1.97);
sideProfile.bezierCurveTo(-0.96,2.06,-0.92,1.08,-0.27,1.06);
sideProfile.bezierCurveTo(0.35,1.025,0.74,1.01,1.11,1.36);
sideProfile.bezierCurveTo(1.37,1.63,1.72,1.37,1.51,1.03);
sideProfile.bezierCurveTo(1.30,0.77,1.05,0.573,0.62,0.57);
sideProfile.lineTo(-0.74,0.57);
sideProfile.bezierCurveTo(-1.29,0.58,-1.33,1.29,-1.42,1.97);
const shell = new T.ExtrudeGeometry(sideProfile, {
  depth: 0.091, bevelEnabled: true, bevelSegments: 3, bevelThickness: 0.042, bevelSize: 0.036, curveSegments: 17,
}).translate(0,0,-0.046).rotateY(-Math.PI/2);
const panelOutline = sideProfile.getPoints(16);

function body(frame: Parent) {
  const car = group(frame);
  piece(car,roundedBox(1.60,0.29,2.23,0.13),lacquer,0,0.52,-0.004);
  piece(car,roundedBox(1.52,0.32,1.81,0.15),carmine,0,0.714,0.031);
  piece(car,roundedBox(1.49,0.32,1.01,0.12),leather,0,0.892,0.19);
  piece(car,roundedBox(1.56,0.77,0.29,0.13),wine,0,0.726,1.17).rotation.x=0.30;
  piece(car,roundedBox(1.54,1.34,0.28,0.12),carmine,0,0.613,-1.11).rotation.x=-0.195;
  for (const side of [-1,1]) {
    piece(car,shell,carmine,side*hullWidth,0,0);
    const foot = side*0.621;
    rod(car,lacquer,[foot,0.14,-0.79],[foot,0.65,-0.94],0.064);
    rod(car,lacquer,[foot,0.14,0.71],[foot,0.61,0.94],0.064);
  }
  fuse(car);
}

function runner(fittings: Parent, x: number) {
  const path: Point[] = [[x,0.278,-1.53],[x,0.141,-1.26],[x,0.109,-0.55],[x,0.109,0.60],
    [x,0.173,1.15],[x,0.329,1.56],[x,0.594,1.78],[x,0.84,1.80],[x,0.946,1.65],[x,0.847,1.54]];
  sweep(fittings,trim,path,[0.033,0.076,0.067,0.060,0.080,0.038],12);
  oval(fittings,brass,x,0.847,1.54,0.062);
  for (const s of [-1,1]) {
    sweep(fittings,brass,[[x,0.14,s*0.88],[x,0.28,s*0.60],[x,0.55,s*0.48],[x,0.62,s*0.22]],[0.059,0.043,0.05]);
    oval(fittings,brass,x,0.144,s*0.788,0.104,0.079,0.083);
  }
}

function gilding(frame: Parent) {
  const fittings = group(frame);
  for (const s of [-1,1]) {
    runner(fittings,s*0.621);
    const border = panelOutline.map(({ x,y }): Point => [s*0.839,y,x]);
    const path = new T.CatmullRomCurve3(border.map(p=>new T.Vector3(...p)),true);
    piece(fittings,new T.TubeGeometry(path,102,0.044,9,true),brass,0,0,0);
    const ornament = group(fittings,s*0.876,0.839,0.031,s*Math.PI/2);
    star(ornament,0,0,0,0.189,brass);
    for (const dir of [-1,1]) {
      sweep(ornament,trim,[[dir*0.195,0,0],[dir*0.501,-0.052,0],[dir*0.814,-0.031,0],[dir*1.008,0.12,0],[dir*0.92,0.19,0]],
        [0.005,0.024,0.028,0.017,0.004]);
      for (let i=0; i<4; i++) oval(ornament,brass,dir*(0.315+0.163*i),0.066,0,0.027);
    }
    rod(fittings,trim,[s*0.74,0.916,1.32],[s*0.74,1.60,1.36],0.031);
  }
  rod(fittings,brass,[-0.788,1.436,1.398],[0.788,1.436,1.398],0.056);
  rod(fittings,brass,[-0.78,1.913,-1.39],[0.78,1.913,-1.39],0.071);
  fuse(fittings,gilt);
}

function parcel(g: Parent, x: number, y: number, z: number, size: number, color: string, ribbon: string, tilt: number) {
  const gift = group(g,x,y,z,tilt,size);
  gift.rotation.z = tilt*0.40;
  piece(gift,roundedBox(0.94,0.80,0.94,0.06),color,0,0,0);
  piece(gift,roundedBox(1.01,0.157,1.01,0.052),color,0,0.73,0);
  for (const a of [0,Math.PI/2]) box(gift,ribbon,0,0.45,0,0.134,0.92,1.034).rotation.y=a;
  for (const s of [-1,1]) sweep(gift,ribbon,[[0,0.91,0],[0.15*s,1.09,0],[0.31*s,1.06,0],[0.26*s,0.95,0],[0,0.921,0]],
    [0.041,0.040,0.049]);
}

function sack(frame: Parent) {
  const cargo = group(frame,0,0.832,-0.792,-0.106);
  const bag = new T.LatheGeometry([[0.04,0],[0.43,0.04],[0.59,0.21],[0.644,0.63],[0.61,0.92],[0.49,1.18],
    [0.35,1.38],[0.51,1.51],[0.52,1.65],[0.415,1.64],[0.28,1.41]].map(([x,y])=>new T.Vector2(x,y)),44);
  const points = bag.getAttribute('position');
  for (let i=0;i<points.count;i++) {
    const a = Math.atan2(points.getZ(i),points.getX(i)), y = points.getY(i);
    const ripple = Math.sin(a*8)*y**3;
    const r = 1 + 0.014*ripple;
    points.setXYZ(i, points.getX(i)*r, y+0.009*ripple, points.getZ(i)*r-0.069*y);
  }
  bag.computeVertexNormals();
  piece(cargo,bag,leaf,0,0,0);
  const tie = new T.TorusGeometry(0.389,0.043,7,30);
  for (const h of [1.337,1.403]) piece(cargo,tie,brass,0,h,-0.091).rotation.x=Math.PI/2;
  for (let j=0;j<13;j++) {
    const a = j * TAU/13;
    const pin = group(cargo,0.627*Math.sin(a),0.788+0.097*Math.sin(4*a),0.627*Math.cos(a)-0.051,a);
    star(pin,0,0,0,0.072,brass);
  }
  parcel(cargo,-0.236,1.457,-0.117,0.446,scarlet,wool,0.44);
  parcel(cargo,0.191,1.527,-0.232,0.371,brass,scarlet,-0.25);
  parcel(cargo,0.339,1.411,0.052,0.319,'#58abbc',pearl,0.55);
  const cane = group(cargo,-0.08,1.67,-0.398,-0.16);
  cane.rotation.z=0.21;
  sweep(cane,pearl,[[0,-0.19,0],[0,0.36,0],[-0.055,0.51,0],[-0.22,0.52,0],[-0.28,0.41,0]],
    [0.049,0.054,0.046]);
  for (const h of [0.02,0.14,0.26,0.38]) drum(cane,scarlet,0,h,0,0.057,0.054).rotation.z=0.33;
  fuse(cargo);
}

export function makeCoach() {
  const frame = new T.Group();
  body(frame);
  gilding(frame);
  sack(frame);
  for (const s of [-1,1]) {
    const light = group(frame,s*0.678,1.45,1.32);
    drum(light,lit('#ffe48e'),0,0.095,0,0.093,0.16,1,8);
    drum(light,trim,0,0.217,0,0.124,0.107,0.24,8);
    glow(light,0,0.135,0.061,0.78);
    const trimGroup = group(frame,s*0.884,1.314,-1.104,Math.PI/2*s);
    for (let i=0;i<7;i++) ball(trimGroup,leaf,(i-3)*0.070,Math.sin(i*1.7)*0.047,0.03,0.085);
    bell(trimGroup,0,-0.13,0.098,0.096);
    fuse(trimGroup);
  }
  contact(frame,[[0,1.58,0.35,0.576],[0,1.36,-0.79,0.65],[0,1.87,-0.8,0.532],
    [-0.236,2.43,-0.92,0.25],[0.195,2.54,-1.025,0.204],[0.339,2.42,-0.74,0.183]]);
  const driver = santa(frame);
  return { frame, driver };
}
