/**
 * 一缕缕往上飘的烟或热气：每个出烟口放一串粒子，各自按自己的相位从口里冒出来、往上飘、被风吹偏、变大变淡，循环往复。
 * 全在着色器里算（每帧只改一个时间值），烟囱冒烟、小摊锅里的热气都用它。
 */
import * as THREE from 'three';

export interface PuffOpts {
  /** 每个出烟口几颗粒子、一颗从冒出到散掉几秒。 */
  per: number; life: number;
  /** 一辈子往上飘多高、被风往 +x / +z 吹多远、横向随机散开多少（米）。 */
  rise: number; wind: [number, number]; spread: number;
  /** 刚冒出和快散掉时的大小（像素基准，随距离衰减）、颜色、最浓时的不透明度。 */
  size: [number, number]; color: string; opacity: number;
}

const VERT = /* glsl */ `
uniform float uTime, uLife, uRise, uSpread, uScale; uniform vec2 uWind, uSize;
attribute float aSeed;
varying float vAlpha;
void main() {
  float age = fract(uTime / uLife + aSeed);
  float s1 = fract(aSeed * 43.7), s2 = fract(aSeed * 91.3);
  vec3 p = position + vec3(uWind.x * age + (s1 - 0.5) * uSpread * age, uRise * age, uWind.y * age + (s2 - 0.5) * uSpread * age);
  // 越往上越被风吹着打个弯
  p.x += sin(age * 3.0 + aSeed * 6.28) * 0.15 * age;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = mix(uSize.x, uSize.y, age) * uScale / -mv.z;
  vAlpha = smoothstep(0.0, 0.12, age) * (1.0 - age);
}`;
const FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uOpacity;
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = dot(d, d) * 4.0;
  if (r > 1.0) discard;
  gl_FragColor = vec4(uColor, uOpacity * vAlpha * (1.0 - r));
  #include <colorspace_fragment>
}`;

export function createPuffs(sources: THREE.Vector3[], o: PuffOpts) {
  const n = sources.length * o.per, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  sources.forEach((s, i) => {
    for (let k = 0; k < o.per; k++) {
      const j = i * o.per + k;
      pos.set([s.x, s.y, s.z], j * 3);
      seed[j] = (k / o.per + i * 0.137) % 1;
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const uniforms = {
    uTime: { value: 0 }, uLife: { value: o.life }, uRise: { value: o.rise }, uSpread: { value: o.spread }, uScale: { value: 300 },
    uWind: { value: new THREE.Vector2(...o.wind) }, uSize: { value: new THREE.Vector2(...o.size) },
    uColor: { value: new THREE.Color(o.color) }, uOpacity: { value: o.opacity },
  };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false }));
  points.frustumCulled = false;
  return {
    points,
    /** scale：画布高度（像素）相关的粒子缩放，按画面大小调一次就行；opacity 可每帧调（夜里淡一点）。 */
    update(t: number, opacity = o.opacity, scale?: number) {
      uniforms.uTime.value = t;
      uniforms.uOpacity.value = opacity;
      if (scale) uniforms.uScale.value = scale;
    },
  };
}
