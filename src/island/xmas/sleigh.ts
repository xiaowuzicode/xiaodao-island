/**
 * 圣诞老人的雪橇：五头驯鹿（领头那头鼻子是亮的）拉着雪橇绕岛飞，天擦黑出来、天亮回去。
 * 每晚 21:00 降落在码头东边的沙滩（见 landing.ts）：先在三户人家的烟囱上停一下丢礼物，滑行落地，停一阵再起飞回到航线上。
 * 每头鹿的身子烘成一个网格，四条腿各一个（要摆动）；雪橇和圣诞老人烘成一个。后面拖一道星屑。
 */
import * as THREE from 'three';
import { bakeVertexColors, put, roundedBox, seeded, type Materials } from '@/island/geo';
import type { Twinkle } from '@/island/xmas/glow';
import { LANDING, createLanding } from '@/island/xmas/landing';
import { dot } from '@/island/xmas/snowfall';

/**
 * 航线：绕 (cx, cz) 一圈的半径、基准高度、起伏、一圈多少秒；night 高过 show 才出来。
 * 圈心挪到岛中偏北、飞高一些：原先 r 44 那一圈从港口视角的镜头前几十米擦过，整队挡住半个画面。
 */
export const ROUTE = { cx: 3, cz: 0, r: 34, y: 30, wave: 4, lap: 52, show: 0.3 } as const;
/** 整队放大多少（真按鹿的大小在整岛视角里认不出来）；落地时缩回 LANDING.scale。 */
const SCALE = 1.6;
const C = { red: '#c8332b', redDark: '#a82a24', gold: '#f3c454', fur: '#9a6b45', furLight: '#c79a70', antler: '#e9d8b4', hoof: '#3a2c22', white: '#fbf7f0', skin: '#f2c9a5', sack: '#8a6845', coal: '#2b2b30', green: '#2f7a52' } as const;
/** 鹿在队里的位置 [x, z]：两排并排，最前面一头领路。 */
const TEAM: [number, number][] = [[-0.6, 2.7], [0.6, 2.7], [-0.6, 4.6], [0.6, 4.6], [0, 6.5]];

interface Deer { root: THREE.Group; legs: THREE.Group[]; phase: number }

/**
 * 整队用的材质：岛民那种顶点色材质，再让它自己带三成亮度。雪橇只在夜里飞，只靠月光的话是一团黑影。
 */
function selfLit(mats: Materials) {
  const m = mats.vertexColored.clone();
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * 0.34;');
  };
  m.customProgramCacheKey = () => 'xmas-sleigh';
  m.fog = false;
  return m;
}

function reindeer(mats: Materials, glow: Twinkle, lead: boolean, skin: THREE.Material): Deer {
  const g = new THREE.Group(), fur = mats.get(C.fur), light = mats.get(C.furLight), ant = mats.get(C.antler);
  const body = put(g, new THREE.CapsuleGeometry(0.3, 0.72, 6, 12), fur, 0, 1.02, 0);
  body.rotation.x = Math.PI / 2;
  put(g, new THREE.SphereGeometry(0.24, 10, 8), light, 0, 0.92, 0.3).scale.set(1, 0.8, 1.1);
  const neck = put(g, new THREE.CylinderGeometry(0.13, 0.17, 0.6, 10), fur, 0, 1.4, 0.52);
  neck.rotation.x = 0.55;
  put(g, new THREE.SphereGeometry(0.21, 12, 10), fur, 0, 1.7, 0.74).scale.set(0.95, 0.95, 1.2);
  put(g, new THREE.SphereGeometry(0.13, 10, 8), light, 0, 1.63, 0.97);
  for (const s of [-1, 1]) {
    put(g, new THREE.ConeGeometry(0.06, 0.18, 6), fur, s * 0.2, 1.84, 0.66).rotation.z = s * -1.0;
    put(g, new THREE.SphereGeometry(0.028, 6, 5), mats.get(C.coal), s * 0.13, 1.76, 0.9);
    // 鹿角：一根主枝、两根小杈
    const main = put(g, new THREE.CylinderGeometry(0.03, 0.04, 0.46, 6), ant, s * 0.16, 2.06, 0.66);
    main.rotation.z = s * -0.45;
    put(g, new THREE.CylinderGeometry(0.024, 0.03, 0.22, 6), ant, s * 0.3, 2.16, 0.74).rotation.set(0.7, 0, s * -0.9);
    put(g, new THREE.CylinderGeometry(0.024, 0.03, 0.2, 6), ant, s * 0.2, 2.2, 0.58).rotation.set(-0.6, 0, s * -0.2);
  }
  put(g, new THREE.SphereGeometry(0.1, 8, 6), mats.get(C.white), 0, 1.12, -0.66);
  // 红项圈和小铃铛
  const collar = put(g, new THREE.TorusGeometry(0.17, 0.035, 6, 14), mats.get(C.red), 0, 1.3, 0.44);
  collar.rotation.x = Math.PI / 2 + 0.55;
  put(g, new THREE.SphereGeometry(0.05, 8, 6), mats.get(C.gold), 0, 1.16, 0.56);
  const legs: THREE.Group[] = [];
  for (const [x, z] of [[-0.17, 0.34], [0.17, 0.34], [-0.17, -0.34], [0.17, -0.34]]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.88, z);
    put(leg, new THREE.CylinderGeometry(0.06, 0.045, 0.72, 6), fur, 0, -0.36, 0);
    put(leg, new THREE.CylinderGeometry(0.055, 0.06, 0.12, 6), mats.get(C.hoof), 0, -0.76, 0);
    bakeVertexColors(leg, skin);
    g.add(leg);
    legs.push(leg);
  }
  bakeVertexColors(g, skin);
  // 鼻子不烘：领头那头是会亮的红鼻子
  const nose = new THREE.Mesh(new THREE.SphereGeometry(lead ? 0.085 : 0.05, 10, 8), lead ? glow.get('#ff3b2b', 0) : mats.get(C.coal));
  nose.position.set(0, 1.66, 1.09);
  g.add(nose);
  return { root: g, legs, phase: 0 };
}

