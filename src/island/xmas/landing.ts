/**
 * 雪橇每晚的降落（只管轨迹，不管模型）：
 *   21:00 前 50 秒离开航线 → 由西往东在三户人家的烟囱上悬停、各丢一个礼物下去 → 掠过渔港夜市和打雪仗的小孩，
 *   从海面一侧低空滑上码头东边的沙滩，21:00 整停稳（正对港口视角，背后就是大圣诞树）
 *   → 停 8 分钟，车尾留下一堆礼物（留到天亮） → 向东往海上拉起，爬升回到航线。
 * 全按岛上的钟（小时）算：拖时间条、快进都能看，不靠「从哪一帧开始」的状态。
 * 落点由空地搜索挑出：广场一带太挤（落下去被小摊、树挡住，港口和整岛视角都看不见），码头东边那条沙滩平、空、正对镜头。
 */
import * as THREE from 'three';
import { put, roundedBox, type Materials } from '@/island/geo';
import { groundY } from '@/island/terrain';

export const LANDING = {
  /** 几点整停稳（小时）、停多少秒。 */
  at: 21, park: 8 * 60,
  /** 降落那一段整队缩到多大（绕岛时放大是为了远处认得出，落到房子边上要按真大小）。 */
  scale: 1,
  /** 停稳时雪橇中心的位置，车头朝 +x：领头那头鹿的鼻尖停在沙滩遮阳伞前面。 */
  stop: { x: 3.6, z: 24.75 },
  /** 着地点：从这里开始贴地滑到 stop（再往西是码头栈桥）。 */
  touch: { x: 2.0, z: 24.75 },
  /** 烟囱上悬停：比烟囱口高多少米、停几秒、悬停后几秒丢礼物。 */
  hover: 1.2, hold: 6, drop: 1.4,
  /** 各段飞多少秒：进场（离开航线飞到第一户）、户与户之间、最后一户到停稳、起飞回航线。 */
  fly: { entry: 10, hop: 5, final: 12, takeoff: 14 },
  /** 离开 / 回到航线时和圆圈航线混合几秒。 */
  blend: 10,
  /** 点雪橇：离雪橇中段多少像素以内都算点中。 */
  pickPx: 44,
  /** 挑哪几户：在广场西边的平地人家（烟囱口不高过 maxY），最多 count 户，离 near 最近的几户；由西往东挨个去。 */
  houses: { count: 3, near: [-12, 8] as [number, number], maxX: -3, maxY: 8 },
  /** 停稳后旁边那堆礼物：几点前一直留着（天亮收走）。 */
  giftsUntil: 6,
} as const;

const GIFT_COLORS = [['#c8332b', '#f3c454'], ['#2f7a52', '#f6f3ec'], ['#3f6fa8', '#f3c454'], ['#f3c454', '#c8332b']] as const;
const G = 9.8;
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

function giftBox(mats: Materials, size: number, [body, ribbon]: readonly [string, string]) {
  const g = new THREE.Group();
  put(g, roundedBox(size, size * 0.8, size, size * 0.08), mats.get(body), 0, 0, 0);
  put(g, new THREE.BoxGeometry(size * 1.02, size * 0.82, size * 0.18), mats.get(ribbon), 0, 0, 0, { cast: false });
  put(g, new THREE.BoxGeometry(size * 0.18, size * 0.82, size * 1.02), mats.get(ribbon), 0, 0, 0, { cast: false });
  put(g, new THREE.TorusGeometry(size * 0.16, size * 0.05, 6, 10), mats.get(ribbon), 0, size * 0.88, 0, { cast: false });
  return g;
}

/** 曲线上每个控制点对应的弧长比例（getPointAt 的参数）。 */
function knotsU(curve: THREE.CatmullRomCurve3, n: number) {
  const per = 40, lengths = curve.getLengths((n - 1) * per), total = lengths[lengths.length - 1];
  return Array.from({ length: n }, (_, i) => lengths[i * per] / total);
}

export interface Flight { active: boolean; pos: THREE.Vector3; ahead: THREE.Vector3; shrink: number; grounded: number }

