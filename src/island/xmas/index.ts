/** 圣诞版小岛：落雪、圣诞布置、屋檐和松杉上的彩灯、海面浮冰、过节的岛民和小摊冰场、圣诞老人的雪橇。积雪和冬天配色在 look.ts（建场景前后各调一次）。 */
import * as THREE from 'three';
import { festoons } from '@/island/buildings';
import { batchStatic, type Materials } from '@/island/geo';
import { createBells } from '@/island/xmas/bells';
import { buildXmasDecor } from '@/island/xmas/decor';
import { buildFestoons } from '@/island/xmas/festoon';
import { createFolk } from '@/island/xmas/folk';
import { createIce } from '@/island/xmas/ice';
import { Twinkle } from '@/island/xmas/glow';
import { createSleigh } from '@/island/xmas/sleigh';
import { createSnowfall } from '@/island/xmas/snowfall';

/** 树顶星那盏灯天全黑时的亮度。 */
const STAR_LIGHT = 34;

/** soundOn：访客开没开「海浪声」（开了才响雪橇铃）。 */
export function createXmas(mats: Materials, mobile: boolean, soundOn: () => boolean = () => false) {
  const group = new THREE.Group(), glow = new Twinkle();
  // 烟囱口：雪橇挑几户丢礼物；之后 createFolk 拿去冒烟（会清空登记表），所以先复制一份
  const chimneys = festoons.chimneys.map((c) => c.clone());
  const decor = buildXmasDecor(mats, glow, mobile), snow = createSnowfall(mobile), sleigh = createSleigh(mats, glow, mobile, chimneys);
  const bells = createBells(soundOn);
  // 合批：树上几百颗灯泡、灯塔彩灯、横幅杆子按材质并成几个网格（彩灯闪烁靠材质，合并后照样闪）。
  // 彩球、礼物盒要单独点、悬停时放大，不并；每个礼物盒自己内部并一下
  for (const m of decor.tree.ornaments) m.userData.dynamic = true;
  for (const g of decor.tree.gifts) { batchStatic(g); g.userData.dynamic = true; }
  batchStatic(decor.tree.group);
  decor.tree.group.userData.dynamic = true;
  batchStatic(decor.group);
  const lights = buildFestoons(glow, mobile), ice = createIce(mobile), folk = createFolk(mats, glow, mobile);
  group.add(decor.group, lights.group, ice.mesh, folk.group, snow.points, sleigh.group);
  snow.points.castShadow = false;
  return {
    group, sleigh,
    /** 广场圣诞树（年终礼物版要用到它的彩球和礼物盒）。 */
    tree: decor.tree,
    /** 节日里才有的岛民（打雪仗、滑冰、守小摊……），建岛民时接在角色表后面。 */
    roles: folk.roles,
    /** px：一米远处一米长的东西在画面上占多少像素（烟、热气的粒子按它定大小）；cam：镜头位置（铃声远近）。 */
    update(t: number, dt: number, night: number, hour: number, px: number, cam: THREE.Vector3) {
      folk.update(t, hour, night, px);
      glow.update(t, night);
      snow.update(t, dt);
      ice.update(t);
      sleigh.update(t, night, hour);
      bells.update(t, cam.distanceTo(sleigh.position), sleigh.group.visible, sleigh.state.flying);
      if (decor.light) decor.light.intensity = Math.max(0, night - 0.2) * STAR_LIGHT;
    },
  };
}
export type Xmas = ReturnType<typeof createXmas>;
