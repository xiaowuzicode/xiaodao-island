/**
 * 海面浮冰：主岛周围离岸几米的水面上漂着一些不规则的白色冰块，跟着浪轻轻起伏。
 * 码头、港湾那一面（南边）不放，免得挡船、挡钓鱼；位置由固定种子算出，每次一样。
 */
import * as THREE from 'three';
import { seeded } from '@/island/geo';
import { floatOn } from '@/island/sea-surface';
import { SATELLITES, groundY } from '@/island/terrain';

export const ICE = {
  /** 一共几块（手机端少一些）；离岸多远；冰块半径、厚度（米）。 */
  count: 26, mobileCount: 14, offshore: [2.5, 9], radius: [0.7, 2.0], thick: 0.28,
  /** 南边港湾和码头一带不放：x 在这个范围内且 z 大于 zFrom。 */
  harbor: { x: [-16, 16], zFrom: 12 },
  color: '#eef6f8',
} as const;

/** 沿一个方向从岛心往外走，找到海岸线（地面高度变成负数的地方）。 */
function shoreAlong(a: number) {
  for (let r = 10; r < 60; r += 0.5) if (groundY(Math.cos(a) * r, Math.sin(a) * r) < 0) return r;
  return 60;
}

export function createIce(mobile: boolean) {
  const rnd = seeded(1225), n = mobile ? ICE.mobileCount : ICE.count;
  const spots: { x: number; z: number; rot: number; s: number }[] = [];
  for (let i = 0; i < 400 && spots.length < n; i++) {
    const a = rnd() * Math.PI * 2, r = shoreAlong(a) + ICE.offshore[0] + rnd() * (ICE.offshore[1] - ICE.offshore[0]);
    const x = Math.cos(a) * r, z = Math.sin(a) * r, s = ICE.radius[0] + rnd() * (ICE.radius[1] - ICE.radius[0]);
    if (x > ICE.harbor.x[0] && x < ICE.harbor.x[1] && z > ICE.harbor.zFrom) continue;
    if (Object.values(SATELLITES).some((isle) => Math.hypot(x - isle.cx, z - isle.cz) < isle.s * 45 + 5)) continue; // s 是相对主岛的缩放，主岛半径约 40 米
    if (spots.some((p) => Math.hypot(p.x - x, p.z - z) < p.s + s + 0.8)) continue;
    spots.push({ x, z, rot: rnd() * 6, s });
  }
  // 冰块：七边形的扁柱子，顶面稍微收一点，压扁成不规则的样子
  const geo = new THREE.CylinderGeometry(0.86, 1, ICE.thick, 7);
  const mat = new THREE.MeshStandardMaterial({ color: ICE.color, roughness: 0.35, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D(), stretch = spots.map(() => 0.65 + rnd() * 0.35);
  return {
    mesh,
    update(t: number) {
      spots.forEach((p, i) => {
        floatOn(dummy, p.x, p.z, p.rot, t, ICE.thick * 0.3, 2);
        dummy.scale.set(p.s, 1, p.s * stretch[i]);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
