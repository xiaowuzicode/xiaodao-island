/**
 * 跨年烟花岛什么时候亮：每年 12 月 26 日到次年 1 月 10 日（圣诞过完自动切入，覆盖跨年与 1.1–1.7 活动期）。
 * 统一由 festival.ts 调度；支持 ?fest=ny / ?ny=1 随时预览或拍片，?fest=none / ?ny=0 关闭。
 */
import { FESTIVAL_WINDOWS, resolveFestivals } from '@/island/festival';

export const NY_WINDOW = FESTIVAL_WINDOWS.ny;

export function nyOn(date: Date = new Date(), search: string = typeof location === 'undefined' ? '' : location.search): boolean {
  return resolveFestivals(date, search).ny;
}
