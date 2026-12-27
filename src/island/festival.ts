/**
 * 小岛节日调度（互斥生效，所有节日代码都保留，按日期自动切换，也支持地址栏或菜单手动切换）：
 * - xmas：12 月 1 日 – 12 月 25 日（圣诞节过完自动收起）
 * - ny：12 月 26 日 – 次年 1 月 10 日（跨年烟花岛）
 * - spring：春节预留槽位（2027 农历大年初一为 2 月 6 日，后续补上 src/island/spring/ 并启用即可）
 * - none：其余日期为平时的小岛
 *
 * 地址栏参数：
 * - ?fest=none | xmas | ny | spring  手动切到指定节日（最推荐，方便预览、拍片与分享）
 * - 兼容旧参数 ?xmas=1/0、?ny=1/0（同时传 ?xmas=1&ny=1 时可叠加预览）
 */

export type Festival = 'none' | 'xmas' | 'ny' | 'spring';

export interface FestivalState {
  /** 当前主节日（用于 UI 高亮显示）。 */
  active: Festival;
  xmas: boolean;
  ny: boolean;
  spring: boolean;
  /** 是否由地址栏显式指定（否则为按日期自动判断）。 */
  forced: boolean;
}

export const FESTIVAL_WINDOWS = {
  xmas: { from: [12, 1], until: [12, 25], enabled: true },
  ny: { from: [12, 26], until: [1, 10], enabled: true },
  spring: { from: [1, 28], until: [2, 22], enabled: false },
} as const;

function inWindow(date: Date, from: readonly [number, number], until: readonly [number, number]): boolean {
  const n = (date.getMonth() + 1) * 100 + date.getDate();
  const a = from[0] * 100 + from[1];
  const b = until[0] * 100 + until[1];
  return a <= b ? n >= a && n <= b : n >= a || n <= b;
}

function autoFestival(date: Date): Festival {
  if (FESTIVAL_WINDOWS.xmas.enabled && inWindow(date, FESTIVAL_WINDOWS.xmas.from, FESTIVAL_WINDOWS.xmas.until)) return 'xmas';
  if (FESTIVAL_WINDOWS.ny.enabled && inWindow(date, FESTIVAL_WINDOWS.ny.from, FESTIVAL_WINDOWS.ny.until)) return 'ny';
  if (FESTIVAL_WINDOWS.spring.enabled && inWindow(date, FESTIVAL_WINDOWS.spring.from, FESTIVAL_WINDOWS.spring.until)) return 'spring';
  return 'none';
}

export function resolveFestivals(
  date: Date = new Date(),
  search: string = typeof location === 'undefined' ? '' : location.search,
): FestivalState {
  const params = new URLSearchParams(search);
  const fest = params.get('fest');
  if (fest === 'none' || fest === 'xmas' || fest === 'ny' || fest === 'spring') {
    return { active: fest, xmas: fest === 'xmas', ny: fest === 'ny', spring: fest === 'spring', forced: true };
  }

  const fx = params.get('xmas');
  const fn = params.get('ny');
  if (fx !== null || fn !== null) {
    const base = autoFestival(date);
    // 单独传 ?ny=1 时默认切纯跨年岛（不叠圣诞）；同时传 ?xmas=1&ny=1 则允许叠加
    let xmas = fx === '1' ? true : fx === '0' ? false : fn === '1' ? false : base === 'xmas';
    let ny = fn === '1' ? true : fn === '0' ? false : fx === '1' ? false : base === 'ny';
    const active: Festival = ny ? 'ny' : xmas ? 'xmas' : 'none';
    return { active, xmas, ny, spring: false, forced: true };
  }

  const active = autoFestival(date);
  return { active, xmas: active === 'xmas', ny: active === 'ny', spring: active === 'spring', forced: false };
}

/** 切到指定节日：保留其余地址栏参数（如 ?island-debug），清除旧的 ?xmas/?ny 并刷新页面。 */
export function buildFestivalUrl(target: Festival | 'auto', loc: Pick<Location, 'pathname' | 'search' | 'hash'> = location): string {
  const params = new URLSearchParams(loc.search);
  params.delete('xmas');
  params.delete('ny');
  if (target === 'auto') params.delete('fest');
  else params.set('fest', target);
  const q = params.toString();
  return `${loc.pathname}${q ? `?${q}` : ''}${loc.hash}`;
}
