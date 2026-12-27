/**
 * 圣诞布置：码头广场东南草坪上一棵七米高的圣诞树（彩球、灯串、树顶星、树下礼物、两个雪人），
 * 码头台阶口一道「圣诞快乐」横幅门，灯塔塔身绕一圈彩灯。彩灯白天不亮，天黑一闪一闪。
 * 这些都不盖雪着色（树要看得出是绿的），雪是另外捏上去的白边。
 */
import * as THREE from 'three';
import { LEVEL, PALETTE as P } from '@/island/config';
import { put, roundedBox, type Materials } from '@/island/geo';
import { LIGHTHOUSE_POS } from '@/island/lighthouse';
import { sign } from '@/island/signs';
import { groundY } from '@/island/terrain';
import type { Twinkle } from '@/island/xmas/glow';

/** 圣诞树的位置（广场东南的草坪，离路和长椅都有两米以上）。 */
export const TREE = { x: 9.8, z: 21.0 } as const;
/** 横幅门的两根杆子：码头台阶上来的路口两侧，岛民从中间穿过。 */
const BANNER_POLES: [[number, number], [number, number]] = [[-2.3, 20.0], [2.3, 20.0]];
const C = { fir: '#2f7a52', fir2: '#37875c', snow: '#f4f8fb', red: '#c8332b', gold: '#f3c454', blue: '#3f88a6', warm: '#ffd98a', coal: '#2b2b30', carrot: '#e8822f' } as const;
/**
 * 树按这个比例往高拉、略微加宽：全岛视角是斜着往下看，高度比占地更显眼；
 * 树旁边有路、长椅和广场，底盘只敢加宽一成（底半径约 2.5 米，离路还有半米多）。
 */
const GROW = { r: 1.1, h: 1.45 } as const;
/** 树的每一层：[底半径, 高, 底面离地]（放大前的尺寸）。 */
const TIERS: [number, number, number][] = ([[2.3, 2.2, 0.9], [1.95, 2.0, 2.2], [1.55, 1.8, 3.5], [1.15, 1.6, 4.7], [0.75, 1.4, 5.8]] as const)
  .map(([r, h, y]) => [r * GROW.r, h * GROW.h, y * GROW.h]);
const TREE_TOP = 7.2 * GROW.h;
const BOTTOM_R = TIERS[0][0];

/** 礼物盒：方盒 + 十字丝带 + 顶上一个小蝴蝶结。 */
function gift(mats: Materials, parent: THREE.Object3D, x: number, z: number, size: number, box: string, ribbon: string, rot = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  put(g, roundedBox(size, size * 0.85, size, 0.05), mats.get(box), 0, 0, 0);
  put(g, new THREE.BoxGeometry(size + 0.03, size * 0.86, size * 0.16), mats.get(ribbon), 0, size * 0.43, 0, { cast: false });
  put(g, new THREE.BoxGeometry(size * 0.16, size * 0.86, size + 0.03), mats.get(ribbon), 0, size * 0.43, 0, { cast: false });
  for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(size * 0.15, 8, 6), mats.get(ribbon), s * size * 0.13, size * 0.92, 0, { cast: false }).scale.set(1.3, 0.8, 0.7);
  parent.add(g);
  return g;
}

