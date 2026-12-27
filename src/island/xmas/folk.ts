/**
 * 岛上的人一起过节（圣诞版）：
 * - 换装：岛民里一半戴圣诞帽，人人围围巾（人群小人的换装在 crowd.ts 的 festive）；
 * - 新角色进作息表（residents.ts 的 act）：码头边草地上三个小孩打雪仗、旁边两个小孩堆雪人、东边冰场有人滑冰、
 *   码头口热红酒栗子摊一个摊主两位客人。按钟点出现，能点开看卡片；
 * - 布景：雪人（上午一点点堆起来）、冰场、小摊、锅里的热气、各家烟囱冒的烟。
 * 这些地方建岛时不种树、不摆花草（festiveClear 传给 buildWorld）。
 */
import * as THREE from 'three';
import { festoons } from '@/island/buildings';
import { PALETTE as P } from '@/island/config';
import { batchStatic, put, roundedBox, type Materials } from '@/island/geo';
import type { Figure, Look } from '@/island/people';
import { HAIR_COLORS, SKINS } from '@/island/people';
import type { Role } from '@/island/residents';
import { onShift, type Shift } from '@/island/schedule';
import { sign } from '@/island/signs';
import { groundY } from '@/island/terrain';
import type { Twinkle } from '@/island/xmas/glow';
import { createPuffs } from '@/island/xmas/smoke';

/** 几处节日场地（都在草地层，离路和房子半米以上；由空地搜索挑出）。rot：摊子正面朝向。 */
export const SPOTS = {
  stall: { x: -3.1, z: 22.4, rot: 1.05 },
  snowball: { x: -8.5, z: 26.4, r: 2.2 },
  snowman: { x: -6.0, z: 25.0 },
  rink: { x: 14, z: 0, r: 3.0 },
} as const;

/** 节日场地周围不种树、不摆花草。 */
export function festiveClear(x: number, z: number) {
  const d = (p: { x: number; z: number }) => Math.hypot(x - p.x, z - p.z);
  return d(SPOTS.rink) < SPOTS.rink.r + 1.4 || d(SPOTS.snowball) < SPOTS.snowball.r + 1.4 || d(SPOTS.snowman) < 2.4 || d(SPOTS.stall) < 2.4;
}

const C = { snow: '#f4f8fb', red: '#c8332b', green: '#2f7a52', gold: '#f3c454', wood: '#9a6a44', woodDark: '#6b4a30', wine: '#7a1e2a', coal: '#2b2b30', carrot: '#e8822f', ice: '#cfe6ee', warm: '#ffd98a' } as const;
const look = (o: Partial<Look> & Pick<Look, 'shirt'>, i: number): Look => ({
  skin: SKINS[i % SKINS.length], pants: '#3b4a5a', shoes: '#4a3a30', hair: 'short', hairColor: HAIR_COLORS[i % HAIR_COLORS.length], extras: ['scarf'], ...o,
});
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
const face = (fig: Figure, x: number, z: number) => { fig.root.rotation.y = Math.atan2(x - fig.root.position.x, z - fig.root.position.z); };
/** 每帧先把上一帧改过的关节摆回站姿（act 只管这一帧要的动作）。 */
function neutral(fig: Figure) {
  fig.pose(0, 0);
  fig.parts.body.rotation.set(0, 0, 0);
  for (const a of fig.parts.arms) a.rotation.z = 0;
}

/** 岛民换装：没戴帽子或戴的是便帽的人，隔一个戴圣诞帽；灯塔看守、水手帽这种「制服」不换。人人加围巾。 */
export function dressResidents(roles: Role[]) {
  roles.forEach((r, i) => {
    const l = r.look;
    if ((!l.hat || l.hat === 'cap' || l.hat === 'beanie' || l.hat === 'straw') && i % 2 === 0) { l.hat = 'santa'; delete l.hatColor; }
    if (!l.extras?.includes('scarf')) l.extras = [...(l.extras ?? []), 'scarf'];
  });
}

/* ---------- 打雪仗 ---------- */
const FIGHT = {
  /** 每扔一个雪球几秒；一个回合里：团雪球、举手、出手的时刻（0–1）；雪球飞多高。 */
  period: 1.7, scoop: 0.32, windup: 0.55, release: 0.66, arc: 1.3,
  hours: [[9.5, 16.5]] as Shift[],
  /** 小孩缩放（同 residents 的 kid），手和胸口离地多高。 */
  kid: 0.72, hand: 1.25, chest: 0.95,
} as const;

