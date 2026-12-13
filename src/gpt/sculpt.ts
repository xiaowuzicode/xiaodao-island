/** Shared modelling tools for the characters that can be viewed at arm's length. */
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { piece, type Parent, type Point } from './workshop';

const sphere = new T.SphereGeometry(1, 32, 22);
const detail = new T.SphereGeometry(1, 16, 12);
const fine = new T.SphereGeometry(1, 12, 8);

export const wool = '#fff5de', pearl = '#fffaf2', scarlet = '#dc222e', wine = '#8b0f23';
export const leaf = '#13634b', leather = '#41222a', brass = '#ffbe45', eye = '#241627';

// A band of alternating snowflakes and cross stitches follows the curved cap.
const jacquard = `
  float knit = atan(fiberPosition.x+.015, fiberPosition.z) * 2.5464791;
  vec2 stitch = vec2(fract(knit + .5)-.5,(fiberPosition.y-.208)*6.);
  float h = abs(stitch.y);
  float diamond = abs(abs(stitch.x) + h - .27);
  float cross = min(abs(stitch.x),h);
  float diagonal = abs(abs(stitch.x)-h);
  float motif = min(max(diamond-.019,-.5), max(min(cross,diagonal)-.022, length(stitch)-.168));
  float hem = abs(h-.386)-.017;
  float aa = min(.12,.48*fwidth(stitch.x)+.48*fwidth(stitch.y));
  float thread = 1.-smoothstep(-aa,.004+aa,min(motif,hem));
  float redYarn = step(.45,diffuseColor.r)*step(diffuseColor.g,.076);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(1.,.69,.365),thread*redYarn*fine*.83);
`;

function finish(roughness: number, metalness: number, patterned = false) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness });
  // A broad warm bounce from the lanterns and a soft edge light keep the face
  // readable as the sleigh flies into and out of the cold moonlight.
  material.onBeforeCompile = shader => {
    if (roughness > 0.6) {
      shader.vertexShader = 'varying vec3 fiberPosition;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nfiberPosition = position;');
      shader.fragmentShader = 'varying vec3 fiberPosition;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        // Fine, object-locked nap, fading away before it can shimmer in the distance.
        float pixel = max(length(dFdx(fiberPosition)), length(dFdy(fiberPosition)));
        float fine = 1.0 - smoothstep(.006, .021, pixel);
        vec3 cell = floor(fiberPosition*205.);
        vec3 phase = fract(cell*vec3(.162,.319,.065));
        phase += dot(phase, phase.yzx+19.43);
        float grain = fract((phase.x+phase.y)*phase.z)-.5;
        float fuzz = 1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
        diffuseColor.rgb *= 1. + fine*(grain*.073 + .12*fuzz*fuzz);
        ${patterned ? jacquard : ''}
      `);
    }
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float facing = max(0., dot(normal, normalize(vec3(0.45,0.62,1.0))));
      float edge = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.), 2.8);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0,0.84,0.66) * (.14 + .36*facing);
      totalEmissiveRadiance += vec3(.12,.086,.065) * edge;
    `);
  };
  material.customProgramCacheKey = () => patterned ? 'winter-stitch' : (roughness > 0.6 ? 'winter-knit' : 'winter-portrait');
  return material;
}

export const hatWool = finish(0.8,0,true);
export const felt = finish(0.76,0), enamel = finish(0.32,0.13), gilt = finish(0.34,0.32);

export function oval(g: Parent, color: string, x: number, y: number, z: number, w: number, h = w, d = w) {
  const radius = Math.max(w,h,d);
  const o = piece(g, radius > 0.16 ? sphere : radius > 0.034 ? detail : fine, color, x,y,z);
  o.scale.set(w,h,d);
  return o;
}

/** Round cross-sections swept along a spline, with variable thickness. */
export function sweep(g: Parent, color: string, pts: Point[], radii: number[], sides = 10) {
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
  const count = Math.max(8, (pts.length-1)*5);
  const geo = new T.TubeGeometry(curve, count, 1, sides, false);
  const pos = geo.getAttribute('position'), center = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    curve.getPointAt(u,center);
    const k = u*(radii.length-1), index = Math.min(radii.length-2, Math.floor(k));
    const radius = T.MathUtils.lerp(radii[index],radii[index+1],k-index);
    for (let j = 0; j <= sides; j++) {
      const n = i*(sides+1)+j;
      v.fromBufferAttribute(pos,n).sub(center).multiplyScalar(radius).add(center);
      pos.setXYZ(n,v.x,v.y,v.z);
    }
  }
  geo.computeVertexNormals();
  // TubeGeometry splits the UV seam. Average those normals for a continuous highlight.
  const normals = geo.getAttribute('normal'), other = new T.Vector3();
  for (let i = 0; i <= count; i++) {
    const n = i*(sides+1);
    v.fromBufferAttribute(normals,n).add(other.fromBufferAttribute(normals,n+sides)).normalize();
    normals.setXYZ(n,v.x,v.y,v.z);
    normals.setXYZ(n+sides,v.x,v.y,v.z);
  }
  return piece(g,geo,color,0,0,0);
}

/** Keep the original sphere and tube indices instead of storing three copies per triangle. */
function painted(geometry: T.BufferGeometry, tint: T.Color, relative: T.Matrix4) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', geometry.getAttribute('position').clone());
  geo.setAttribute('normal', geometry.getAttribute('normal').clone());
  geo.applyMatrix4(relative);
  const count = geo.attributes.position.count;
  geo.setIndex(geometry.index ?? Array.from({length: count}, (_,i) => i));
  const rgb = new Float32Array(count*3);
  for (let i = 0; i < count; i++) tint.toArray(rgb,i*3);
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  return geo;
}

/** Batch raw pieces in joint space, leaving other joints and their materials intact. */
export function fuse(g: T.Group, material: T.Material = felt) {
  const pieces: T.Mesh[] = [], parts: T.BufferGeometry[] = [];
  g.updateWorldMatrix(true,true);
  const inverse = g.matrixWorld.clone().invert(), local = new T.Matrix4();
  g.traverse(o => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material) || !o.material.userData.clay) return;
    if (!(o.material.color instanceof T.Color)) throw new Error('[gpt-island] 角色零件缺少颜色 ' + o.name);
    pieces.push(o);
    parts.push(painted(o.geometry,o.material.color,local.multiplyMatrices(inverse,o.matrixWorld)));
  });
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('[gpt-island] 无法合并角色关节 ' + g.name);
  pieces.forEach(o => o.removeFromParent());
  parts.forEach(geo => geo.dispose());
  g.add(new T.Mesh(merged,material));
}

export function bell(g: Parent, x: number, y: number, z: number, r: number) {
  oval(g,brass,x,y,z,r,r*1.06,r);
  oval(g,leather,x,y-r*0.44,z+r*0.87,r*0.18,r*0.19,r*0.12);
  oval(g,'#ffea97',x-r*0.28,y+r*0.46,z+r*0.79,r*0.20,r*0.116,r*0.14);
}