function snowman(mats: Materials, parent: THREE.Object3D, x: number, z: number, s: number, rot: number, scarf: string) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  g.scale.setScalar(s);
  const snow = mats.get(C.snow);
  ([[0.46, 0.4], [0.33, 1.02], [0.23, 1.5]] as const).forEach(([r, y]) => put(g, new THREE.SphereGeometry(r, 16, 12), snow, 0, y, 0));
  put(g, new THREE.ConeGeometry(0.045, 0.24, 6), mats.get(C.carrot), 0, 1.5, 0.3, { cast: false }).rotation.x = Math.PI / 2;
  for (const ex of [-0.08, 0.08]) put(g, new THREE.SphereGeometry(0.03, 6, 5), mats.get(C.coal), ex, 1.58, 0.2, { cast: false });
  for (const by of [0.95, 1.12]) put(g, new THREE.SphereGeometry(0.035, 6, 5), mats.get(C.coal), 0, by, 0.32, { cast: false });
  put(g, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), mats.get(C.coal), 0, 1.7, 0);
  put(g, new THREE.CylinderGeometry(0.16, 0.16, 0.26, 14), mats.get(C.coal), 0, 1.84, 0);
  put(g, new THREE.TorusGeometry(0.24, 0.06, 6, 16), mats.get(scarf), 0, 1.28, 0, { cast: false }).rotation.x = Math.PI / 2;
  put(g, roundedBox(0.12, 0.34, 0.06, 0.02), mats.get(scarf), 0.16, 0.94, 0.24, { cast: false });
  for (const s2 of [-1, 1]) {
    const arm = put(g, new THREE.CylinderGeometry(0.018, 0.022, 0.6, 5), mats.get(P.trunk), s2 * 0.5, 1.2, 0, { cast: false });
    arm.rotation.z = s2 * -1.0;
  }
  parent.add(g);
}

/** 五角星（立着，厚 0.12）。 */
export function starGeo(r: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  g.translate(0, 0, -0.05);
  return g;
}

function tree(mats: Materials, glow: Twinkle, parent: THREE.Object3D, mobile: boolean) {
  const g = new THREE.Group();
  g.position.set(TREE.x, groundY(TREE.x, TREE.z), TREE.z);
  g.rotation.y = -0.35;
  parent.add(g);
  put(g, new THREE.CylinderGeometry(0.4, 0.5, 1.5, 10), mats.get(P.trunk), 0, 0.75, 0);
  // 树底下一圈雪堆，把树干根部藏住
  put(g, new THREE.SphereGeometry(2.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.get(C.snow), 0, -0.02, 0, { cast: false }).scale.set(1, 0.16, 1);
  TIERS.forEach(([r, h, y], i) => {
    put(g, new THREE.ConeGeometry(r, h, 20), mats.get(i % 2 ? C.fir2 : C.fir), 0, y + h / 2, 0);
    // 每层上半截披一圈雪
    put(g, new THREE.CylinderGeometry(r * 0.2, r * 0.6 + 0.03, h * 0.4, 20), mats.get(C.snow), 0, y + h * 0.6, 0, { cast: false });
  });
  // 彩球：挂在每层下沿一圈。按从下到上、绕圈的顺序记下来：年终礼物版一个彩球挂一篇今年的文章，从树底到树顶由早到晚
  const balls = [C.red, C.gold, C.blue, C.snow], ballGeo = new THREE.SphereGeometry(0.19, 10, 8), ornaments: THREE.Mesh[] = [];
  TIERS.forEach(([r, h, y], i) => {
    const n = Math.max(5, Math.round(r * 5));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.7, f = 0.1 + (k % 2) * 0.16, rr = r * (1 - f) + 0.06;
      ornaments.push(put(g, ballGeo, glow.get(balls[(k + i) % balls.length], (k + i) % 3), Math.cos(a) * rr, y + f * h, Math.sin(a) * rr, { cast: false }));
    }
  });
  // 灯串：从树底绕到树顶
  const bulbs = mobile ? 80 : 150, bulbGeo = new THREE.SphereGeometry(0.08, 6, 5);
  const y0 = TIERS[0][2] + 0.1;
  for (let k = 0; k < bulbs; k++) {
    const t = k / (bulbs - 1), y = y0 + t * (TREE_TOP - y0 - 0.6), rr = BOTTOM_R * (1 - (y - y0 + 0.1) / (TREE_TOP - y0 + 0.2)) + 0.12, a = t * Math.PI * 2 * 6.5;
    put(g, bulbGeo, glow.get(C.warm, k % 3), Math.cos(a) * rr, y, Math.sin(a) * rr, { cast: false });
  }
  put(g, starGeo(0.78), glow.get(C.gold, 0), 0, TREE_TOP + 0.6, 0, { cast: false });
  const R = P.roofRed, G = P.roofGreen, B = P.roofBlue, Y = P.roofYellow, W = P.paper;
  // 树下的礼物：年终礼物版一个礼物盒是一个项目（课程、手册、日报……），朝镜头那几个大的排在前面
  const gifts = ([[0.4, 2.9, 0.9, G, Y, 0.9], [2.5, 0.9, 0.78, R, W, 0.3], [-2.9, -0.3, 0.84, R, Y, 0.1], [1.6, -2.3, 0.72, Y, R, -0.3], [-2.2, 1.6, 0.66, W, G, -0.5],
    [-1.5, -2.4, 0.6, B, W, 0.2], [3.1, -0.9, 0.5, W, R, 0.7], [-0.9, 3.0, 0.5, Y, B, 1.2]] as const)
    .map(([x, z, s, box, rib, rot]) => gift(mats, g, x, z, s, box, rib, rot));
  snowman(mats, g, 4.3, 1.5, 1.5, -0.5, C.red);
  snowman(mats, g, -4.1, 2.2, 1.15, 0.6, P.roofBlue);
  return { group: g, ornaments, gifts };
}

