/**
 * 圣诞树变年终礼物：树上的彩球一个挂一篇今年的文章（按发布时间均匀挑，从树底到树顶由早到晚），
 * 鼠标悬停显示标题、点一下打开；树下的礼物盒一个是一个项目（几门课、手册、日报、专题）。
 * 点树身或礼物盒弹「年终礼物」卡片；树前立一块小牌子。数据来自首页 #isl-data 的 year（index.astro 里从文章列表算出来）。
 */
import { SITE } from '@/site.config';
import * as THREE from 'three';
import type { Card, CardItem, IslandYear } from '@/island/content';
import { put, type Materials } from '@/island/geo';
import { sign } from '@/island/signs';
import { groundY } from '@/island/terrain';
import { FEATURED } from '@/island/videos';

const YT = {
  /** 屏幕上离彩球中心多少像素以内算指到了（远处彩球只有几个像素大）。 */
  hoverPx: 14,
  /** 指到的彩球放大多少倍。 */
  grow: 1.8,
  /** 悬停判断隔多少毫秒做一次。 */
  every: 50,
  /** 树前的小牌子：位置（世界坐标，树的西南侧、朝港口镜头）、朝向。 */
  sign: { x: 6.5, z: 22.6, rot: 0.3 },
} as const;

type Project = { name: string; sub: string; url: string; external?: boolean };

/** 礼物盒对应的项目：几门课在前（大盒子先给它们），再是手册、日报、专题。 */
function projects(y: IslandYear): Project[] {
  return [
    ...FEATURED.map((f) => ({ name: f.short, sub: f.status, url: f.url ?? '/videos/', external: !!f.url?.startsWith('http') })),
    ...(SITE.handbook ? [{ name: 'Claude Code 实战手册', sub: '免费 · 站内连载', url: '/handbook/' }] : []),
    { name: `AI 日报 · ${y.year} 年 ${y.issues} 期`, sub: '每天一期', url: '/daily/' },
    { name: '专题', sub: '按话题看文章', url: '/topics/' },
  ];
}

export type TreeHit = { kind: 'post'; post: IslandYear['ornaments'][number]; index: number } | { kind: 'gift'; project: Project } | { kind: 'tree' };

