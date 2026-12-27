/**
 * 检查跨年烟花岛的节期判断与 5 块年度实验路牌坐标摆放：bun src/island/ny2027/when.check.ts
 */
import { lampPositions } from '@/island/decor';
import { BENCHES, GROUND, SIGNPOST, hitFootprint, roadClearance } from '@/island/layout';
import { MILESTONES } from '@/island/ny2027/decor';
import { nyOn } from '@/island/ny2027/when';
import { groundY } from '@/island/terrain';
import { TREE } from '@/island/xmas/decor';
import { festiveClear } from '@/island/xmas/folk';

const cases: [string, string, boolean][] = [
  ['2026-12-25', '', false],
  ['2026-12-26', '', true],
  ['2026-12-27', '', true],
  ['2026-12-31', '', true],
  ['2027-01-01', '', true],
  ['2027-01-07', '', true],
  ['2027-01-10', '', true],
  ['2027-01-11', '', false],
  ['2026-12-24', '?fest=ny', true],
  ['2027-07-01', '?ny=1', true],
  ['2027-01-01', '?ny=0', false],
  ['2027-01-01', '?fest=none', false],
  ['2027-01-01', '?island-debug&ny=0', false],
];

let bad = 0;
for (const [day, search, want] of cases) {
  const [y, m, d] = day.split('-').map(Number);
  const got = nyOn(new Date(y, m - 1, d, 12), search);
  if (got !== want) {
    bad++;
    console.error(`[ny2027-check] ${day} ${search || '(无参数)'}：应为 ${want}，实际 ${got}`);
  }
}

const lamps = lampPositions();
for (const m of MILESTONES) {
  if (groundY(m.x, m.z) !== GROUND) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 不在草地层`); }
  if (roadClearance(m.x, m.z) < 0.8) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 离路太近`); }
  if (hitFootprint(m.x, m.z, 1.0)) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 撞到建筑 ${hitFootprint(m.x, m.z, 1.0)}`); }
  if (festiveClear(m.x, m.z)) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 占到圣诞活动场地`); }
  if (Math.hypot(m.x - TREE.x, m.z - TREE.z) < 4.8) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 离圣诞树太近`); }
  if (BENCHES.some(([bx, bz]) => Math.hypot(m.x - bx, m.z - bz) < 2.0)) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 挡住长椅`); }
  if (Math.hypot(m.x - SIGNPOST[0], m.z - SIGNPOST[1]) < 2.0) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 挡住指路牌`); }
  if (lamps.some((l) => Math.hypot(m.x - l.x, m.z - l.z) < 1.2)) { bad++; console.error(`[ny2027-check] 路牌 ${m.id} 撞到路灯`); }
}

if (bad) process.exit(1);
console.log(`[ny2027-check] OK：${cases.length} 个节期用例 + ${MILESTONES.length} 块年度实验路牌位置全部通过`);
