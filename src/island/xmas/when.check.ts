/** 检查圣诞版的节期判断：bun src/island/xmas/when.check.ts */
import { xmasOn } from '@/island/xmas/when';

const cases: [string, string, boolean][] = [
  ['2026-11-30', '', false], ['2026-12-01', '', true], ['2026-12-25', '', true], ['2026-12-26', '', false],
  ['2026-12-27', '', false], ['2027-01-01', '', false], ['2027-07-01', '', false],
  ['2027-07-01', '?xmas=1', true], ['2027-07-01', '?fest=xmas', true],
  ['2026-12-25', '?xmas=0', false], ['2026-12-25', '?fest=ny', false], ['2026-12-25', '?island-debug&xmas=0', false],
];
let bad = 0;
for (const [day, search, want] of cases) {
  const [y, m, d] = day.split('-').map(Number), got = xmasOn(new Date(y, m - 1, d, 12), search);
  if (got !== want) { bad++; console.error(`[xmas-check] ${day} ${search || '(无参数)'}：应为 ${want}，实际 ${got}`); }
}
if (bad) process.exit(1);
console.log(`[xmas-check] OK：${cases.length} 个日期和参数的判断都对`);