/** 横幅门：两根红白糖果棍杆子、中间一条横幅、横幅下一串小旗。 */
function bannerGate(mats: Materials, glow: Twinkle, parent: THREE.Object3D) {
  const [[ax, az], [bx, bz]] = BANNER_POLES, H = 3.5, y0 = LEVEL.grass;
  for (const [x, z] of BANNER_POLES) {
    for (let i = 0; i < 7; i++) put(parent, new THREE.CylinderGeometry(0.1, 0.1, H / 7, 10), mats.get(i % 2 ? C.red : C.snow), x, y0 + (i + 0.5) * (H / 7), z);
    put(parent, new THREE.SphereGeometry(0.17, 10, 8), glow.get(C.gold, 1), x, y0 + H + 0.12, z, { cast: false });
  }
  const b = sign(parent, '圣诞快乐', bx - ax - 0.3, 0.72, (ax + bx) / 2, y0 + H - 0.5, (az + bz) / 2, { bg: '#2f7a52', fg: '#fffaf0', border: '#f3c454' });
  b.rotation.y = -Math.atan2(bz - az, bx - ax);
  const s = new THREE.Shape();
  s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0, -0.3); s.closePath();
  const flag = new THREE.ShapeGeometry(s), flags = [C.red, C.snow, '#2f7a52', C.gold];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    put(parent, flag, mats.get(flags[i % flags.length], { side: THREE.DoubleSide }), ax + (bx - ax) * t, y0 + H - 0.95 - Math.sin(t * Math.PI) * 0.3, az + (bz - az) * t, { cast: false });
  }
}

/** 灯塔塔身绕一圈彩灯（塔高 9 米，半径从 1.7 收到 1.0）。 */
function lighthouseLights(glow: Twinkle, parent: THREE.Object3D, mobile: boolean) {
  const [x, z] = LIGHTHOUSE_POS, y = groundY(x, z), n = mobile ? 40 : 72, geo = new THREE.SphereGeometry(0.11, 8, 6);
  const colors = [C.red, C.gold, '#3fb6a8', C.warm];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), h = 0.9 + t * 8.5, r = 1.7 - ((h - 0.6) / 9) * 0.7 + 0.1, a = t * Math.PI * 2 * 4.5;
    put(parent, geo, glow.get(colors[i % colors.length], i % 3), x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, { cast: false });
  }
}

export function buildXmasDecor(mats: Materials, glow: Twinkle, mobile: boolean) {
  const group = new THREE.Group();
  const xmasTree = tree(mats, glow, group, mobile);
  bannerGate(mats, glow, group);
  lighthouseLights(glow, group, mobile);
  // 树顶星给广场打一点暖光（只在桌面端挂这一盏真光源）
  const light = mobile ? null : new THREE.PointLight('#ffd98a', 0, 20, 1.4);
  if (light) { light.position.set(TREE.x, groundY(TREE.x, TREE.z) + TREE_TOP + 0.4, TREE.z); group.add(light); }
  return { group, light, tree: xmasTree };
}
