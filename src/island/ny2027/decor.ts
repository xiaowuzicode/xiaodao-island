/**
 * 跨年岛场景布置：
 * 1. 灯塔「2027」跨年发光灯牌 + 观景台暖金光环（天黑自动点亮辉光）；
 * 2. 沿东南海滨草坪到灯塔脚下排开 5 块「小岛Lab · 2026 年度实验路牌」，
 *    每块带夜间暖灯、悬停名牌，点开弹出该年度实验的详情卡与直达入口。
 */
import { SITE } from '@/site.config';
import * as THREE from 'three';
import { LINKS, wechatImage, type Card, type IslandData } from '@/island/content';
import { put, type Materials } from '@/island/geo';
import { LIGHTHOUSE_POS } from '@/island/lighthouse';
import { signTexture } from '@/island/signs';
import { groundY } from '@/island/terrain';
import { ISLAND_FILM, videoUrl } from '@/island/videos';

export interface MilestoneSpec {
  id: string;
  no: string;
  title: string;
  sub: string;
  x: number;
  z: number;
  rot: number;
  card: (d: IslandData) => Card;
}

/** 5 块 2026 年度实验路牌：从圣诞树东侧一路延展到灯塔脚下（全部避开道路、建筑、长椅、圣诞场地与路灯）。 */
const AUTHOR_MILESTONES: readonly MilestoneSpec[] = [
  {
    id: 'm1-island', no: '2026 · 01', title: '3D 小岛进化', sub: '文字站 → 滑板、钓鱼、64 位居民',
    x: 15.5, z: 18.0, rot: 0.42,
    card: () => ({
      eyebrow: '2026 年度实验 · 01',
      title: '从一页白字长成 3D 小岛',
      lede: '7 月 26 日上线时还只是文章存档和日报；10 月起捏出了海水、灯塔、滑板、钓鱼，11 月又住进了 64 个按点上下班的居民。',
      items: [
        { label: '踩上滑板，绕小岛飞一圈', sub: '小游戏 · /play/skate/', url: '/play/skate/' },
        { label: ISLAND_FILM.title, sub: '小岛介绍片 · 在这里直接播放', url: videoUrl(ISLAND_FILM.bvid), play: ISLAND_FILM.bvid },
      ],
    }),
  },
  {
    id: 'm2-games', no: '2026 · 02', title: '5 个可玩小游戏', sub: '猜字、邮差、滑板、拍蚊子',
    x: 17.0, z: 16.5, rot: 0.52,
    card: () => ({
      eyebrow: '2026 年度实验 · 02',
      title: '顺手做了 5 个点开就能玩的小游戏',
      lede: '有客串大模型的「人形大模型」「猜下一个字」，也有住在这座岛上的邮差、滑板和 30 秒拍蚊子。',
      items: [
        { label: '小岛邮差：替邮差送一天信', sub: '站内直玩 · /play/walk/', url: '/play/walk/' },
        { label: '滑板环岛：还能长翅膀飞上云', sub: '站内直玩 · /play/skate/', url: '/play/skate/' },
        { label: '30 秒拍蚊子', sub: '桌面端小游戏 · /play/mosquito/', url: '/play/mosquito/' },
      ],
    }),
  },
  {
    id: 'm3-films', no: '2026 · 03', title: '40+ 代码动画片', sub: 'Token 获科学 3 分钟三等奖',
    x: 23.0, z: 9.0, rot: 0.65,
    card: () => ({
      eyebrow: '2026 年度实验 · 03',
      title: '一个人跑起代码制片厂',
      lede: '没学剪辑、没买设备，用代码搭出彩铅动画引擎和克隆配音，三个月攒出 40 多个成片工程，讲 Token 那期还拿了 B 站科学三分钟三等奖。',
      items: [
        { label: '172 万人围观 9 个 AI 造桥：其实一局没上场', sub: 'B 站实测 · 站内播放', url: videoUrl('BV1MgWo6KEpz'), play: 'BV1MgWo6KEpz' },
        { label: '问 AI「一加一等于」，它最想接的不是二', sub: 'B 站实测 · 站内播放', url: videoUrl('BV1HWWV6qEyv'), play: 'BV1HWWV6qEyv' },
      ],
      cta: { label: `去 ${SITE.channel.platform}「${SITE.channel.name}」看全部`, url: LINKS.bilibili, external: true },
    }),
  },
  {
    id: 'm4-notes', no: '2026 · 04', title: '700 篇实战笔记', sub: '文章、日报与免费实战手册',
    x: 25.0, z: 7.0, rot: 0.72,
    card: (d) => ({
      eyebrow: '2026 年度实验 · 04',
      title: `${d.postCount} 篇笔记、${d.issueCount} 期日报`,
      lede: '不追空洞新闻，记录一线 AI 工程实测、踩坑和泼冷水。把踩过的坑整理成免费的《Claude Code 实战手册》和开源 Skills 指南。',
      items: [
        { label: `翻阅全部 ${d.postCount} 篇文章`, sub: '开放网页存档 · /archive/', url: '/archive/' },
        { label: '免费领《Claude Code 实战手册》v2', sub: '18 章 + 配置包 · /handbook/', url: '/handbook/' },
        { label: '文章里的开源 Skills 去哪装', sub: `避坑指南 · ${new URL(SITE.url).host}/skills/`, url: `${SITE.url}/skills/` },
      ],
    }),
  },
  {
    id: 'm5-lab', no: '2026 · 05', title: '新名字：小岛Lab', sub: '2027 继续在岛上做实验',
    x: 27.5, z: 4.5, rot: 0.78,
    card: () => ({
      eyebrow: '2026 年度实验 · 05',
      title: '频道正式改名「小岛Lab」',
      lede: '以前叫胖胖不胖的AI小岛，跨年起正式叫「小岛Lab」。小岛还是那座岛，2027 年继续在岛上拆原理、做实测、造好玩的东西。',
      image: wechatImage((name) => `公众号「${name}」· 与 B 站「${SITE.channel.name}」互通`, 164),
      items: [
        { label: `${SITE.channel.platform}关注「${SITE.channel.name}」`, sub: '彩铅动画、代码实验、互动小游戏', url: LINKS.bilibili },
        { label: '关于岛主', sub: '/about/', url: '/about/' },
      ],
      cta: { label: `去 ${SITE.channel.platform}「${SITE.channel.name}」`, url: LINKS.bilibili, external: true },
    }),
  },
];

