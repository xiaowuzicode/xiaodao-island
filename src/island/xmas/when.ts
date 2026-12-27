/**
 * 圣诞版小岛什么时候亮：每年 12 月 1 日到 12 月 25 日（圣诞过完自动切给跨年烟花岛）。
 * 统一由 festival.ts 调度；支持 ?fest=xmas / ?xmas=1 随时回看，?fest=none / ?xmas=0 关闭。
 */
import { FESTIVAL_WINDOWS, resolveFestivals } from '@/island/festival';

export const XMAS_WINDOW = FESTIVAL_WINDOWS.xmas;

export function xmasOn(date: Date = new Date(), search: string = typeof location === 'undefined' ? '' : location.search): boolean {
  return resolveFestivals(date, search).xmas;
}
