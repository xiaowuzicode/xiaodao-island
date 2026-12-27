/**
 * 跨年代码烟花系统：
 * - 单 DrawCall GPU 粒子池（含升空尾迹、5 种礼花弹型、流光拖尾、末端闪烁、HDR 辉光配合 UnrealBloomPass）；
 * - 2 盏常驻场景的点光源（绝不切换 visible，避免 Three.js 着色器重编译卡顿），炸开瞬间照亮灯塔和雪顶；
 * - 海面实时彩色倒影圆盘，烟花一炸海面同步映出流光；
 * - 支持自动跨年表演、访客指哪打哪、齐射一波，以及夜空中绽放「2027」造型大礼花。
 */
import * as THREE from 'three';
import type { FireworkSound } from '@/island/ny2027/sound';

export type FireworkKind = 'random' | 'chrysanthemum' | 'doubleRing' | 'willow' | 'ring' | 'text2027';

interface Shell {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  targetY: number;
  age: number; maxAge: number;
  kind: Exclude<FireworkKind, 'random'>;
  color: THREE.Color;
  color2: THREE.Color;
  fromUser: boolean;
  trailTimer: number;
  facingAz: number;
}

interface Flash {
  light: THREE.PointLight;
  age: number;
  peak: number;
}

interface SeaGlow {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  baseScale: number;
}

const FW = {
  /** 桌面与手机粒子上限。 */
  maxDesktop: 3200,
  maxMobile: 1350,
  /** 粒子重力（米/秒²）。 */
  gravity: 6.8,
  /** 发射点所在海面/海岸基准高度。 */
  launchY: 2.2,
  /** 自动表演最短/最长间隔（秒）；零点附近加快。 */
  autoMin: 3.0,
  autoMax: 5.2,
  midnightMin: 1.15,
  midnightMax: 2.1,
  /** 海面倒影池容量。 */
  reflections: 8,
  /** 点光源峰值强度与衰减速度。 */
  flashPeak: 95,
  flashDecay: 3.8,
} as const;

/** 节日配色组：[主色, 副色]，高饱和度确保在 UnrealBloomPass 辉光下仍保真显色不发白。 */
const PALETTES: readonly [string, string][] = [
  ['#ffae19', '#ffe07d'], // 炽金琥珀
  ['#ff3b5c', '#ffb703'], // 珊瑚绯红 + 暖金
  ['#18e0cf', '#ffd166'], // 海玻璃青 + 金星
  ['#ff7b29', '#ff4d8d'], // 落日橘 + 樱桃粉
  ['#a86bff', '#2ce8d8'], // 极光紫 + 冰海青
  ['#ffc933', '#38d996'], // 暖金 + 翠青
];

/** 「2027」5×7 点阵字模，用来在夜空炸出清晰的 2027 金色礼花。 */
const DIGITS_2027: Record<string, string[]> = {
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
};

const VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aAlpha;
attribute float aTwinkle;
uniform float uPixelScale;
uniform float uTime;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vColor = aColor;
  float tw = aTwinkle > 0.0 ? (0.62 + 0.38 * sin(uTime * 24.0 + aTwinkle * 43.0)) : 1.0;
  vAlpha = aAlpha * tw;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uPixelScale / max(6.0, -mv.z), 1.4, 42.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform float uHdr;
