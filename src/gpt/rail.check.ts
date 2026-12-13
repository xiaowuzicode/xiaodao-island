/** bun src/gpt/rail.check.ts — 检查环线接缝、车距及风车一侧的净空。 */
import { railPath } from './rail';
import { MILL, PIER, RAIL_RADIUS, CAR_SPACING as spacing } from './layout';

const route = railPath();
const pierEnd = {
  x: PIER.x + Math.sin(PIER.turn) * PIER.length,
  z: PIER.z + Math.cos(PIER.turn) * PIER.length,
};
const samples = 720;
const maxGapError = 0.025;
const trainHalfWidth = 0.74;
const minWaterGap = 2.6;
let lowest = Infinity, highest = -Infinity;

if (route.getPointAt(0).distanceTo(route.getPointAt(1)) > 0.001) throw new Error('铁路线首尾没有闭合');
for (let i = 0; i < samples; i++) {
  const u = i / samples;
  const p = route.getPointAt(u);
  lowest = Math.min(lowest, p.y);
  highest = Math.max(highest, p.y);
  if (p.y < 0.40) throw new Error('浮轨沉入水面，采样点 ' + i);
  if (Math.hypot(p.x / 20, p.z / 14) <= 1) throw new Error('海上列车驶上主岛，采样点 ' + i);
  if (Math.hypot(p.x - pierEnd.x, p.z - pierEnd.z) < 1.8) throw new Error('海上列车碰到栈桥，采样点 ' + i);
  const car = route.getPointAt((u + 1 - spacing / route.getLength()) % 1);
  const ellipse = Math.hypot(p.x / RAIL_RADIUS.x, p.z / RAIL_RADIUS.z);
  if (Math.abs(ellipse - 1) > 0.001) throw new Error('火车偏离环岛轨道，采样点 ' + i);
  if (Math.abs(p.distanceTo(car) - spacing) > maxGapError) throw new Error('弯道车距异常，采样点 ' + i);
  if (Math.hypot(p.x - MILL.x, p.z - MILL.z) < 3.8 + minWaterGap + trainHalfWidth) {
    throw new Error('车厢刮碰风车，采样点 ' + i);
  }
}
if (lowest > 0.8 || highest < 5) throw new Error('浮轨必须同时经过水面段与升空段');
console.log('[gpt-island] 环线、车距、岛岸净空和浮轨高度检查通过');
