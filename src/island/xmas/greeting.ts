/** 点圣诞老人的雪橇弹出的贺卡：沿用岛上地点卡片的样式，礼物是岛刊社最新的几篇文章。 */
import type { Card, IslandData } from '@/island/content';
import { LANDING } from '@/island/xmas/landing';

const GIFTS = 3;

export function greetingCard(data: IslandData): Card {
  const gifts = data.posts.slice(0, GIFTS);
  const at = `${String(LANDING.at).padStart(2, '0')}:00`;
  return {
    eyebrow: `圣诞老人 · 每晚 ${at} 降落码头`,
    title: '圣诞快乐！',
    lede: gifts.length
      ? `今晚的礼物已经塞进三户人家的烟囱，也给你留了一份：岛刊社最新的 ${gifts.length} 篇文章。`
      : '今晚的礼物已经塞进三户人家的烟囱。明年见！',
    items: gifts.map((p) => ({ label: p.title, sub: p.date, url: p.url })),
    note: `每晚 ${at} 雪橇落在码头东边的沙滩上，停 ${LANDING.park / 60} 分钟再飞走。打开「海浪声」能听见雪橇铃。`,
  };
}
