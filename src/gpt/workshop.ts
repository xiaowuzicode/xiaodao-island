import * as T from 'three';
import { put } from '@/island/geo';

export const snow = '#e8f5ff', pine = '#174957', wood = '#60312d', dark = '#273146';
export const gold = '#ffb43c', ruby = '#ce272e', cream = '#ffe8b9';
export const TAU = Math.PI * 2;
export type Parent = T.Object3D;
export type Point = [number, number, number];

export function group(parent: Parent, x = 0, y = 0, z = 0, turn = 0, scale = 1) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = turn;
  g.scale.setScalar(scale);
  parent.add(g);
  return g;
}

const boxGeo = new T.BoxGeometry(), ballGeo = new T.SphereGeometry(1, 16, 10);
const pebble = new T.SphereGeometry(1, 8, 6);
const rockGeo = new T.DodecahedronGeometry(1, 1), postGeo = new T.CylinderGeometry(1, 1, 1, 7);
const rings = new Map<number, T.BufferGeometry>();
const colors = new Map<string, T.Material>();
const base = new T.MeshLambertMaterial();
const bright = new T.MeshBasicMaterial({ toneMapped: false });
export const lit = (color: string) => '!' + color;

function paint(color: string) {
  let mat = colors.get(color);
  if (!mat) {
    mat = color.startsWith('!') ? new T.MeshBasicMaterial({ color: color.slice(1) }) : new T.MeshLambertMaterial({ color });
    mat.userData.clay = true;
    colors.set(color, mat);
  }
  return mat;
}

export function piece(g: Parent, geometry: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  return put(g, geometry, paint(color), x, y, z);
}

export function box(g: Parent, c: string, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = piece(g, boxGeo, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}

export function ball(g: Parent, c: string, x: number, y: number, z: number, w: number, h = w, d = w) {
  const o = piece(g, Math.max(w, h, d) < 0.16 ? pebble : ballGeo, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}

export function rock(g: Parent, c: string, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = piece(g, rockGeo, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}

export function drum(g: Parent, c: string, x: number, y: number, z: number, r: number, height: number, top = 1, sides = 12) {
  const key = top * 1000 + sides;
  if (!rings.has(key)) rings.set(key, new T.CylinderGeometry(top, 1, 1, sides));
  const o = piece(g, rings.get(key) ?? postGeo, c, x, y, z);
  o.scale.set(r, height, r);
  return o;
}

const up = new T.Vector3(0, 1, 0);
export function rod(g: Parent, c: string, a: Point, b: Point, radius: number) {
  const start = new T.Vector3(...a), end = new T.Vector3(...b);
  const mid = start.clone().lerp(end, 0.5);
  const o = piece(g, postGeo, c, mid.x, mid.y, mid.z);
  o.scale.set(radius, start.distanceTo(end), radius);
  o.quaternion.setFromUnitVectors(up, end.sub(start).normalize());
  return o;
}

function makeStar() {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.46 : 1;
    if (!i) s.moveTo(0, r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.18, bevelSize: 0.04, bevelThickness: 0.08, bevelSegments: 1 }).translate(0, 0, -0.09);
}
const starGeo = makeStar();
export function star(g: Parent, x: number, y: number, z: number, size: number, c = lit('#ffdc78')) {
  const o = piece(g, starGeo, c, x, y, z);
  o.scale.setScalar(size);
  return o;
}

// Static window glows and pools of light share a quad per instance.
function packLights(root: T.Group, inverse: T.Matrix4) {
  const groups = new Map<T.Material, (T.Mesh | T.Sprite)[]>();
  root.traverse(o => {
    if (!(o instanceof T.Sprite || o instanceof T.Mesh) || !o.userData.pool) return;
    const list = groups.get(o.material) ?? [];
    list.push(o);
    groups.set(o.material, list);
  });
  for (const [mat, parts] of groups) {
    const material = mat instanceof T.SpriteMaterial ? billboard(mat) : mat;
    const batch = new T.InstancedMesh(plane, material, parts.length);
    parts.forEach((o, i) => {
      batch.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
      o.removeFromParent();
    });
    batch.raycast = () => {};
    root.add(batch);
  }
}

const haloOpacity = { value: 0.68 };
function billboard(mat: T.SpriteMaterial) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { opacity: haloOpacity, tint: { value: mat.color }, map: { value: mat.map } },
    vertexShader: `
      varying vec2 tex;
      void main(){
        tex=uv;
        vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy*length(instanceMatrix[0].xyz);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform float opacity;
      uniform vec3 tint;
      varying vec2 tex;
      void main(){
        gl_FragColor=vec4(tint,opacity*texture2D(map,tex).a);
        #include <colorspace_fragment>
      }`,
  });
}

