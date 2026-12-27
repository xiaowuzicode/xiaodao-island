/**
 * 冬天的样子（做法来自 dearisle 的 season.ts / snow.ts）：
 * 1. 建场景前把调色板里的草地、树、花换成冬天的颜色；
 * 2. 建好后按「朝上的面才积雪」给岛上不动的部分盖雪：屋顶、树冠顶、路面、沙滩变白，墙面和侧面还是原来的颜色。
 * 只在首页圣诞版用；滑板、邮差两个小游戏不调用，还是平时的岛。
 */
import * as THREE from 'three';
import { festoons } from '@/island/buildings';
import { PALETTE } from '@/island/config';

const WINTER = {
  ground: { grass: '#eef3f1', upper: '#e6eeec', mountain: '#dfe8e6', mountain2: '#cfdcd9' },
  tree: ['#3f6f55', '#4f7f62', '#5f8a70', '#7a6656'],
  flowers: ['#e8eef0', '#e8eef0', '#c0392b', '#e8eef0', '#e8eef0'],
  /** 海水往冷色收一点：浅滩的热带青绿配雪地太跳，换成偏冷的湖蓝；海底沙也褪成灰白。 */
  sea: { seaShallow: '#5aaab9', seaMid: '#2580ab', seaGlow: '#73d6dc', seabed: '#c3cac4' },
  seagrass: ['#2c5f52', '#4f8a7c'],
} as const;

/** 建场景前调用。调色板里的数组有模块在加载时就存了引用，所以原地改、不换新数组。 */
export function applyWinterLook() {
  const p = PALETTE as unknown as Record<string, unknown> & { tree: string[]; flowers: string[]; seagrass: string[] };
  Object.assign(p, WINTER.ground, WINTER.sea);
  p.tree.splice(0, p.tree.length, ...WINTER.tree);
  p.flowers.splice(0, p.flowers.length, ...WINTER.flowers);
  p.seagrass.splice(0, p.seagrass.length, ...WINTER.seagrass);
  // 建岛时顺手记下每个屋顶、店面门头挂灯串的线（xmas/festoon.ts 照着挂）
  festoons.on = true;
  festoons.lines.length = 0;
  festoons.trees.length = 0;
  festoons.chimneys.length = 0;
}

/** 面朝上到什么程度开始积雪、到什么程度全白（法线的 y 分量）；最多盖住多少（留一点原色，不是一片死白）。 */
const SNOW = { from: 0.5, full: 0.92, max: 0.82, color: '#f4f8fb' } as const;
/** 岩山（顶点色 + 平面着色的那个材质）越高雪越厚：从这个高度开始、到这个高度连陡坡也盖白（山顶约 14.3 米）。 */
const PEAK_SNOW = { from: 8.5, full: 13.2, minUp: 0.05 } as const;
const BLACK = new THREE.Color(0);

function snowy(m: THREE.MeshStandardMaterial) {
  const s = m.clone(), rock = m.vertexColors && m.flatShading;
  const peak = rock ? ` + smoothstep(${PEAK_SNOW.from.toFixed(2)}, ${PEAK_SNOW.full.toFixed(2)}, vSnowY) * smoothstep(${PEAK_SNOW.minUp.toFixed(2)}, 0.45, vSnowUp)` : '';
  const rgb = new THREE.Color(SNOW.color).toArray().map((v) => v.toFixed(3)).join(', ');
  s.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vSnowUp;\nvarying float vSnowY;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvSnowUp = normalize(mat3(modelMatrix) * objectNormal).y;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSnowY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSnowUp;\nvarying float vSnowY;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${rgb}), min(1.0, smoothstep(${SNOW.from.toFixed(2)}, ${SNOW.full.toFixed(2)}, vSnowUp)${peak}) * ${SNOW.max.toFixed(2)});`);
  };
  s.customProgramCacheKey = () => `snow${m.flatShading ? '-flat' : ''}${m.vertexColors ? '-vc' : ''}`;
  return s;
}

/**
 * 给 root 下的网格盖雪：每个材质换成一份加了积雪着色的副本。
 * 透明的、带贴图的（招牌、银幕）、会发光的（窗玻璃、灯泡、灯笼：时间系统直接改它们的亮度，换成副本就不亮了）不换。
 */
export function coverWithSnow(root: THREE.Object3D) {
  const made = new Map<THREE.Material, THREE.Material>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    const m = o.material;
    if (!(m instanceof THREE.MeshStandardMaterial) || m.transparent || m.map || !m.emissive.equals(BLACK)) return;
    let s = made.get(m);
    if (!s) { s = snowy(m); made.set(m, s); }
    o.material = s;
  });
}
