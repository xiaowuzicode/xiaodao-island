/** The passenger camera rides on the real first coach. Trim and table are a second
 * camera layer, so the tabletop stays in frame when the window is resized. */
import * as T from 'three';
import { ball, box, cream, drum, glow, gold, gradient, group, lit, pack, piece, rod, ruby, snow, star, type Parent } from './workshop';
import { skewer } from './treats';
import { parcel } from './festival';

const mahogany = '#623224', walnut = '#331e24', brass = '#b97c34';
const windowDepth = 1 / Math.tan(T.MathUtils.degToRad(23));
const curtainRows = 32, folds = 72;

function velvet(side: number) {
  const geo = new T.PlaneGeometry(1,1,folds,curtainRows);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i);
    const inset = 0.30 * Math.exp(-(((v - 0.72) * 2.65) ** 2));
    const width = 0.50 - inset;
    const fold = Math.sin(36*u+v*v*1.71) + 0.35 * Math.cos(u*12.2);
    const edge = (u-0.5)*side+0.50;
    p.setXYZ(i, side * (0.14 - width * (1-edge)), 1.04 - v*1.62 + fold*v*v*0.027, 0.134 + fold*0.043);
  }
  geo.computeVertexNormals();
  return geo;
}

function drapes(side: number, g: Parent) {
  const curtain = group(g);
  piece(curtain, velvet(side), '#962531', 0,0,0);
  box(curtain, '#e3aa54', -side * 0.03, -0.124, 0.192, 0.27, 0.042, 0.044);
  const cord = -side * 0.120;
  rod(curtain, gold, [cord, -0.124, 0.217],[cord,-0.28,0.218],0.009);
  ball(curtain, brass, cord,-0.276,0.221,0.032);
  drum(curtain, gold, cord,-0.347,0.217,0.029,0.105,0.47);
  pack(curtain);
  return curtain;
}

function cabinWall(g: Parent) {
  const wall = group(g);
  // Extend the horizontal trim beyond both sides of even ultra-wide screens.
  for (const [y,h,z,color] of [[-0.95,0.60,0,mahogany],[-0.667,0.14,0.06,walnut],[-0.602,0.024,0.088,brass],
    [-0.583,0.043,0.102,mahogany],[0.952,0.28,0,mahogany],[0.829,0.065,0.051,walnut],
    [0.863,0.024,0.093,brass],[0.945,0.047,0.092,walnut]] as const) {
    box(wall,color,0,y,z,10,h,0.095);
  }
  box(wall,'#a96d42',0,-0.682,0.404,10,0.119,0.66);
  box(wall,'#ddb981',0,-0.625,0.37,10,0.007,0.643);
  for (let i=0; i<7; i++) box(wall,'#b78050',0,-0.619,0.115+0.087*i,10,0.001,0.004);
  pack(wall);
}

function drinks(root: Parent) {
  const g = group(root,0,-0.617,0.32,0.08);
  drum(g,cream,0,0.009,0,0.207,0.017,1.06,36);
  drum(g,ruby,0,0.149,0,0.123,0.268,1.19,32);
  drum(g,cream,0,0.286,0,0.149,0.018,1,32);
  drum(g,'#713c27',0,0.298,0,0.131,0.008,1,32);
  for (const x of [-0.061,0.04,0.076]) ball(g,snow,x,0.306,0.046*Math.cos(x*41),0.041,0.031,0.041);
  piece(g,new T.TorusGeometry(0.083,0.023,8,28), ruby,0.149,0.169,0);
  star(g,0,0.154,0.133,0.066,lit('#ffe3a2'));
  const candy = group(g, -0.229,0.049,-0.078,0,0.57);
  candy.rotation.z = 0.31;
  skewer(candy,5);
  drum(g,'#286566',-0.239,0.10,-0.081,0.089,0.194,1.18,24);
  drum(g,cream,-0.239,0.199,-0.081,0.104,0.014,1,24);
  pack(g);
  return g;
}

function luggage(root: Parent) {
  const g = group(root,0,-0.621,0.27);
  parcel(g, 0.117,0,0.014,0.378,'#11614e');
  parcel(g,-0.205,0,-0.041,0.207,'#cf3034');
  const letter = group(g, -0.41,0.021,0.145,0.35);
  box(letter,cream,0,0,0,0.39,0.009,0.231);
  for (const side of [-1,1]) rod(letter,'#ad6c47',[side*0.19,0.004,-0.109],[0,0.004,0.035],0.004);
  drum(letter,ruby,0,0.011,0.021,0.038,0.01,1,20);
  pack(g);
  return g;
}

export function carriage() {
  const room = new T.Scene(), cab = new T.PerspectiveCamera(46,1,0.04,12);
  const woodwork = group(room);
  cabinWall(woodwork);
  const curtains = [-1,1].map(s => drapes(s,woodwork));
  const mug = drinks(woodwork), parcels = luggage(woodwork);
  const tea = new T.SpriteMaterial({ map: gradient(), color: '#fff4e4', transparent: true, depthWrite: false });
  const mist = Array.from({length:7}, () => {
    const puff = new T.Sprite(tea.clone());
    mug.add(puff);
    return puff;
  });
  const warm = new T.DirectionalLight('#ffddad', 1.87);
  warm.position.set(-2,4,3);
  room.add(warm, new T.HemisphereLight('#f5e4df','#bc7760',1.58));
  const handle = group(woodwork);
  box(handle,brass,0,-0.591,0.118,0.163,0.081,0.053);
  box(handle,walnut,0,-0.571,0.143,0.079,0.039,0.023);
  glow(handle,0,-0.6,0.15,0.237,'#ffb756');
  return (renderer: T.WebGLRenderer, aspect: number, t: number) => {
    cab.aspect = aspect;
    cab.position.set(0.009*Math.sin(t*0.68),0.003*Math.sin(t*2.1),windowDepth);
    cab.updateProjectionMatrix();
    curtains.forEach((o,i) => {
      o.position.x = (i ? 1 : -1) * aspect;
      o.scale.x = Math.min(1, aspect * 0.7);
      o.rotation.z = Math.sin(t*1.35+i)*0.014;
    });
    mug.position.x = -0.52 * aspect;
    parcels.position.x = 0.57 * aspect;
    mug.scale.setScalar(Math.min(1, aspect * 1.05));
    parcels.scale.copy(mug.scale);
    mist.forEach((sprite,i) => {
      const u = (t*0.51 + i/mist.length) % 1;
      sprite.position.set(0.037*Math.sin(t*2+u*6.6),0.29+u*0.44,0);
      sprite.scale.setScalar(0.051+u*0.17);
      sprite.material.opacity = 0.40 * Math.sin(Math.PI*u);
    });
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(room,cab);
    renderer.autoClear = true;
  };
}
