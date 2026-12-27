/**
 * 检查统一节日调度（按日期自动切换 + ?fest= 手动切换 + 兼容旧参数）：bun src/island/festival.check.ts
 */
import { buildFestivalUrl, resolveFestivals, type Festival } from '@/island/festival';

const cases: [string, string, Festival, boolean, boolean][] = [
  ['2026-11-30', '', 'none', false, false],
  ['2026-12-01', '', 'xmas', true, false],
  ['2026-12-25', '', 'xmas', true, false],
  ['2026-12-26', '', 'ny', false, true],
  ['2026-12-27', '', 'ny', false, true],
  ['2026-12-31', '', 'ny', false, true],
  ['2027-01-01', '', 'ny', false, true],
  ['2027-01-10', '', 'ny', false, true],
  ['2027-01-11', '', 'none', false, false],
  ['2027-02-06', '', 'none', false, false], // 春节槽位暂未启用
  // 手动切换
  ['2026-12-24', '?fest=ny', 'ny', false, true],
  ['2026-12-24', '?fest=none', 'none', false, false],
  ['2027-07-01', '?fest=xmas', 'xmas', true, false],
  ['2027-07-01', '?fest=ny', 'ny', false, true],
  // 兼容旧参数
  ['2026-12-24', '?ny=1', 'ny', false, true],
  ['2026-12-24', '?xmas=1&ny=1', 'ny', true, true],
  ['2026-12-31', '?xmas=1', 'xmas', true, false],
  ['2026-12-31', '?ny=0', 'none', false, false],
];

let bad = 0;
for (const [day, search, wantActive, wantXmas, wantNy] of cases) {
  const [y, m, d] = day.split('-').map(Number);
  const got = resolveFestivals(new Date(y, m - 1, d, 12), search);
  if (got.active !== wantActive || got.xmas !== wantXmas || got.ny !== wantNy) {
    bad++;
    console.error(`[festival-check] ${day} ${search || '(无参数)'}：应为 (${wantActive}, xmas=${wantXmas}, ny=${wantNy})，实际 (${got.active}, xmas=${got.xmas}, ny=${got.ny})`);
  }
}

const url1 = buildFestivalUrl('ny', { pathname: '/', search: '?island-debug&xmas=1', hash: '' });
if (url1 !== '/?island-debug=&fest=ny' && url1 !== '/?island-debug&fest=ny') {
  bad++;
  console.error(`[festival-check] buildFestivalUrl 结果异常：${url1}`);
}
const url2 = buildFestivalUrl('auto', { pathname: '/', search: '?fest=ny', hash: '#lighthouse' });
if (url2 !== '/#lighthouse') {
  bad++;
  console.error(`[festival-check] buildFestivalUrl(auto) 结果异常：${url2}`);
}

if (bad) process.exit(1);
console.log(`[festival-check] OK：${cases.length} 个节日切换用例与链接生成全部通过`);