function sleigh(mats: Materials, glow: Twinkle, skin: THREE.Material) {
  const g = new THREE.Group(), red = mats.get(C.red), gold = mats.get(C.gold), white = mats.get(C.white);
  put(g, roundedBox(1.25, 0.55, 2.1, 0.2), red, 0, 0.5, 0);
  put(g, roundedBox(1.25, 1.0, 0.36, 0.14), red, 0, 0.75, -0.92);
  put(g, roundedBox(1.25, 0.6, 0.28, 0.12), red, 0, 0.85, 0.95);
  put(g, roundedBox(1.33, 0.1, 0.44, 0.04), gold, 0, 1.72, -0.92);
  put(g, roundedBox(1.33, 0.1, 0.36, 0.04), gold, 0, 1.42, 0.95);
  for (const s of [-1, 1]) {
    put(g, roundedBox(0.06, 0.12, 2.2, 0.03), gold, s * 0.66, 0.98, 0);
    // 滑橇：一根长条，前头翘起来
    put(g, new THREE.BoxGeometry(0.09, 0.09, 2.7), gold, s * 0.55, 0.12, 0.05);
    const curl = put(g, new THREE.TorusGeometry(0.34, 0.045, 6, 10, Math.PI * 0.6), gold, s * 0.55, 0.46, 1.4);
    curl.rotation.set(0, Math.PI / 2, 0);
    curl.rotation.z = -Math.PI / 2;
    for (const z of [-0.7, 0.6]) put(g, new THREE.CylinderGeometry(0.035, 0.035, 0.4, 5), gold, s * 0.55, 0.32, z);
  }
  // 后座一大袋礼物
  put(g, new THREE.SphereGeometry(0.58, 14, 10), mats.get(C.sack), 0, 1.5, -0.42).scale.set(1, 1.12, 0.95);
  put(g, roundedBox(0.34, 0.3, 0.34, 0.04), mats.get(C.green), -0.22, 2.02, -0.4).rotation.set(0.2, 0.5, 0.2);
  put(g, roundedBox(0.3, 0.26, 0.3, 0.04), mats.get(C.gold), 0.24, 1.98, -0.3).rotation.set(-0.2, 0.2, -0.3);
  // 圣诞老人：红袍、黑腰带、白胡子、红帽子
  const s0 = new THREE.Vector3(0, 1.0, 0.36);
  put(g, new THREE.SphereGeometry(0.42, 14, 10), red, s0.x, s0.y + 0.36, s0.z).scale.set(1, 1.12, 1);
  put(g, new THREE.TorusGeometry(0.41, 0.05, 6, 16), mats.get(C.coal), s0.x, s0.y + 0.3, s0.z).rotation.x = Math.PI / 2;
  put(g, new THREE.BoxGeometry(0.14, 0.13, 0.05), gold, s0.x, s0.y + 0.3, s0.z + 0.43);
  put(g, new THREE.TorusGeometry(0.3, 0.07, 6, 14), white, s0.x, s0.y + 0.74, s0.z).rotation.x = Math.PI / 2;
  put(g, new THREE.SphereGeometry(0.24, 14, 10), mats.get(C.skin), s0.x, s0.y + 0.98, s0.z);
  put(g, new THREE.SphereGeometry(0.22, 12, 10), white, s0.x, s0.y + 0.86, s0.z + 0.12).scale.set(1.05, 1.1, 0.8);
  put(g, new THREE.SphereGeometry(0.045, 8, 6), mats.get('#e58a78'), s0.x, s0.y + 0.99, s0.z + 0.24);
  for (const e of [-0.09, 0.09]) put(g, new THREE.SphereGeometry(0.028, 6, 5), mats.get(C.coal), s0.x + e, s0.y + 1.05, s0.z + 0.21);
  put(g, new THREE.TorusGeometry(0.22, 0.06, 6, 14), white, s0.x, s0.y + 1.14, s0.z).rotation.x = Math.PI / 2;
  const hat = put(g, new THREE.ConeGeometry(0.22, 0.5, 12), red, s0.x, s0.y + 1.4, s0.z - 0.06);
  hat.rotation.x = -0.45;
  put(g, new THREE.SphereGeometry(0.08, 8, 6), white, s0.x, s0.y + 1.6, s0.z - 0.2);
  for (const s of [-1, 1]) {
    const arm = put(g, new THREE.CylinderGeometry(0.09, 0.1, 0.52, 8), red, s0.x + s * 0.4, s0.y + 0.52, s0.z + 0.26);
    arm.rotation.set(1.1, 0, s * -0.25);
    put(g, new THREE.SphereGeometry(0.1, 8, 6), mats.get(C.green), s0.x + s * 0.44, s0.y + 0.42, s0.z + 0.52);
  }
  bakeVertexColors(g, skin);
  // 车头一盏小灯
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glow.get('#ffd98a', 1));
  lamp.position.set(0, 1.62, 1.0);
  g.add(lamp);
  return g;
}