function snowballFight(mats: Materials, group: THREE.Group) {
  const { x: cx, z: cz, r } = SPOTS.snowball, y = groundY(cx, cz);
  const at = [0.3, 2.4, 4.4].map((a): [number, number] => [cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  const ball = put(group, new THREE.SphereGeometry(0.11, 10, 8), mats.get(C.snow), 0, 0, 0, { cast: false });
  ball.userData.dynamic = true;
  // 地上踩出来的一圈雪坑和几个备用雪球
  for (let i = 0; i < 6; i++) put(group, new THREE.SphereGeometry(0.11, 8, 6), mats.get(C.snow), cx + Math.cos(i * 1.7) * 0.6, y + 0.08, cz + Math.sin(i * 1.7) * 0.6, { cast: false });
  /** 这一刻谁扔给谁、扔到哪一步了。 */
  const turn = (t: number) => { const n = Math.floor(t / FIGHT.period); return { from: n % 3, to: (n + 1 + (n % 2)) % 3, u: t / FIGHT.period - n }; };
  const roles: Role[] = ['果果', '糖糖', '阿乐'].map((name, i): Role => ({
    name, say: 'snowball', kind: 'act', kid: true, hours: FIGHT.hours, at: [...at[i], 0],
    look: look([{ shirt: C.red, hat: 'santa' as const }, { shirt: '#f2b8c6', hair: 'bob' as const }, { shirt: P.roofBlue, hat: 'beanie' as const, hatColor: C.gold }][i], 20 + i),
    act(fig, t) {
      neutral(fig);
      const { from, to, u } = turn(t);
      if (i === from) {
        face(fig, ...at[to]);
        if (u < FIGHT.scoop) { fig.parts.body.rotation.x = 0.5 * Math.sin((u / FIGHT.scoop) * Math.PI); fig.arms(-0.6, -0.6); }
        else if (u < FIGHT.windup) fig.arms(-0.4, -0.4 - 2.6 * smooth(FIGHT.scoop, FIGHT.windup, u));
        else if (u < FIGHT.release) fig.arms(-0.4, -3.0 + 2.2 * smooth(FIGHT.windup, FIGHT.release, u));
        else fig.arms(-0.2, -0.8 + 0.6 * smooth(FIGHT.release, 1, u));
      } else {
        face(fig, ...at[from]);
        // 被砸中：往后一仰、两手一抬
        const hit = i === to ? smooth(0.93, 0.97, u) * (1 - smooth(0.97, 1.1, u)) : 0;
        fig.parts.body.rotation.x = -0.35 * hit;
        fig.arms(-0.15 - 1.6 * hit, -0.15 - 1.6 * hit);
        fig.parts.body.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.03;
      }
    },
  }));
  return {
    roles,
    update(t: number, hour: number) {
      ball.visible = onShift(FIGHT.hours, hour);
      if (!ball.visible) return;
      const { from, to, u } = turn(t), k = smooth(FIGHT.release - 0.02, 0.97, u);
      ball.visible = u > FIGHT.release - 0.02 && u < 0.97;
      const [ax, az] = at[from], [bx, bz] = at[to];
      ball.position.set(ax + (bx - ax) * k, y + FIGHT.hand * FIGHT.kid + (FIGHT.chest - FIGHT.hand) * FIGHT.kid * k + Math.sin(k * Math.PI) * FIGHT.arc, az + (bz - az) * k);
    },
  };
}

/* ---------- 堆雪人 ---------- */
const SNOWMAN = {
  /** 几点开始滚底座、几点堆好身子、几点装上脑袋（每天上午重新堆一个；没在堆的时候是堆好的样子）。 */
  start: 9, body: 10.6, head: 12.2, done: 13,
  hours: [[9, 16]] as Shift[],
} as const;

function snowmanBuild(mats: Materials, group: THREE.Group) {
  const { x, z } = SPOTS.snowman, y = groundY(x, z), snow = mats.get(C.snow);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = 0.4;
  g.userData.dynamic = true; // 随钟点一点点堆起来，不合批
  group.add(g);
  const base = put(g, new THREE.SphereGeometry(0.62, 16, 12), snow, 0, 0.5, 0);
  const body = put(g, new THREE.SphereGeometry(0.44, 16, 12), snow, 0, 1.28, 0);
  const head = new THREE.Group();
  head.position.y = 1.9;
  g.add(head);
  put(head, new THREE.SphereGeometry(0.3, 16, 12), snow);
  put(head, new THREE.ConeGeometry(0.055, 0.3, 6), mats.get(C.carrot), 0, 0, 0.36, { cast: false }).rotation.x = Math.PI / 2;
  for (const ex of [-0.1, 0.1]) put(head, new THREE.SphereGeometry(0.035, 6, 5), mats.get(C.coal), ex, 0.08, 0.26, { cast: false });
  put(head, new THREE.CylinderGeometry(0.3, 0.3, 0.035, 14), mats.get(C.coal), 0, 0.24, 0);
  put(head, new THREE.CylinderGeometry(0.2, 0.2, 0.34, 14), mats.get(C.coal), 0, 0.42, 0);
  put(g, new THREE.TorusGeometry(0.3, 0.075, 6, 16), mats.get(C.green), 0, 1.62, 0, { cast: false }).rotation.x = Math.PI / 2;
  // 一个小孩在滚、一个在拍：站在雪人两边
  const spots: [number, number][] = [[x + 1.05, z + 0.5], [x - 0.95, z + 0.7]];
  const roles: Role[] = ['小雪', '冬冬'].map((name, i): Role => ({
    name, say: 'snowman', kind: 'act', kid: true, hours: SNOWMAN.hours, at: [...spots[i], 0],
    look: look([{ shirt: C.green, hat: 'santa' as const }, { shirt: C.gold, hair: 'pony' as const }][i], 24 + i),
    act(fig, t) {
      neutral(fig);
      face(fig, x, z);
      const w = Math.sin(t * 4.2 + i * 1.3);
      fig.parts.body.rotation.x = 0.28 + 0.08 * w;
      fig.arms(-1.05 + 0.3 * w, -1.05 - 0.3 * w);
    },
  }));
  return {
    roles,
    update(hour: number) {
      const building = hour >= SNOWMAN.start && hour < SNOWMAN.done;
      const b = building ? smooth(SNOWMAN.start, SNOWMAN.body - 0.4, hour) : 1;
      const m = building ? smooth(SNOWMAN.body, SNOWMAN.head - 0.3, hour) : 1;
      base.scale.setScalar(0.25 + 0.75 * b);
      base.position.y = 0.5 * (0.25 + 0.75 * b);
      body.visible = m > 0.02;
      body.scale.setScalar(Math.max(0.02, m));
      g.children.forEach((c) => { if (c !== base && c !== body && c !== head) c.visible = !building || hour >= SNOWMAN.head; });
      head.visible = !building || hour >= SNOWMAN.head;
    },
  };
}

/* ---------- 冰场 ---------- */
const RINK = {
  /** 滑冰的人绕多大的圈、多快（弧度每秒）；冰面高出草地多少；围栏柱子几根。 */
  loop: 2.1, speed: 0.42, ice: 0.06, posts: 8,
  hours: [[10, 21.5]] as Shift[],
} as const;

function rink(mats: Materials, glow: Twinkle, group: THREE.Group, mobile: boolean) {
  const { x, z, r } = SPOTS.rink, y = groundY(x, z);
  put(group, new THREE.CylinderGeometry(r, r, RINK.ice, 40), mats.get(C.ice, { roughness: 0.12, metalness: 0.05 }), x, y + RINK.ice / 2, z, { cast: false });
  put(group, new THREE.TorusGeometry(r + 0.05, 0.2, 8, 40), mats.get(C.snow), x, y + 0.08, z, { cast: false }).rotation.x = Math.PI / 2;
  // 围栏柱子上拉一圈暖白灯
  const post = new THREE.CylinderGeometry(0.06, 0.07, 1.6, 6), bulb = new THREE.SphereGeometry(0.07, 6, 5), R = r + 0.35;
  for (let i = 0; i < RINK.posts; i++) {
    const a = (i / RINK.posts) * Math.PI * 2, b = ((i + 1) / RINK.posts) * Math.PI * 2;
    put(group, post, mats.get(C.woodDark), x + Math.cos(a) * R, y + 0.8, z + Math.sin(a) * R);
    put(group, bulb, glow.get(C.gold, 1), x + Math.cos(a) * R, y + 1.65, z + Math.sin(a) * R, { cast: false });
    const n = mobile ? 3 : 6;
    for (let k = 1; k < n; k++) {
      const u = k / n, c = a + (b - a) * u;
      put(group, bulb, glow.get(C.warm, k % 3), x + Math.cos(c) * R, y + 1.55 - Math.sin(u * Math.PI) * 0.22, z + Math.sin(c) * R, { cast: false });
    }
  }
  const roles: Role[] = (['小蕾', '阿冰', '老韩'] as const).map((name, i): Role => ({
    name, say: 'skate', kind: 'act', hours: RINK.hours, at: [x + RINK.loop, z, 0],
    look: look([{ shirt: '#f2ece0', hair: 'pony' as const, hat: 'santa' as const }, { shirt: P.roofBlue, hat: 'beanie' as const, hatColor: C.red }, { shirt: C.wine, hairColor: '#d9d6cf' }][i], 27 + i),
    act(fig, t) {
      neutral(fig);
      // 三个人一前一后绕圈，老韩滑得慢、圈小一点
      const slow = i === 2 ? 0.75 : 1, a = t * RINK.speed * slow + i * 2.1, rr = RINK.loop * (i === 2 ? 0.7 : 1);
      fig.root.position.set(x + Math.cos(a) * rr, y + RINK.ice, z + Math.sin(a) * rr);
      fig.root.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      fig.pose(t * 2.4 + i, 0.45);
      fig.arms(-0.25, -0.25);
      for (const [k, arm] of fig.parts.arms.entries()) arm.rotation.z = (k ? 1 : -1) * 0.55;
      fig.parts.body.rotation.x = 0.12;
    },
  }));
  return { roles };
}

/* ---------- 热红酒栗子摊 ---------- */
const STALL = {
  /** 摊子宽、深、柜台高、顶棚高（摊子自己的坐标：正面朝 +z，再整体转到 SPOTS.stall.rot）。 */
  w: 2.2, d: 1.2, counter: 1.0, roof: 2.3,
  vendor: [[15, 23.5]] as Shift[],
  guests: [[[16, 20]], [[18, 22.5]]] as Shift[][],
} as const;

function stall(mats: Materials, glow: Twinkle, group: THREE.Group) {
  const { x, z, rot } = SPOTS.stall, y = groundY(x, z);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rot;
  group.add(g);
  const { w, d, counter, roof } = STALL;
  put(g, roundedBox(w, counter, d * 0.55, 0.06), mats.get(C.wood), 0, 0, d * 0.2);
  put(g, new THREE.BoxGeometry(w + 0.1, 0.06, d * 0.6), mats.get(C.woodDark), 0, counter, d * 0.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(g, new THREE.CylinderGeometry(0.05, 0.05, roof, 6), mats.get(C.woodDark), sx * (w / 2 - 0.06), roof / 2, sz * (d / 2 - 0.06));
  // 顶棚：红白两色的坡顶，前沿垂一排小三角旗
  const top = put(g, new THREE.BoxGeometry(w + 0.4, 0.08, d + 0.5), mats.get(C.red), 0, roof, 0.05);
  top.rotation.x = -0.18;
  put(g, new THREE.BoxGeometry(w + 0.42, 0.12, 0.08), mats.get(C.snow), 0, roof - 0.05, d / 2 + 0.3);
  const bulb = new THREE.SphereGeometry(0.06, 6, 5);
  for (let i = 0; i < 9; i++) put(g, bulb, glow.get(i % 2 ? C.warm : C.gold, i % 3), -w / 2 - 0.1 + (i * (w + 0.2)) / 8, roof - 0.2 - Math.sin((i / 8) * Math.PI) * 0.08, d / 2 + 0.32, { cast: false });
  const s = sign(g, '热红酒 · 糖炒栗子', w - 0.2, 0.42, 0, roof + 0.36, d / 2 + 0.2, { bg: C.green, fg: '#fffaf0', border: C.gold });
  s.rotation.x = -0.1;
  // 柜台上：一锅热红酒、一口炒栗子的黑锅、几只杯子
  const pot = put(g, new THREE.CylinderGeometry(0.26, 0.22, 0.32, 14), mats.get('#8c2f2a'), -0.5, counter + 0.03, d * 0.2);
  put(pot, new THREE.CylinderGeometry(0.235, 0.235, 0.02, 14), mats.get(C.wine, { emissive: '#3a0a10', emissiveIntensity: 0.6 }), 0, 0.31, 0, { cast: false });
  put(g, new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.get(C.coal, { side: THREE.DoubleSide }), 0.45, counter + 0.33, d * 0.2);
  for (let i = 0; i < 10; i++) put(g, new THREE.SphereGeometry(0.06, 6, 5), mats.get('#7a4a2a'), 0.45 + Math.cos(i * 2.4) * 0.15 * (i % 3) / 2, counter + 0.12, d * 0.2 + Math.sin(i * 2.4) * 0.15 * (i % 3) / 2, { cast: false });
  for (let i = 0; i < 3; i++) put(g, new THREE.CylinderGeometry(0.05, 0.04, 0.11, 8), mats.get(C.snow), -0.05 + i * 0.13, counter + 0.09, d * 0.42, { cast: false });
  g.updateWorldMatrix(true, true);
  const steam = pot.localToWorld(new THREE.Vector3(0, 0.36, 0));
  // 摊主在柜台后面、两位客人在柜台前（摊子坐标 → 世界坐标）
  const world = (lx: number, lz: number): [number, number] => { const v = g.localToWorld(new THREE.Vector3(lx, 0, lz)); return [v.x, v.z]; };
  const front = world(0, 3);
  const vendorAt = world(-0.3, -0.25), guestAt = [world(-0.55, 1.35), world(0.55, 1.45)];
  const cup = new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8);
  const roles: Role[] = [
    { name: '老周', say: 'mulled', kind: 'act', hours: STALL.vendor, at: [...vendorAt, 0], look: look({ shirt: C.wine, hat: 'santa' as const }, 31),
      act(fig, t) {
        neutral(fig);
        face(fig, ...front);
        fig.arms(-0.7, -1.0 + Math.sin(t * 3) * 0.25);
        fig.parts.arms[1].rotation.z = Math.cos(t * 3) * 0.2;
      } },
    ...[0, 1].map((i): Role => {
      let held = false;
      return {
        name: ['阿雅', '大刘'][i], say: 'sip', kind: 'act', hours: STALL.guests[i], at: [...guestAt[i], 0],
        look: look([{ shirt: '#f2b8c6', hair: 'bun' as const }, { shirt: '#5a6f8a', hat: 'beanie' as const, hatColor: C.green }][i], 33 + i),
        act(fig, t) {
          if (!held) { put(fig.parts.arms[1], cup, mats.get(C.snow), 0, -0.45, 0.08, { cast: false }); held = true; }
          neutral(fig);
          face(fig, ...vendorAt);
          // 隔一会儿抬手喝一口
          const sip = smooth(0, 0.15, (t * 0.18 + i * 0.5) % 1) * (1 - smooth(0.3, 0.45, (t * 0.18 + i * 0.5) % 1));
          fig.arms(-0.2, -0.9 - 1.3 * sip);
          fig.parts.head.rotation.x = -0.2 * sip;
        },
      };
    }),
  ];
  return { roles, steam };
}

/* ---------- 合起来 ---------- */
export function createFolk(mats: Materials, glow: Twinkle, mobile: boolean) {
  const group = new THREE.Group();
  const fight = snowballFight(mats, group), snowman = snowmanBuild(mats, group), ice = rink(mats, glow, group, mobile), shop = stall(mats, glow, group);
  // 烟囱冒烟、锅里冒热气（建岛时记下的烟囱口；记完清掉）
  const chimneys = createPuffs(festoons.chimneys.splice(0), { per: mobile ? 6 : 10, life: 6, rise: 3.2, wind: [1.4, 0.5], spread: 0.8, size: [1.0, 3.6], color: '#e9edf0', opacity: 0.5 });
  const steam = createPuffs([shop.steam], { per: 8, life: 2.4, rise: 1.1, wind: [0.15, 0.1], spread: 0.3, size: [0.35, 1.1], color: '#ffffff', opacity: 0.55 });
  // 冰场围栏、小摊这些不动的零件按材质并成几个网格（雪人、雪球会动，上面已标成 dynamic）
  batchStatic(group);
  group.add(chimneys.points, steam.points);
  // 手机上只放打雪仗的小孩和摊主（少一些人，省一点）
  const roles = mobile ? [...fight.roles, shop.roles[0]] : [...fight.roles, ...snowman.roles, ...ice.roles, ...shop.roles];
  return {
    group, roles,
    update(t: number, hour: number, night: number, viewH: number) {
      fight.update(t, hour);
      snowman.update(hour);
      chimneys.update(t, 0.5 - night * 0.25, viewH);
      steam.update(t, onShift(STALL.vendor, hour) ? 0.55 : 0, viewH);
    },
  };
}