// Repeated clay parts share a draw call, including each independently moving assembly.
export function pack(root: T.Group) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  packLights(root, inverse);
  const opaque = new Map<T.BufferGeometry, T.Mesh[]>(), luminous = new Map<T.BufferGeometry, T.Mesh[]>();
  root.traverse(o => {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || !o.material.userData.clay) return;
    const store = o.material.isMeshBasicMaterial ? luminous : opaque;
    const parts = store.get(o.geometry) ?? [];
    parts.push(o);
    store.set(o.geometry, parts);
  });
  for (const store of [opaque, luminous]) {
    for (const [geometry, parts] of store) {
      const m = new T.InstancedMesh(geometry, store === opaque ? base : bright, parts.length);
      m.castShadow = m.receiveShadow = store === opaque;
      parts.forEach((o, index) => {
        m.setMatrixAt(index, new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
        if (!Array.isArray(o.material) && 'color' in o.material && o.material.color instanceof T.Color) {
          m.setColorAt(index, o.material.color);
        }
        o.removeFromParent();
      });
      root.add(m);
    }
  }
}

export function gradient() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('[gpt-island] 无法创建灯光纹理');
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [[0, 1], [0.16, 0.72], [0.4, 0.34], [0.73, 0.07], [1, 0]]) {
    glow.addColorStop(r, 'rgba(255,255,255,' + a + ')');
  }
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

const plane = new T.PlaneGeometry();
const marks = new Map<string, T.MeshBasicMaterial>();
const glows = new Map<string, T.SpriteMaterial>();
let texture: T.Texture;
export function soft(g: Parent, x: number, y: number, z: number, w: number, d: number, light = false) {
  const key = light ? 'light' : 'shadow';
  let mat = marks.get(key);
  if (!mat) {
    mat = new T.MeshBasicMaterial({
      color: light ? '#ff932e' : '#18234b', transparent: true, depthWrite: false,
      map: texture ??= gradient(), opacity: light ? 0.75 : 0.6,
      blending: light ? T.AdditiveBlending : T.NormalBlending,
    });
    marks.set(key, mat);
  }
  const mark = new T.Mesh(plane, mat);
  mark.userData.pool = true;
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(x, y + 0.018, z);
  mark.scale.set(w, d, 1);
  g.add(mark);
}

export function glow(g: Parent, x: number, y: number, z: number, size: number, color = '#ff9729') {
  let mat = glows.get(color);
  if (!mat) {
    mat = new T.SpriteMaterial({ map: texture ??= gradient(), color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.55 });
    glows.set(color, mat);
  }
  const halo = new T.Sprite(mat);
  halo.userData.pool = true;
  halo.position.set(x, y, z);
  halo.scale.setScalar(size);
  g.add(halo);
  return halo;
}

export function lightLevel(daylight: number) {
  haloOpacity.value = 0.65 - daylight * 0.5;
  const pools = marks.get('light');
  if (pools) pools.opacity = 0.45 - daylight * 0.34;
  bright.color.setScalar(1 - daylight * 0.13);
}