export function createLanding(mats: Materials, chimneys: THREE.Vector3[]) {
  const group = new THREE.Group();
  const L = LANDING, g0 = groundY(L.stop.x, L.stop.z);
  const [nx, nz] = L.houses.near;
  const tops = chimneys.filter((c) => c.x < L.houses.maxX && c.y < L.houses.maxY)
    .sort((a, b) => Math.hypot(a.x - nx, a.z - nz) - Math.hypot(b.x - nx, b.z - nz)).slice(0, L.houses.count)
    .sort((a, b) => a.x - b.x);
  const holds = tops.map((c) => c.clone().setY(c.y + L.hover));
  const first = holds[0] ?? new THREE.Vector3(-10, 14, 8), last = holds[holds.length - 1] ?? first;
  const stop = new THREE.Vector3(L.stop.x, g0, L.stop.z), touch = new THREE.Vector3(L.touch.x, g0, L.touch.z);
  // 进场：从岛西北高处斜着下来；最后一户之后往南飞过夜市、打雪仗的小孩，到海面上空转向，贴着水面滑上沙滩
  const pts = [
    new THREE.Vector3(first.x - 10, 24, first.z - 14), new THREE.Vector3(first.x - 4, first.y + 5, first.z - 5),
    ...(holds.length ? holds : [first]),
    new THREE.Vector3(last.x + 1, 7.5, last.z + 7), new THREE.Vector3(touch.x - 8.5, g0 + 4.3, touch.z + 2.75),
    new THREE.Vector3(touch.x - 5, g0 + 2.1, touch.z + 2.25), new THREE.Vector3(touch.x - 1.6, g0 + 0.9, touch.z + 0.45), touch, stop,
  ];
  const approach = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const u = knotsU(approach, pts.length);
  const holdU = holds.map((_, i) => u[2 + i]);
  // 起飞：顺着沙滩往东加速，拐向海面拉起（东边有遮阳伞、椰子树，不能贴着岸飞）
  const takeoff = new THREE.CatmullRomCurve3([
    stop, new THREE.Vector3(stop.x + 2.8, g0 + 0.05, stop.z + 0.1), new THREE.Vector3(stop.x + 5.6, g0 + 1.4, stop.z + 0.9),
    new THREE.Vector3(stop.x + 8.6, g0 + 4.4, stop.z + 2.8), new THREE.Vector3(stop.x + 12.2, g0 + 8.4, stop.z + 6.3),
    new THREE.Vector3(stop.x + 16.4, g0 + 13, stop.z + 11), new THREE.Vector3(stop.x + 21.5, 20, stop.z + 15.5),
  ], false, 'centripetal');

  // 时间表（秒，0 = 停稳那一刻）：[开始, 结束, 起点 u, 终点 u, 缓动]
  type Seg = { from: number; to: number; u0: number; u1: number; ease: (x: number) => number };
  const segs: Seg[] = [];
  const easeOut = (x: number) => 1 - (1 - x) ** 2, inOut = (x: number) => x * x * (3 - 2 * x);
  const nHold = Math.max(1, holds.length);
  const total = L.fly.entry + nHold * L.hold + (nHold - 1) * L.fly.hop + L.fly.final;
  let clock = -total, uAt = 0;
  const flyTo = (dur: number, u1: number, ease: Seg['ease']) => { segs.push({ from: clock, to: clock + dur, u0: uAt, u1, ease }); clock += dur; uAt = u1; };
  const hold = (dur: number) => { segs.push({ from: clock, to: clock + dur, u0: uAt, u1: uAt, ease: () => 0 }); clock += dur; };
  const holdTimes: number[] = [];
  flyTo(L.fly.entry, holdU[0] ?? u[2], easeOut);
  for (let i = 0; i < nHold; i++) {
    if (i) flyTo(L.fly.hop, holdU[i], inOut);
    holdTimes.push(clock);
    hold(L.hold);
  }
  flyTo(L.fly.final, 1, inOut);
  const start = -total, end = L.park + L.fly.takeoff;

  // 丢进烟囱的礼物（一户一个，悬停时从后座掉下去）、停稳后旁边那堆礼物
  const drops = tops.map((_, i) => { const b = giftBox(mats, 0.34, GIFT_COLORS[i % GIFT_COLORS.length]); b.visible = false; group.add(b); return b; });
  const pile = new THREE.Group();
  // 车尾后面的沙滩上（车头朝 +x，所以是 -x 一侧）
  [[-2.0, -0.2, 0.5, 0.2], [-2.5, 0.35, 0.38, -0.4], [-1.7, 0.45, 0.3, 0.7], [-2.6, -0.45, 0.28, 1.1]].forEach(([lx, lz, sz, rot], i) => {
    const b = giftBox(mats, sz, GIFT_COLORS[i % GIFT_COLORS.length]);
    b.position.set(stop.x + lx, g0 + sz * 0.4, stop.z + lz);
    b.rotation.y = rot;
    pile.add(b);
  });
  group.add(pile);

  const out: Flight = { active: false, pos: new THREE.Vector3(), ahead: new THREE.Vector3(), shrink: 0, grounded: 0 };
  const dir = new THREE.Vector3(), od = new THREE.Vector3(), tmp = new THREE.Vector3();
  return {
    group,
    /** 降落那一段是几点几分开始、几点几分回到航线（小时），拍片、检查脚本用。 */
    window: { from: L.at + start / 3600, to: L.at + end / 3600 },
    update(hour: number, t: number, orbitP: THREE.Vector3, orbitAhead: THREE.Vector3): Flight {
      let s = (hour - L.at) * 3600;
      if (s > 12 * 3600) s -= 24 * 3600;
      if (s < -12 * 3600) s += 24 * 3600;
      // 礼物堆：停稳 3 秒后冒出来，留到天亮
      const pileOn = s > 3 || hour < L.giftsUntil;
      pile.visible = pileOn;
      if (pileOn) pile.scale.setScalar(s > 3 && s < 4 ? smooth(3, 4, s) : 1);
      for (const d of drops) d.visible = false;
      out.active = s >= start && s <= end;
      if (!out.active) {
        out.pos.copy(orbitP); out.ahead.copy(orbitAhead); out.shrink = 0; out.grounded = 0;
        return out;
      }
      if (s <= 0) {
        // 进场到停稳
        const seg = segs.find((g) => s <= g.to) ?? segs[segs.length - 1];
        const k = seg.to > seg.from ? THREE.MathUtils.clamp((s - seg.from) / (seg.to - seg.from), 0, 1) : 1;
        const uu = THREE.MathUtils.lerp(seg.u0, seg.u1, seg.ease(k));
        approach.getPointAt(uu, out.pos);
        approach.getTangentAt(Math.min(uu, 0.999), dir);
        // 悬停时上下轻轻晃一点；礼物从后座掉进烟囱
        holdTimes.forEach((h0, i) => {
          if (s >= h0 && s <= h0 + L.hold) out.pos.y += Math.sin((s - h0) * 2.2) * 0.12;
          const fall = s - (h0 + L.drop), y0 = holds[i].y + 1.3 * L.scale, drop = Math.sqrt((2 * (y0 - tops[i].y)) / G);
          if (fall >= 0 && fall <= drop) {
            drops[i].visible = true;
            drops[i].position.set(tops[i].x - dir.x * 0.38, y0 - 0.5 * G * fall * fall, tops[i].z - dir.z * 0.38);
            drops[i].rotation.set(fall * 3, fall * 2, 0);
            drops[i].scale.setScalar(1 - 0.6 * smooth(drop * 0.75, drop, fall));
          }
        });
        const k0 = smooth(start, start + L.blend, s);
        out.pos.lerpVectors(orbitP, out.pos, k0);
        od.subVectors(orbitAhead, orbitP).normalize();
        dir.lerpVectors(od, dir, k0).normalize();
        out.shrink = smooth(start, start + L.fly.entry, s);
      } else if (s <= L.park) {
        out.pos.copy(stop);
        dir.set(1, 0, 0);
        out.shrink = 1;
      } else {
        // 起飞：先在地上加速，再拉起爬升，最后几秒并回圆圈航线
        const k = (s - L.park) / L.fly.takeoff, uu = k * k;
        takeoff.getPointAt(uu, out.pos);
        takeoff.getTangentAt(Math.max(uu, 0.001), dir);
        const k1 = smooth(L.fly.takeoff * 0.5, L.fly.takeoff, s - L.park);
        out.pos.lerp(orbitP, k1);
        od.subVectors(orbitAhead, orbitP).normalize();
        dir.lerp(od, k1).normalize();
        out.shrink = 1 - smooth(L.park + L.fly.takeoff * 0.35, end, s);
      }
      out.pos.y = Math.max(out.pos.y, g0);
      out.grounded = smooth(-1, 0.3, s) * (1 - smooth(L.park, L.park + 0.6, s));
      out.ahead.copy(out.pos).add(tmp.copy(dir).multiplyScalar(2));
      return out;
    },
  };
}