export function createYearTree(mats: Materials, tree: { group: THREE.Group; ornaments: THREE.Mesh[]; gifts: THREE.Group[] }, year: IslandYear, host: HTMLElement) {
  const list = projects(year);
  const posts = year.ornaments;
  tree.ornaments.forEach((m, i) => { if (posts[i]) m.userData.post = i; });
  tree.gifts.forEach((g, i) => { if (list[i]) g.userData.project = i; });

  // 树前的小牌子：上面一块大字，下面一块小字
  const board = new THREE.Group(), gy = groundY(YT.sign.x, YT.sign.z);
  board.position.set(YT.sign.x, gy, YT.sign.z);
  board.rotation.y = YT.sign.rot;
  put(board, new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6), mats.get('#6b4a30'), 0, 0.65, -0.06);
  sign(board, `${year.year} 年终礼物`, 1.5, 0.42, 0, 1.38, 0, { bg: '#2f7a52', fg: '#fffaf0', border: '#f3c454' });
  sign(board, `今年 ${year.count} 篇 · 树上挂了 ${posts.length} 篇`, 1.5, 0.26, 0, 1.0, 0, { bg: '#fffaf0', fg: '#2f4a3e' });
  tree.group.parent?.add(board);

  // 悬停名牌（样子同岛上人头顶的名牌）
  const tag = document.createElement('div');
  tag.className = 'isl-bubble isl-tag';
  tag.hidden = true;
  const tagHead = document.createElement('b'), tagText = document.createTextNode('');
  tag.append(tagHead, tagText);
  host.appendChild(tag);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3(), n = new THREE.Vector3(), toCam = new THREE.Vector3();
  const sphere = new THREE.Box3().setFromObject(tree.group).getBoundingSphere(new THREE.Sphere());
  const axis = tree.group.getWorldPosition(new THREE.Vector3());
  let hovered: THREE.Object3D | null = null, lastAt = 0;

  /** 屏幕坐标 → 树上点到了什么。blockedAt：镜头到前面别的东西的距离（点击时传，悬停不算遮挡）。 */
  function pick(camera: THREE.PerspectiveCamera, x: number, y: number, rect: DOMRect, blockedAt = Infinity): (TreeHit & { obj: THREE.Object3D }) | null {
    ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectsSphere(sphere)) return null;
    const hit = ray.intersectObject(tree.group, true)[0];
    if (hit && hit.distance < blockedAt + 0.5) {
      let o: THREE.Object3D | null = hit.object;
      while (o && o !== tree.group) {
        if (o.userData.post !== undefined) return { kind: 'post', post: posts[o.userData.post], index: o.userData.post, obj: o };
        if (o.userData.project !== undefined) return { kind: 'gift', project: list[o.userData.project], obj: o };
        o = o.parent;
      }
    }
    // 没正好点在彩球上：找屏幕上离得最近、朝着镜头这一面的彩球
    let best: THREE.Mesh | null = null, bestD: number = YT.hoverPx;
    for (const m of tree.ornaments) {
      if (m.userData.post === undefined) continue;
      m.getWorldPosition(v);
      n.set(v.x - axis.x, 0, v.z - axis.z);
      if (n.dot(toCam.subVectors(camera.position, v)) <= 0 || camera.position.distanceTo(v) > blockedAt + 0.5) continue;
      v.project(camera);
      const d = Math.hypot((v.x * 0.5 + 0.5) * rect.width - (x - rect.left), (-v.y * 0.5 + 0.5) * rect.height - (y - rect.top));
      if (d < bestD) { bestD = d; best = m; }
    }
    if (best) return { kind: 'post', post: posts[best.userData.post], index: best.userData.post, obj: best };
    return hit && hit.distance < blockedAt + 0.5 ? { kind: 'tree', obj: hit.object } : null;
  }

  function setHover(obj: THREE.Object3D | null, head = '', text = '') {
    if (hovered && hovered !== obj) hovered.scale.setScalar(1);
    hovered = obj;
    if (obj && obj.userData.post !== undefined) obj.scale.setScalar(YT.grow);
    tag.hidden = !obj;
    tagHead.textContent = head;
    tagText.data = text;
  }

  return {
    pick,
    /** 鼠标移动（只在有鼠标的设备上调）：指到彩球或礼物盒就显示名牌；返回要不要把光标变成手形。 */
    hover(camera: THREE.PerspectiveCamera, x: number, y: number, rect: DOMRect, now: number) {
      if (now - lastAt < YT.every) return !!hovered;
      lastAt = now;
      const h = pick(camera, x, y, rect);
      if (!h || h.kind === 'tree') { setHover(null); return !!h; }
      if (h.kind === 'post') setHover(h.obj, `${h.post.date} · 第 ${h.index + 1} 颗`, h.post.title);
      else setHover(h.obj, '树下的礼物', h.project.name);
      return true;
    },
    clearHover() { setHover(null); },
    /** 每帧把名牌摆到指着的东西头顶。 */
    update(camera: THREE.Camera, w: number, h: number) {
      if (!hovered || tag.hidden) return;
      hovered.getWorldPosition(v);
      v.y += 0.35;
      v.project(camera);
      tag.style.transform = `translate3d(${Math.round((v.x * 0.5 + 0.5) * w)}px, ${Math.round((-v.y * 0.5 + 0.5) * h)}px, 0) translate(-50%, -100%)`;
    },
    /** 点树身、礼物盒弹的卡片：今年攒下了什么。 */
    card(): Card {
      const items: CardItem[] = list.map((p) => ({ label: p.name, sub: p.sub, url: p.url }));
      return {
        eyebrow: `圣诞树 · ${year.year} 年终礼物`,
        title: `${year.year} 年，小岛攒下了这些`,
        lede: `今年写了 ${year.count} 篇文章、出了 ${year.issues} 期日报。树上的 ${posts.length} 个彩球是从这 ${year.count} 篇里按发布时间均匀挑的，从树底到树顶由早到晚；把鼠标停在彩球上看标题，点一下打开。树下的礼物盒是今年做的项目：`,
        items,
        cta: { label: `看全部 ${year.count} 篇`, url: '/archive/' },
      };
    },
    /** 手机上点彩球（没有悬停）：先弹一张小卡片，再点进文章。 */
    postCard(i: number): Card {
      const p = posts[i];
      return {
        eyebrow: `圣诞树上的第 ${i + 1} 颗彩球 · ${year.year}`,
        title: p.title,
        lede: `${p.date} 发布。树上 ${posts.length} 颗彩球，一颗挂一篇今年的文章。`,
        items: [{ label: '打开这篇文章', url: p.url }],
      };
    },
  };
}
export type YearTree = ReturnType<typeof createYearTree>;
