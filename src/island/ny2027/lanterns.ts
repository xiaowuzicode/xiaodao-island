/**
 * 2027 心愿孔明灯：访客输入一句 2027 愿望（或点一键放飞），码头上空缓缓升起一盏发着暖光的 3D 孔明灯，
 * 头顶带着愿望浮标漂向星海。最多同时在空中保留 8 盏，零后端、纯本地即时浪漫反馈。
 */
import * as THREE from 'three';

const DEFAULT_WISHES = [
  '2027 零 P0 事故',
  '新想法都能跑起来',
  '继续在岛上造好玩的',
  '代码一遍过，烟花年年看',
  '少熬夜，多做真东西',
  '2027 和小岛一起进化',
] as const;

const LANTERN = {
  maxActive: 8,
  riseSpeed: 1.55,
  maxY: 46,
  swayAmp: 0.75,
} as const;

interface ActiveLantern {
  root: THREE.Group;
  tag: HTMLDivElement;
  baseX: number;
  baseZ: number;
  phase: number;
  age: number;
  maxAge: number;
}

export function createLanterns(host: HTMLElement) {
  const group = new THREE.Group();
  const active: ActiveLantern[] = [];
  let wishIdx = 0;

  // 共用几何体与自发光纸罩材质（低 draw call，在 bloom 下柔和发亮）
  const shellGeo = new THREE.CylinderGeometry(0.46, 0.28, 0.92, 8, 1, true);
  const capGeo = new THREE.CircleGeometry(0.46, 8);
  capGeo.rotateX(-Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(0.28, 0.025, 6, 12);
  rimGeo.rotateX(Math.PI / 2);
  const flameGeo = new THREE.SphereGeometry(0.11, 8, 6);

  const shellMat = new THREE.MeshStandardMaterial({
    color: '#ffcf86',
    emissive: '#ff8a2e',
    emissiveIntensity: 1.85,
    roughness: 0.7,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.9 });
  const flameMat = new THREE.MeshStandardMaterial({ color: '#fff9e0', emissive: '#ffe082', emissiveIntensity: 3.4, roughness: 0.2 });

  function buildMesh() {
    const root = new THREE.Group();
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.position.y = 0.46;
    const cap = new THREE.Mesh(capGeo, shellMat);
    cap.position.y = 0.92;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = 0.14;
    root.add(shell, cap, rim, flame);
    root.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    return root;
  }

  function removeAt(idx: number) {
    const item = active.splice(idx, 1)[0];
    group.remove(item.root);
    item.tag.remove();
  }

  function release(rawText?: string) {
    const clean = (rawText ?? '').trim().slice(0, 18);
    const text = clean || DEFAULT_WISHES[wishIdx++ % DEFAULT_WISHES.length];
    if (active.length >= LANTERN.maxActive) removeAt(0);

    const root = buildMesh();
    // 从码头广场和海滨栈桥上方缓缓升起
    const baseX = 2 + (Math.random() - 0.35) * 14;
    const baseZ = 16 + (Math.random() - 0.5) * 8;
    root.position.set(baseX, 3.4, baseZ);
    root.scale.setScalar(0.15);
    group.add(root);

    const tag = document.createElement('div');
    tag.className = 'isl-lantern-tag';
    tag.textContent = text;
    host.appendChild(tag);

    active.push({
      root, tag, baseX, baseZ,
      phase: Math.random() * Math.PI * 2,
      age: 0,
      maxAge: 26 + Math.random() * 6,
    });
    return { text, x: baseX, z: baseZ };
  }

  const proj = new THREE.Vector3();

  return {
    group,
    release,
    get count() { return active.length; },

    update(t: number, dt: number, night: number, camera: THREE.Camera, w: number, h: number) {
      shellMat.emissiveIntensity = 0.75 + night * 1.65;
      flameMat.emissiveIntensity = 1.6 + night * 2.6;

      for (let i = active.length - 1; i >= 0; i--) {
        const it = active[i];
        it.age += dt;
        const y = 3.4 + it.age * LANTERN.riseSpeed;
        if (it.age >= it.maxAge || y >= LANTERN.maxY) {
          removeAt(i);
          continue;
        }
        // 前 0.5 秒舒展长大，末尾 3 秒缓缓隐去
        const grow = Math.min(1, it.age / 0.55);
        const fade = it.age > it.maxAge - 3 ? Math.max(0, (it.maxAge - it.age) / 3) : 1;
        const sc = (0.35 + 0.65 * grow) * (0.7 + 0.3 * fade);
        it.root.scale.setScalar(sc);

        const driftX = Math.sin(t * 0.55 + it.phase) * LANTERN.swayAmp + it.age * 0.14;
        const driftZ = Math.cos(t * 0.42 + it.phase) * LANTERN.swayAmp * 0.8 - it.age * 0.08;
        it.root.position.set(it.baseX + driftX, y, it.baseZ + driftZ);
        it.root.rotation.z = Math.sin(t * 0.9 + it.phase) * 0.08;
        it.root.rotation.y = t * 0.25 + it.phase;

        // 同步头顶愿望标签位置
        proj.copy(it.root.position).setY(y + 1.25).project(camera);
        if (proj.z > 1 || proj.x < -1.1 || proj.x > 1.1 || proj.y < -1.1 || proj.y > 1.1) {
          it.tag.hidden = true;
        } else {
          it.tag.hidden = false;
          it.tag.style.opacity = String(Math.round(Math.min(1, grow) * fade * 100) / 100);
          it.tag.style.transform = `translate3d(${Math.round((proj.x * 0.5 + 0.5) * w)}px, ${Math.round((-proj.y * 0.5 + 0.5) * h)}px, 0) translate(-50%, -100%)`;
        }
      }
    },
  };
}

export type Lanterns = ReturnType<typeof createLanterns>;