varying vec3 vColor;
varying float vAlpha;
void main() {
  if (vAlpha <= 0.005) discard;
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p) * 2.0;
  if (r > 1.0) discard;
  float core = exp(-r * r * 7.5);
  float rim = max(0.0001, 1.0 - r);
  float halo = rim * rim * sqrt(rim) * 0.65;
  float spike = exp(-abs(p.x) * 16.0) * exp(-abs(p.y) * 4.2) + exp(-abs(p.y) * 16.0) * exp(-abs(p.x) * 4.2);
  float intensity = core + halo + spike * 0.22;
  vec3 col = mix(vColor, vec3(1.0, 0.96, 0.86), core * 0.34) * uHdr;
  gl_FragColor = vec4(max(vec3(0.0), col * intensity), clamp(vAlpha * min(1.0, intensity), 0.0, 1.0));
}
`;

/** 水面柔光倒影贴图（一次性画布生成）。 */
function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.42)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFireworks(mobile: boolean, sound: FireworkSound) {
  const group = new THREE.Group();
  const maxP = mobile ? FW.maxMobile : FW.maxDesktop;

  // 粒子结构数组（SoA，零分配更新）
  const pos = new Float32Array(maxP * 3);
  const vel = new Float32Array(maxP * 3);
  const col = new Float32Array(maxP * 3);
  const size = new Float32Array(maxP);
  const alpha = new Float32Array(maxP);
  const twinkle = new Float32Array(maxP);
  const age = new Float32Array(maxP);
  const life = new Float32Array(maxP);
  const drag = new Float32Array(maxP);
  const gravMul = new Float32Array(maxP);
  const trailCool = new Float32Array(maxP);
  const isSpark = new Uint8Array(maxP);
  let cursor = 0;

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3);
  const colAttr = new THREE.BufferAttribute(col, 3);
  const sizeAttr = new THREE.BufferAttribute(size, 1);
  const alphaAttr = new THREE.BufferAttribute(alpha, 1);
  const twAttr = new THREE.BufferAttribute(twinkle, 1);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  sizeAttr.setUsage(THREE.DynamicDrawUsage);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  twAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aColor', colAttr);
  geo.setAttribute('aSize', sizeAttr);
  geo.setAttribute('aAlpha', alphaAttr);
  geo.setAttribute('aTwinkle', twAttr);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uPixelScale: { value: 900 }, uTime: { value: 0 }, uHdr: { value: 1.65 } },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 10;
  group.add(points);

  // 2 盏常驻点光源（绝不改 visible，避免 shader 重编译）
  const flashes: Flash[] = (mobile ? [0] : [0, 1]).map(() => {
    const light = new THREE.PointLight('#ffd166', 0, 120, 1.35);
    light.position.set(16, 26, 8);
    group.add(light);
    return { light, age: 99, peak: 0 };
  });

  // 海面倒影池
  const glowTex = makeGlowTexture();
  const seaGeo = new THREE.PlaneGeometry(1, 1);
  seaGeo.rotateX(-Math.PI / 2);
  const reflections: SeaGlow[] = Array.from({ length: FW.reflections }, () => {
    const m = new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffd166', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(seaGeo, m);
    mesh.position.set(0, 0.12, 0);
    mesh.renderOrder = 3;
    group.add(mesh);
    return { mesh, mat: m, age: 99, maxAge: 1.8, baseScale: 24 };
  });
  let reflCursor = 0;

  const shells: Shell[] = [];
  const queuedSalvo: { delay: number; fn: () => void }[] = [];
  let autoTimer = 1.6;
  let totalBursts = 0;
  let lastCamPos = new THREE.Vector3(60, 40, 120);

  function spawnParticle(
    x: number, y: number, z: number,
    vx: number, vy: number, vz: number,
    c: THREE.Color, pSize: number, pLife: number, pDrag: number, pGrav: number,
    spark: boolean, pTwinkle = 0,
  ) {
    const i = cursor;
    cursor = (cursor + 1) % maxP;
    const i3 = i * 3;
    pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
    vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
    col[i3] = c.r; col[i3 + 1] = c.g; col[i3 + 2] = c.b;
    size[i] = pSize;
    alpha[i] = 1;
    twinkle[i] = pTwinkle;
    age[i] = 0;
    life[i] = pLife;
    drag[i] = pDrag;
    gravMul[i] = pGrav;
    isSpark[i] = spark ? 1 : 0;
    trailCool[i] = 0.03 + Math.random() * 0.02;
  }

  function triggerFlash(x: number, y: number, z: number, color: THREE.Color, grand: boolean) {
    // 选最老的一盏点光源复用
    const slot = flashes.reduce((a, b) => (a.age > b.age ? a : b));
    slot.light.position.set(x, y, z);
    slot.light.color.copy(color);
    slot.age = 0;
    slot.peak = FW.flashPeak * (grand ? 1.45 : 1.0);

    // 同步点亮水面彩色倒影
    const r = reflections[reflCursor];
    reflCursor = (reflCursor + 1) % reflections.length;
    r.mesh.position.set(x, 0.14, z);
    r.mat.color.copy(color);
    r.age = 0;
    r.maxAge = grand ? 2.5 : 1.8;
    r.baseScale = (grand ? 36 : 25) + y * 0.45;
  }

  function pickKind(k: FireworkKind): Exclude<FireworkKind, 'random'> {
    if (k !== 'random') return k;
    const pool: Exclude<FireworkKind, 'random'>[] = ['chrysanthemum', 'doubleRing', 'willow', 'ring', 'chrysanthemum', 'willow'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function burstShell(s: Shell) {
    totalBursts++;
    const grand = s.kind === 'text2027' || s.kind === 'willow';
    triggerFlash(s.x, s.y, s.z, s.color, grand);
    sound.burst(lastCamPos.distanceTo(new THREE.Vector3(s.x, s.y, s.z)), s.fromUser, grand);

    const scale = mobile ? 0.56 : 1.0;
    const tmp = new THREE.Color();

    if (s.kind === 'text2027') {
      // 「2027」造型礼花：面向镜头水平角展开，字距舒展、暖金饱和、在辉光下清晰锐利
      const chars = ['2', '0', '2', '7'];
      const rightX = Math.cos(s.facingAz), rightZ = -Math.sin(s.facingAz);
      const step = 1.08;
      const totalCols = chars.length * 6 - 1;
      const gold = new THREE.Color('#ffaa1d');
      const cream = new THREE.Color('#ffe082');
      chars.forEach((ch, ci) => {
        const rows = DIGITS_2027[ch];
        rows.forEach((row, ri) => {
          for (let colIdx = 0; colIdx < row.length; colIdx++) {
            if (row[colIdx] !== '1') continue;
            const lx = (ci * 6 + colIdx - totalCols / 2) * step;
            const ly = (3 - ri) * step;
            const copies = mobile ? 1 : 2;
            for (let c = 0; c < copies; c++) {
              const jx = (Math.random() - 0.5) * 0.1;
              const jy = (Math.random() - 0.5) * 0.1;
              const jz = (Math.random() - 0.5) * 0.16;
              // 速度沿字形方向爆发并迅速受阻定格在空中
              const vx = (lx + jx) * 1.48 * rightX + jz * -rightZ;
              const vz = (lx + jx) * 1.48 * rightZ + jz * rightX;
              const vy = (ly + jy) * 1.48 + 1.4;
              tmp.copy(c === 0 ? gold : cream);
              spawnParticle(s.x, s.y, s.z, vx, vy, vz, tmp, 1.75, 2.55 + Math.random() * 0.45, 2.65, 0.24, true, Math.random() + 0.2);
            }
          }
        });
      });
      // 外圈配一圈细碎珊瑚红+暖金光环烘托
      const ringN = Math.round(52 * scale);
      const coral = new THREE.Color('#ff4d6d');
      for (let i = 0; i < ringN; i++) {
        const a = (i / ringN) * Math.PI * 2;
        const spd = 13.5 + Math.random() * 2.0;
        spawnParticle(s.x, s.y, s.z, Math.cos(a) * spd * rightX, Math.sin(a) * spd * 0.72, Math.cos(a) * spd * rightZ, i % 2 ? coral : gold, 1.25, 1.85 + Math.random() * 0.4, 1.5, 0.62, false, Math.random());
      }
      return;
    }

    if (s.kind === 'willow') {
      const n = Math.round(110 * scale);
      for (let i = 0; i < n; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        const spd = 7.5 + Math.random() * 6.5;
        tmp.copy(i % 4 === 0 ? s.color2 : s.color);
        spawnParticle(s.x, s.y, s.z, r * Math.cos(th) * spd, u * spd + 1.5, r * Math.sin(th) * spd, tmp, 1.85, 2.6 + Math.random() * 0.9, 1.65, 0.72, true, Math.random() + 0.15);
      }
      return;
    }

    if (s.kind === 'ring') {
      const n = Math.round(86 * scale);
      const tiltX = (Math.random() - 0.5) * 0.9, tiltZ = (Math.random() - 0.5) * 0.9;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, Math.random() * Math.PI, tiltZ));
      const v = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const spd = 11.0 + Math.random() * 1.4;
        v.set(Math.cos(a) * spd, 0, Math.sin(a) * spd).applyQuaternion(q);
        tmp.copy(i % 2 ? s.color : s.color2);
        spawnParticle(s.x, s.y, s.z, v.x, v.y + 1.0, v.z, tmp, 1.9, 1.85 + Math.random() * 0.4, 1.4, 0.58, true, Math.random());
      }
      // 中心一簇小爆点
      for (let i = 0; i < Math.round(28 * scale); i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = Math.sqrt(1 - u * u);
        const spd = 3.2 + Math.random() * 2.5;
        spawnParticle(s.x, s.y, s.z, rr * Math.cos(th) * spd, u * spd, rr * Math.sin(th) * spd, s.color2, 1.4, 1.15, 1.8, 0.5, false, Math.random());
      }
      return;
    }

    if (s.kind === 'doubleRing') {
      const outerN = Math.round(92 * scale), innerN = Math.round(48 * scale);
      for (let i = 0; i < outerN; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = Math.sqrt(1 - u * u);
        const spd = 11.2 + Math.random() * 2.4;
        spawnParticle(s.x, s.y, s.z, rr * Math.cos(th) * spd, u * spd + 1.2, rr * Math.sin(th) * spd, s.color, 1.85, 1.85 + Math.random() * 0.45, 1.45, 0.68, true, Math.random());
      }
      for (let i = 0; i < innerN; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = Math.sqrt(1 - u * u);
        const spd = 5.4 + Math.random() * 1.4;
        spawnParticle(s.x, s.y, s.z, rr * Math.cos(th) * spd, u * spd + 0.8, rr * Math.sin(th) * spd, s.color2, 1.65, 1.45 + Math.random() * 0.35, 1.55, 0.55, true, Math.random() + 0.1);
      }
      return;
    }

    // 默认：菊花弹 chrysanthemum
    const n = Math.round(116 * scale);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = Math.sqrt(1 - u * u);
      const spd = 8.6 + Math.random() * 4.4;
      tmp.copy(Math.random() < 0.25 ? s.color2 : s.color);
      spawnParticle(s.x, s.y, s.z, rr * Math.cos(th) * spd, u * spd + 1.4, rr * Math.sin(th) * spd, tmp, 1.85, 1.75 + Math.random() * 0.55, 1.38, 0.7, true, Math.random() < 0.4 ? Math.random() + 0.1 : 0);
    }
  }

  function launch(opts: { x?: number; y?: number; z?: number; kind?: FireworkKind; fromUser?: boolean; camera?: THREE.Camera } = {}) {
    const kind = pickKind(opts.kind ?? 'random');
    const [hex1, hex2] = kind === 'text2027'
      ? ['#ffd166', '#fff5d0']
      : PALETTES[Math.floor(Math.random() * PALETTES.length)];
    // 默认优先围绕灯塔与港湾上空绽放
    const x = opts.x ?? (kind === 'text2027' ? 18 : 6 + (Math.random() - 0.35) * 44);
    const z = opts.z ?? (kind === 'text2027' ? 4 : -6 + (Math.random() - 0.5) * 32);
    const y = opts.y ?? (kind === 'text2027' ? 27 : 20 + Math.random() * 14);
    const dur = 0.72 + Math.random() * 0.26;
    const startX = x + (Math.random() - 0.5) * 5;
    const startZ = z + (Math.random() - 0.5) * 5;
    const camPos = opts.camera ? opts.camera.position : lastCamPos;
    const facingAz = Math.atan2(camPos.x - x, camPos.z - z);

    shells.push({
      x: startX, y: FW.launchY, z: startZ,
      vx: (x - startX) / dur,
      vy: (y - FW.launchY + 0.5 * FW.gravity * 0.45 * dur * dur) / dur,
      vz: (z - startZ) / dur,
      targetY: y,
      age: 0, maxAge: dur,
      kind,
      color: new THREE.Color(hex1),
      color2: new THREE.Color(hex2),
      fromUser: !!opts.fromUser,
      trailTimer: 0,
      facingAz,
    });
    sound.whoosh(!!opts.fromUser);
  }

  /** 将屏幕点击位置投影到岛屿上空观赏平面，指哪打哪。 */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), planeN = new THREE.Vector3(), hitP = new THREE.Vector3();
  const focusCenter = new THREE.Vector3(14, 24, 4);
  function launchAtScreen(camera: THREE.Camera, clientX: number, clientY: number, rect: DOMRect, kind: FireworkKind = 'random') {
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // 用垂直于镜头水平朝向、穿过灯塔与港湾中点的竖平面来接点击
    planeN.copy(camera.position).sub(focusCenter).setY(0).normalize();
    if (planeN.lengthSq() < 0.01) planeN.set(0, 0, 1);
    plane.setFromNormalAndCoplanarPoint(planeN, focusCenter);
    const ok = ray.ray.intersectPlane(plane, hitP);
    if (!ok) { launch({ kind, fromUser: true, camera }); return; }
    const tx = THREE.MathUtils.clamp(hitP.x, -38, 52);
    const ty = THREE.MathUtils.clamp(hitP.y, 16.5, 40);
    const tz = THREE.MathUtils.clamp(hitP.z, -30, 34);
    launch({ x: tx, y: ty, z: tz, kind, fromUser: true, camera });
  }

  /** 齐射一波：错峰 5 发彩弹 + 压轴灯塔上空「2027」造型大礼花。 */
  function salvo(camera?: THREE.Camera) {
    const plan: { delay: number; x: number; y: number; z: number; kind: FireworkKind }[] = [
      { delay: 0.0, x: 4, y: 23, z: 10, kind: 'chrysanthemum' },
      { delay: 0.32, x: 28, y: 26, z: -2, kind: 'doubleRing' },
      { delay: 0.65, x: -6, y: 24, z: 14, kind: 'willow' },
      { delay: 0.98, x: 22, y: 22, z: 14, kind: 'ring' },
      { delay: 1.32, x: 10, y: 29, z: -4, kind: 'chrysanthemum' },
      { delay: 1.72, x: 18, y: 28, z: 3, kind: 'text2027' },
    ];
    for (const p of plan) {
      queuedSalvo.push({ delay: p.delay, fn: () => launch({ x: p.x, y: p.y, z: p.z, kind: p.kind, fromUser: true, camera }) });
    }
  }

  return {
    group,
    launch,
    launchAtScreen,
    salvo,
    get bursts() { return totalBursts; },

    update(t: number, dt: number, night: number, hour: number, px: number, cam: THREE.Vector3, activeMode: boolean) {
      lastCamPos.copy(cam);
      mat.uniforms.uPixelScale.value = px * 0.75;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uHdr.value = 1.1 + night * 0.55;

      // 执行齐射队列
      for (let i = queuedSalvo.length - 1; i >= 0; i--) {
        queuedSalvo[i].delay -= dt;
        if (queuedSalvo[i].delay <= 0) {
          const item = queuedSalvo.splice(i, 1)[0];
          item.fn();
        }
      }

      // 自动烟花节奏（夜晚自动绽放；跨年零点附近或烟花模式节奏更饱满）
      if (night > 0.32 || activeMode) {
        autoTimer -= dt;
        if (autoTimer <= 0) {
          const midnight = hour >= 23.75 || hour <= 0.3;
          const every2027 = (totalBursts + 1) % 7 === 0;
          launch({ kind: every2027 ? 'text2027' : 'random', fromUser: false });
          const lo = midnight ? FW.midnightMin : activeMode ? 2.2 : FW.autoMin;
          const hi = midnight ? FW.midnightMax : activeMode ? 3.8 : FW.autoMax;
          autoTimer = lo + Math.random() * (hi - lo);
        }
      }

      // 推进升空弹体
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.age += dt;
        s.vy -= FW.gravity * 0.45 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        s.trailTimer -= dt;
        if (s.trailTimer <= 0) {
          s.trailTimer = 0.018;
          spawnParticle(
            s.x, s.y, s.z,
            (Math.random() - 0.5) * 1.1, -1.6 + Math.random() * 0.5, (Math.random() - 0.5) * 1.1,
            new THREE.Color('#ffdf94'), 1.15, 0.36, 2.2, 0.4, false, 0,
          );
        }
        if (s.age >= s.maxAge || s.y >= s.targetY) {
          shells.splice(i, 1);
          burstShell(s);
        }
      }

      // 推进所有粒子 + 拖尾残影
      const tmpC = new THREE.Color();
      for (let i = 0; i < maxP; i++) {
        if (alpha[i] <= 0) continue;
        age[i] += dt;
        if (age[i] >= life[i]) {
          alpha[i] = 0;
          continue;
        }
        const i3 = i * 3;
        const damp = Math.exp(-drag[i] * dt);
        vel[i3] *= damp;
        vel[i3 + 1] = vel[i3 + 1] * damp - FW.gravity * gravMul[i] * dt;
        vel[i3 + 2] *= damp;
        pos[i3] += vel[i3] * dt;
        pos[i3 + 1] += vel[i3 + 1] * dt;
        pos[i3 + 2] += vel[i3 + 2] * dt;
        if (pos[i3 + 1] < 0.2) { alpha[i] = 0; continue; }

        const u = age[i] / life[i];
        alpha[i] = Math.pow(1 - u, 1.45);

        // 主火花沿轨迹留暖光尾迹（拉出流光线条）
        if (isSpark[i] === 1 && u < 0.72) {
          trailCool[i] -= dt;
          if (trailCool[i] <= 0) {
            trailCool[i] = mobile ? 0.09 : 0.048;
            tmpC.setRGB(col[i3] * 0.85, col[i3 + 1] * 0.8, col[i3 + 2] * 0.78);
            spawnParticle(pos[i3], pos[i3 + 1], pos[i3 + 2], vel[i3] * 0.1, vel[i3 + 1] * 0.1, vel[i3 + 2] * 0.1, tmpC, size[i] * 0.56, 0.28, 3.0, 0.15, false, 0);
          }
        }
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
      twAttr.needsUpdate = true;

      // 更新 2 盏常驻点光源衰减
      for (const f of flashes) {
        if (f.age > 3) continue;
        f.age += dt;
        const k = Math.exp(-f.age * FW.flashDecay) * (0.35 + night * 0.65);
        f.light.intensity = k > 0.01 ? f.peak * k : 0;
      }

      // 更新海面彩色倒影
      for (const r of reflections) {
        if (r.age >= r.maxAge) { r.mat.opacity = 0; continue; }
        r.age += dt;
        const u = r.age / r.maxAge;
        const pulse = 0.88 + 0.12 * Math.sin(t * 7 + r.baseScale);
        r.mat.opacity = Math.sin(Math.min(1, u * 4) * (Math.PI / 2)) * Math.pow(1 - u, 1.5) * (0.28 + night * 0.42) * pulse;
        const sc = r.baseScale * (0.65 + u * 0.55);
        r.mesh.scale.set(sc, sc * 1.15, 1);
      }
    },
  };
}

export type Fireworks = ReturnType<typeof createFireworks>;
