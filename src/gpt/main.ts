import * as T from 'three';
import { CameraRig } from '@/island/camera';
import { createTour } from './tour';
import { createSleigh } from './sleigh';
import { windmill } from './landmarks';
import { steam } from './market';
import { fjord } from './fjord';
import { buildLand } from './land';
import { filmCamera, filmTime } from './film';
import { screening } from './screening';
import { carriage } from './carriage';
import { boats } from './canal';
import { flakes, smoke, townLife } from './life';
import { createTrain, railway } from './rail';
import { lightLevel, pack } from './workshop';

const smallScreen = matchMedia('(max-width: 720px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHADOW_SIZE = 2048;
const IDLE_FRAME = 1000 / 32;

function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight('#ffe4c5', 2.17);
  sun.position.set(-26, 40, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(SHADOW_SIZE);
  Object.assign(sun.shadow.camera, { left: -29, right: 29, top: 26, bottom: -26, near: 1, far: 105 });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00035;
  const ambient = new T.HemisphereLight('#b0caff', '#8f728c', 1.49);
  const rim = new T.DirectionalLight('#86d8ff', 1.84);
  rim.position.set(6, 12, -24);
  const tree = new T.PointLight('#ff991e', 69, 11, 1.8);
  tree.position.set(1.23, 5.15, 4.49);
  const stalls = [-2.3, 4.3, 10.7].map((x) => {
    const light = new T.PointLight('#ffc285', 3, 5.7, 1.36);
    light.position.set(x, 4.31, x > 9 ? 7.5 : 8.82);
    return light;
  });
  scene.add(sun, ambient, rim, tree, ...stalls);
  const moonColor = new T.Color('#a1bdff'), sunshine = new T.Color('#ffefd6');
  return (day: number) => {
    sun.color.copy(moonColor).lerp(sunshine, day);
    sun.intensity = 1.2 + 1.53 * day;
    ambient.intensity = 1.16 + day * 0.69;
    tree.intensity = 17 - 12 * day;
    for (const light of stalls) light.intensity = 4.5 - day * 1.2;
    rim.intensity = 1.55 - 0.84 * day;
    lightLevel(day);
  };
}

function attachControls(select: (key: string) => void, toggle: (key: string, on: boolean) => void) {
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-toggle]')) {
    btn.onclick = () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      toggle(btn.id, on);
    };
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-view]')) {
    btn.onclick = () => select(btn.dataset.view ?? 'all');
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') select('all');
  });
}

function createScene(canvas: HTMLCanvasElement) {
  const mobile = smallScreen.matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.needsUpdate = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.55));
  renderer.setClearColor('#132445');
  const scene = new T.Scene(), rig = new CameraRig(canvas), eye = rig.camera;
  const water = fjord(scene, mobile);
  const illuminate = lighting(scene);
  const island = new T.Group();
  scene.add(island);
  const rink = buildLand(island);
  railway(island);
  const mill = windmill(island, scene);
  const skate = townLife(island, rink, scene);
  pack(island);
  const train = createTrain(scene), ferry = boats(scene), fire = smoke(scene), cook = steam(scene);
  const sleigh = createSleigh(scene, mobile);
  const snow = flakes(scene, mobile);
  train.ride(0);
  sleigh.update(0,0);
  const tour = createTour(rig, island, sleigh, train, mill.tower);
  return { rig, renderer, scene, eye, water, illuminate, tour, train, ferry, skate, fire, cook, sleigh, mill, snow };
}

function start(canvas: HTMLCanvasElement) {
  const world = createScene(canvas);
  const { renderer, rig, water, tour, snow } = world;
  let targetDay = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    water.resize(w, h);
    rig.setAspect(w / h);
    tour.resize();
  }
  resize();
  const linkView = () => {
    const key = location.hash.slice(1);
    const valid = key === 'rink' || key === 'clock' || Array.from(document.querySelectorAll<HTMLElement>('[data-view]')).some(b => b.dataset.view === key);
    tour.show(valid ? key : 'all', true);
  };
  linkView();
  window.addEventListener('hashchange',linkView);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  attachControls(tour.show, (key, on) => {
    if (key === 'day') targetDay = Number(on);
    if (key === 'snow') snow.particles.visible = on;
    if (key === 'orbit') tour.toggle(on);
  });

  animate(canvas, world, () => targetDay);
}

function animate(canvas: HTMLCanvasElement, world: ReturnType<typeof createScene>, getDay: () => number) {
  const { renderer, scene, eye, water, illuminate, tour, train, ferry, skate, fire, cook, sleigh, mill, snow } = world;
  let last = 0, outsideTime = 0, frame = 0, daylight = 0;
  const cinema = screening();
  const lens = new T.PerspectiveCamera(32, 1, 0.08, 1200);
  let renderCabin: ReturnType<typeof carriage> | undefined;
  let lost = false;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const targetDay = getDay();
    if (!cinema.active && !tour.moving && now-last < IDLE_FRAME && daylight === targetDay) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const filmAt = cinema.sample(now);
    const shot = filmAt === null ? null : filmTime(filmAt);
    if (!reduced && !shot) outsideTime += dt;
    const t = filmAt ?? outsideTime;
    daylight = reduced ? targetDay : T.MathUtils.damp(daylight, targetDay, 3, dt);
    if (Math.abs(daylight - targetDay) < 0.001) daylight = targetDay;
    const day = shot?.day ?? daylight;
    train.ride(shot?.trainTime ?? t);
    sleigh.update(shot?.flightTime ?? t, day, shot ? '' : tour.focus);
    mill.spin(t);
    const camera = shot ? lens : eye;
    if (shot) {
      lens.aspect = eye.aspect;
      lens.fov = eye.fov;
      filmCamera(lens, shot, train, sleigh);
    } else tour.update(dt);
    illuminate(day);
    water.update(t, day, camera, train.engine.position);
    skate(t);
    ferry(t);
    cook(t);
    fire(t);
    snow.time.value = t;
    const showSnow = snow.particles.visible;
    snow.particles.visible = false;
    water.mirror(renderer, camera);
    snow.particles.visible = showSnow;
    renderer.render(scene, camera);
    if (shot?.inCarriage ?? tour.inCarriage) {
      renderCabin ??= carriage();
      renderCabin(renderer,eye.aspect,t);
    }
    if (document.documentElement.dataset.state === 'loading') document.documentElement.dataset.state = 'ready';
  }
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    if (!document.hidden && !lost) frame = requestAnimationFrame(draw);
  });
  canvas.addEventListener('webglcontextlost', e => {
    lost = true;
    e.preventDefault();
    cancelAnimationFrame(frame);
    document.documentElement.dataset.state = 'fallback';
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  frame = requestAnimationFrame(draw);
}
try {
  start(document.querySelector<HTMLCanvasElement>('#globe')!);
} catch (error) {
  document.documentElement.dataset.state = 'fallback';
  console.error('[gpt-island] 圣诞岛加载失败', error);
}