/** 航线上某个角度的位置。 */
function at(a: number, out: THREE.Vector3) {
  return out.set(ROUTE.cx + Math.cos(a) * ROUTE.r, ROUTE.y + Math.sin(a * 2 + 1) * ROUTE.wave, ROUTE.cz + Math.sin(a) * ROUTE.r);
}

/** chimneys：建岛时记下的烟囱口（降落前挑三户丢礼物）。 */
export function createSleigh(mats: Materials, glow: Twinkle, mobile: boolean, chimneys: THREE.Vector3[] = []) {
  const group = new THREE.Group(), team = new THREE.Group();
  group.userData.dynamic = true;
  team.scale.setScalar(SCALE);
  group.add(team);
  const skin = selfLit(mats);
  team.add(sleigh(mats, glow, skin));
  const deer = TEAM.map(([x, z], i) => {
    const d = reindeer(mats, glow, i === TEAM.length - 1, skin);
    d.root.position.set(x, 0, z);
    d.phase = i * 1.3;
    team.add(d.root);
    return d;
  });
  // 缰绳：从车头连到每头鹿的项圈
  const reins: number[] = [];
  for (const [x, z] of TEAM) reins.push(x * 0.4, 1.35, 1.05, x, 1.3, z + 0.4);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(reins, 3));
  team.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: '#5a4030' })));
  team.traverse((o) => (o.castShadow = false));

  // 星屑：雪橇后面拖一道，越往后越暗、越往下飘
  const n = mobile ? 70 : 160, rnd = seeded(24);
  const jitter = Float32Array.from({ length: n * 3 }, () => rnd() - 0.5);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dust.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const trail = new THREE.Points(dust, new THREE.PointsMaterial({ size: 0.9, sizeAttenuation: true, map: dot(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  trail.frustumCulled = false;
  trail.userData.dynamic = true;
  group.add(trail);

  const p = new THREE.Vector3(), ahead = new THREE.Vector3(), q = new THREE.Vector3(), gold = new THREE.Color('#ffd98a');
  const orbitP = new THREE.Vector3(), orbitAhead = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  /** 星屑沿雪橇最近走过的路拖在后面（降落时不在圆圈上，不能再按航线角度往回推）。 */
  const TRAIL_N = 48, hist = Array.from({ length: TRAIL_N }, () => new THREE.Vector3()), DT_HIST = 0.05;
  let histAt = -Infinity, histFill = 0;
  let offset = 0, hidden = false;
  const w = (Math.PI * 2) / ROUTE.lap;
  const landing = createLanding(mats, chimneys);
  group.add(landing.group);
  /** 点没点中雪橇：先按网格射线，再按屏幕上离雪橇中段多少像素（远处小，放宽一点）。 */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mid = new THREE.Vector3();
  const state = { flying: true, near: false, parked: false };
  return {
    group,
    /** 雪橇现在的位置（世界坐标）。 */
    position: p,
    /** 现在：在飞（铃铛摇得急）、是否在降落那一段（离岛近、铃声大）、是否停在地上。 */
    state,
    /** 拍片用：把雪橇挪到航线上的某个角度（弧度）；之后从那里接着飞。 */
    setAngle(a: number, t: number) { offset = a - t * w; },
    /** 拍片用：先把雪橇藏起来，留到该它出场的镜头。 */
    setHidden(v: boolean) { hidden = v; },
    hit(camera: THREE.Camera, x: number, y: number, rect: DOMRect) {
      if (!group.visible) return false;
      ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(team, true).some((h) => h.object.type === 'Mesh')) return true;
      mid.set(0, 1, 3).applyMatrix4(team.matrixWorld).project(camera);
      if (mid.z > 1) return false;
      return Math.hypot((mid.x * 0.5 + 0.5) * rect.width - (x - rect.left), (-mid.y * 0.5 + 0.5) * rect.height - (y - rect.top)) < LANDING.pickPx;
    },
    update(t: number, night: number, hour: number) {
      const a = offset + t * w;
      at(a, orbitP);
      at(a + 0.02, orbitAhead);
      const f = landing.update(hour, t, orbitP, orbitAhead);
      const on = (night > ROUTE.show || f.active) && !hidden;
      group.visible = on;
      if (!on) { histFill = 0; return; }
      p.copy(f.pos);
      ahead.copy(f.ahead);
      team.position.copy(p);
      team.scale.setScalar(THREE.MathUtils.lerp(SCALE, LANDING.scale, f.shrink));
      // 停在地上时朝向保持水平（终点那一小段切线有一点点俯仰）
      if (f.grounded > 0.5) ahead.y = p.y;
      team.up.copy(up);
      team.lookAt(ahead);
      team.rotateZ(-0.18 * (1 - f.shrink)); // 绕圈时往圈里歪一点，降落那一段摆正
      const fly = 1 - f.grounded;
      for (const d of deer) {
        d.root.position.y = Math.sin(t * 5.2 + d.phase) * 0.14 * fly;
        d.root.rotation.x = Math.sin(t * 5.2 + d.phase + 0.8) * 0.08 * fly + Math.sin(t * 1.3 + d.phase) * 0.05 * f.grounded;
        d.legs.forEach((leg, k) => { leg.rotation.x = Math.sin(t * 10.4 + d.phase + (k < 2 ? 0 : Math.PI)) * 0.75 * fly; });
      }
      state.flying = f.grounded < 0.5; state.near = f.active; state.parked = f.grounded > 0.5;
      // 记录走过的路：每 DT_HIST 秒一个点
      if (t - histAt > DT_HIST || histFill === 0) {
        hist.unshift(hist.pop()!.copy(p));
        histAt = t;
        histFill = Math.min(TRAIL_N, histFill + 1);
      }
      for (let i = 0; i < n; i++) {
        const age = i / n, k = Math.min(histFill - 1, Math.floor(age * (TRAIL_N - 1)));
        q.copy(hist[Math.max(0, k)]);
        const spread = (0.4 + age * 2.6) * fly;
        pos[i * 3] = q.x + jitter[i * 3] * spread;
        pos[i * 3 + 1] = q.y + 1.2 + jitter[i * 3 + 1] * spread - age * 2.5 * fly;
        pos[i * 3 + 2] = q.z + jitter[i * 3 + 2] * spread;
        const b = (1 - age) ** 1.6 * (0.55 + 0.45 * Math.sin(t * 7 + i * 2.4)) * fly;
        col[i * 3] = gold.r * b; col[i * 3 + 1] = gold.g * b; col[i * 3 + 2] = gold.b * b;
      }
      dust.attributes.position.needsUpdate = true;
      dust.attributes.color.needsUpdate = true;
    },
  };
}
