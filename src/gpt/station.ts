import * as T from 'three';
import { sign } from '@/island/signs';
import { garland, parcel, wreath } from './festival';
import { railPath } from './rail';
import { GROUND } from './layout';
import { villager } from './people';
import { ball, box, cream, dark, drum, glow, gold, group, lit, pine, rod, ruby, snow, TAU, wood, type Parent } from './workshop';

const boards = '#996344', railing = '#23534b';
const route = railPath();
export const PLATFORM_AT = 0.907;
const platformPoint = route.getPointAt(PLATFORM_AT);
const tangent = route.getTangentAt(PLATFORM_AT);
const across = new T.Vector3(-tangent.z,0,tangent.x).normalize();
export const STATION = {
  center: platformPoint.clone().addScaledVector(across,-3.10).add(new T.Vector3(0,0.47,0)),
  yaw: Math.atan2(-tangent.z,tangent.x),
};
const halfLength = 4.74, halfWidth = 1.39;

export function stationPoint(x: number, y: number, z: number) {
  return new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0), STATION.yaw).add(STATION.center);
}

function canopy(platform: Parent) {
  const roof = group(platform, -1.63,0,0);
  for (const x of [-2.58, 0, 2.58]) for (const z of [-0.93,0.94]) {
    drum(roof, railing, x, 1.54, z, 0.069, 3.08);
    drum(roof, railing, x, 0.43, z, 0.103, 0.86);
    drum(roof, gold, x, 0.81, z, 0.119, 0.097);
    for (const side of [-1,1]) rod(roof, railing, [x,2.27,z], [x+side*0.64,2.88,z], 0.052);
  }
  for (const side of [-1, 1]) {
    const sideRoof = group(roof, 0,3.16,side*0.64);
    sideRoof.rotation.x = side * 0.37;
    box(sideRoof, railing, 0,0,0,6.85,0.145,1.51);
    box(sideRoof, snow, 0,0.091,0,6.92,0.10,1.53);
    box(roof, railing, 0,2.91,side * 1.16,6.82,0.18,0.13);
    box(roof, gold, 0,2.81,side * 1.16,6.83,0.045,0.146);
    for (const s of [-1,1]) garland(roof, [s*3.23,2.86,side*1.22],[0,2.86,side*1.22],0.28,10);
  }
  for (const x of [-2.37,-0.03,2.37]) {
    drum(roof, dark, x,2.93,0,0.026,0.54);
    ball(roof,lit('#ffdc94'),x,2.66,0,0.119,0.155,0.119);
    glow(roof,x,2.65,0,1.39);
  }
}

function stationClock(root: Parent, x: number, y: number, z: number) {
  const g = group(root,x,y,z,0.19);
  rod(g, dark, [0,0.39,0],[0,0.83,0],0.054);
  drum(g, dark,0,0,0,0.507,0.149,1,32).rotation.x=Math.PI/2;
  for (const s of [-1,1]) {
    const face = group(g,0,0,0,s === 1 ? 0 : Math.PI);
    drum(face,lit('#ffebbd'),0,0,0.084,0.434,0.027,1,32).rotation.x = Math.PI/2;
    for (let j = 0; j < 12; j++) {
      const a = TAU * j/12;
      box(face, dark, Math.sin(a)*0.38, Math.cos(a)*0.38,0.11,0.026,0.078,0.019).rotation.z = -a;
    }
    rod(face,dark,[0,0,0.117],[0,0.30,0.117],0.012);
    rod(face,dark,[0,0,0.117],[-0.151,-0.168,0.117],0.021);
  }
}

function stationDetails(platform: Parent) {
  const board = sign(platform, '雪湾站', 1.93,0.586,0.12,2.35,0.86, { bg: '#174c48', fg: cream, border: gold });
  if (board.material instanceof T.MeshStandardMaterial) {
    board.material.emissiveMap = board.material.map;
    board.material.emissive.setScalar(0.52);
  }
  for (const x of [-0.53,0.77]) rod(platform, dark, [x,2.60,0.82],[x,3.03,0.82],0.022);
  stationClock(platform,-2.81,2.19,0.76);
  for (const x of [-3.68,-2.13]) {
    box(platform, railing, x,0.22,-0.51,0.109,0.52,0.47);
    box(platform, railing, x,0.76,-0.78,0.083,0.71,0.084);
  }
  for (let i = 0; i < 3; i++) {
    box(platform,boards,-2.9,0.506,-0.72 + 0.17*i,2.09,0.084,0.15);
    box(platform,boards,-2.9,0.72+0.149*i,-0.74,2.09,0.129,0.075);
  }
  const rider = villager(platform,ruby,pine);
  rider.position.set(-0.41,0.036,0.25);
  rider.rotation.y = 0.89;
  const companion = villager(platform,'#3c7395',gold);
  companion.position.set(1.97,0.036,-0.33);
  companion.rotation.y = -0.42;
  parcel(platform,-1.37,0.02,0.16,0.48,ruby);
  parcel(platform,-1.80,0.02,-0.14,0.31,pine);
  wreath(platform,0.98,1.96,1.07,0.29);
}

function gangway(g: Parent) {
  const end = stationPoint(-1.64,0.0,-1.23);
  const start = new T.Vector3(-13.36,GROUND,9.19);
  const direction = end.clone().sub(start);
  const deck = group(g,start.x,start.y,start.z,Math.atan2(direction.x,direction.z));
  const distance = Math.hypot(direction.x, direction.z);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const z = distance * (i + 0.5) / n;
    const y = direction.y * (i + 0.5) / n;
    box(deck,boards,0,y-0.077,z,1.57,0.17,distance/n+0.02);
    if (i % 4 !== 0) continue;
    for (const side of [-1,1]) {
      const h = start.y + y + 0.75;
      drum(deck, wood, 0.73*side, h/2-start.y,z,0.069,h);
      ball(deck,lit('#ffe09b'),0.73*side,y+0.75,z,0.095);
    }
  }
  for (const side of [-1,1]) rod(deck,railing,[0.73*side,0.76,0],[0.73*side,direction.y+0.76,distance],0.04);
}

export function station(g: Parent) {
  const platform = group(g, STATION.center.x, STATION.center.y, STATION.center.z, STATION.yaw);
  const count = 30;
  for (let i = 0; i < count; i++) {
    const x = halfLength * ((i+0.5)*2/count - 1);
    box(platform, i%2 ? boards : '#ae794f', x,-0.096,0,halfLength*2/count-0.014,0.19,halfWidth*2);
  }
  for (const s of [-1,1]) {
    box(platform, wood, 0,-0.262,halfWidth*s,halfLength*2+0.05,0.33,0.139);
    for (const x of [-4.55,-2.28,0,2.28,4.55]) {
      drum(platform, wood, x,-0.94,1.27*s,0.131,1.9);
      drum(platform, dark, x,-0.49,1.27*s,0.139,0.13);
    }
  }
  box(platform, '#ffcd65', 0,0.011,1.16,halfLength*2,0.016,0.082);
  canopy(platform);
  stationDetails(platform);
  gangway(g);
}