/** 实际立起来的路牌：换成自己的站时，在 site.config.ts 里把 milestones 关掉，或直接改上面的内容。 */
export const MILESTONES: readonly MilestoneSpec[] = SITE.milestones ? AUTHOR_MILESTONES : [];

/** 建岛时不在这 5 块年度实验路牌周围种树或摆草丛。 */
export function nyClear(x: number, z: number) {
  return MILESTONES.some((m) => Math.hypot(x - m.x, z - m.z) < 1.9);
}

/** 发光「2027」灯塔牌贴图。 */
function neon2027Texture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#132824';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = '#ffe58f';
    ctx.font = '800 122px -apple-system, "PingFang SC", "SF Pro Display", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2027', 256, 102);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildNewYearDecor(mats: Materials, host: HTMLElement) {
  const group = new THREE.Group();

  // 1. 灯塔「2027」跨年发光灯牌（挂在灯塔南西侧，面向全岛与港湾镜头）
  const [lx, lz] = LIGHTHOUSE_POS;
  const ly = groundY(lx, lz);
  const beaconTex = neon2027Texture();
  const beaconMat = new THREE.MeshStandardMaterial({
    map: beaconTex,
    emissive: new THREE.Color('#ffcf66'),
    emissiveMap: beaconTex,
    emissiveIntensity: 0.4,
    roughness: 0.4,
  });
  const beacon = put(group, new THREE.BoxGeometry(3.6, 1.35, 0.14), beaconMat, lx - 0.85, ly + 8.9, lz + 1.65, { cast: false });
  beacon.rotation.y = -0.45;

  // 灯塔平台外圈 16 颗暖金跨年小灯珠
  const crownMat = new THREE.MeshStandardMaterial({
    color: '#ffe082',
    emissive: new THREE.Color('#ffbe3d'),
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  const bulbGeo = new THREE.SphereGeometry(0.11, 8, 6);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    put(group, bulbGeo, crownMat, lx + Math.cos(a) * 1.56, ly + 10.18, lz + Math.sin(a) * 1.56, { cast: false });
  }

  // 2. 5 块「2026 年度实验路牌」
  const lampMat = new THREE.MeshStandardMaterial({
    color: '#ffe699',
    emissive: new THREE.Color('#ffb833'),
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const postMat = mats.get('#5e4028');
  const plaqueRoots: { spec: MilestoneSpec; root: THREE.Group; worldPos: THREE.Vector3 }[] = [];
  const boardMats: THREE.MeshStandardMaterial[] = [];

  for (const spec of MILESTONES) {
    const g = new THREE.Group();
    const gy = groundY(spec.x, spec.z);
    g.position.set(spec.x, gy, spec.z);
    g.rotation.y = spec.rot;
    // 双木柱底座
    put(g, new THREE.CylinderGeometry(0.05, 0.06, 1.55, 6), postMat, -0.58, 0.78, -0.05);
    put(g, new THREE.CylinderGeometry(0.05, 0.06, 1.55, 6), postMat, 0.58, 0.78, -0.05);
    // 顶部暖金小灯珠
    put(g, new THREE.SphereGeometry(0.11, 8, 6), lampMat, 0, 1.9, 0, { cast: false });
    // 顶部编号牌 + 主标题牌（带柔和夜间背光，天黑也能一眼读清）
    const headTex = signTexture(spec.no, { w: 256, h: 64, font: 36, bg: '#1e423b', fg: '#ffd466', border: '#ffd466' });
    const headMat = new THREE.MeshStandardMaterial({ map: headTex, emissive: '#ffdf8c', emissiveMap: headTex, emissiveIntensity: 0.15, roughness: 0.65 });
    put(g, new THREE.BoxGeometry(1.54, 0.34, 0.1), headMat, 0, 1.64, 0, { cast: false });
    const bodyTex = signTexture(spec.title, { w: 320, h: 108, font: 48, bg: '#fffaf0', fg: '#23413b', border: '#d8b66c' });
    const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, emissive: '#fff1cc', emissiveMap: bodyTex, emissiveIntensity: 0.15, roughness: 0.65 });
    put(g, new THREE.BoxGeometry(1.66, 0.54, 0.1), bodyMat, 0, 1.18, 0, { cast: false });
    boardMats.push(headMat, bodyMat);
    // 底部金色底座条
    put(g, new THREE.BoxGeometry(1.74, 0.08, 0.14), mats.get('#d8a84a'), 0, 0.88, 0, { cast: false });
    g.userData.milestoneId = spec.id;
    group.add(g);
    plaqueRoots.push({ spec, root: g, worldPos: new THREE.Vector3(spec.x, gy + 1.4, spec.z) });
  }

  // 悬停气泡（样式复用岛上名牌）
  const tag = document.createElement('div');
  tag.className = 'isl-bubble isl-tag';
  tag.hidden = true;
  const tagHead = document.createElement('b'), tagText = document.createTextNode('');
  tag.append(tagHead, tagText);
  host.appendChild(tag);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3();
  let hovered: (typeof plaqueRoots)[number] | null = null;
  let lastHoverAt = 0;

  function pick(camera: THREE.PerspectiveCamera, x: number, y: number, rect: DOMRect, blockedAt = Infinity) {
    ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (const p of plaqueRoots) {
      const hit = ray.intersectObject(p.root, true)[0];
      if (hit && hit.distance < blockedAt + 0.6) return p;
    }
    // 远景屏幕兜底命中（22px 内）
    let best: (typeof plaqueRoots)[number] | null = null, bestD = 22;
    for (const p of plaqueRoots) {
      if (camera.position.distanceTo(p.worldPos) > blockedAt + 1.2) continue;
      v.copy(p.worldPos).project(camera);
      if (v.z > 1) continue;
      const d = Math.hypot((v.x * 0.5 + 0.5) * rect.width - (x - rect.left), (-v.y * 0.5 + 0.5) * rect.height - (y - rect.top));
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function setHover(next: (typeof plaqueRoots)[number] | null) {
    if (hovered && hovered !== next) hovered.root.scale.setScalar(1);
    hovered = next;
    if (next) next.root.scale.setScalar(1.08);
    tag.hidden = !next;
    if (next) {
      tagHead.textContent = `${next.spec.no} · ${next.spec.title}`;
      tagText.data = next.spec.sub;
    }
  }

  return {
    group,
    pick,
    hover(camera: THREE.PerspectiveCamera, x: number, y: number, rect: DOMRect, now: number) {
      if (now - lastHoverAt < 50) return !!hovered;
      lastHoverAt = now;
      const h = pick(camera, x, y, rect);
      setHover(h);
      return !!h;
    },
    clearHover() { setHover(null); },
    update(t: number, night: number, camera: THREE.Camera, w: number, h: number) {
      const glow = 0.25 + Math.max(0, night - 0.1) * 2.25;
      beaconMat.emissiveIntensity = glow * (0.94 + 0.06 * Math.sin(t * 2.4));
      crownMat.emissiveIntensity = 0.3 + Math.max(0, night - 0.1) * 2.8 * (0.85 + 0.15 * Math.sin(t * 4.2));
      lampMat.emissiveIntensity = 0.25 + Math.max(0, night - 0.1) * 2.4;
      const boardGlow = 0.08 + Math.max(0, night - 0.1) * 0.48;
      for (const bm of boardMats) bm.emissiveIntensity = boardGlow;

      if (!hovered || tag.hidden) return;
      v.copy(hovered.worldPos).setY(hovered.worldPos.y + 0.75).project(camera);
      tag.style.transform = `translate3d(${Math.round((v.x * 0.5 + 0.5) * w)}px, ${Math.round((-v.y * 0.5 + 0.5) * h)}px, 0) translate(-50%, -100%)`;
    },
  };
}

export type NewYearDecor = ReturnType<typeof buildNewYearDecor>;
