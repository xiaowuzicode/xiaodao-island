import * as T from 'three';
import { CameraRig } from '@/island/camera';
import type { View } from '@/island/config';
import type { createSleigh } from './sleigh';
import type { createTrain } from './rail';
import { STATION } from './station';
import { CLOCK, BRIDGE_Z, GROUND, MARKET, MILL, QUAY, RINK, TREE, type Stall } from './layout';

const views: Record<string, View> = {
  all: { look: [0, 4.0, 1.0], dist: 77, az: 0.13, tilt: 0.329 },
  plaza: { look: [TREE.x, 7.63, TREE.z], dist: 30, az: -0.32, tilt: 0.218 },
  clock: { look: [CLOCK.x, 10.54, CLOCK.z], dist: 34, az: -0.45, tilt: 0.248 },
  rink: { look: [RINK.x, 3.34, RINK.z], dist: 16, az: -0.45, tilt: 0.47 },
  canal: { look: [(QUAY.west + QUAY.east)/2, 3.87, BRIDGE_Z], dist: 29, az: -0.06, tilt: 0.245 },
  mill: { look: [MILL.x, 9.8, MILL.z], dist: 35, az: 0.17, tilt: 0.267 },
  station: { look: [STATION.center.x, STATION.center.y+1.49, STATION.center.z], dist: 16, az: STATION.yaw+0.37, tilt: 0.18 },
  train: { look: [0, 4, 13], dist: 21.6, az: 0.45, tilt: 0.21 },
  sleigh: { look: [0, 18, 0], dist: 24, az: 0.12, tilt: 0.13 },
  market: { look: [3.7, 4.46, 7.82], dist: 23.5, az: -0.18, tilt: 0.21 },
};
const ORBIT_RATE = 0.086;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Sleigh = ReturnType<typeof createSleigh>;
type Train = ReturnType<typeof createTrain>;

function trainView(engine: T.Group): View {
  const p = engine.position, a = engine.rotation.y;
  const x = p.x - 2.98 * Math.cos(a), z = p.z + 2.98 * Math.sin(a);
  return { ...views.train, look: [x, p.y + 2.34, z], az: Math.atan2(x, z) + 0.45 };
}

function sleighView(sleigh: Sleigh): View {
  const p = sleigh.center;
  return { ...views.sleigh, look: [p.x, p.y, p.z], az: Math.atan2(p.x, p.z) - 0.40, tilt: 0.245 };
}

const portraitTarget = new T.Vector3(), facing = new T.Vector3();
function flyingPortrait(eye: T.PerspectiveCamera, sleigh: Sleigh, santa: boolean, dt: number) {
  const group = santa ? sleigh.sled : sleigh.lead;
  const wide = T.MathUtils.smoothstep(eye.aspect, 0.92, 1.38);
  // Reserve room below the runners for the view switcher on wide screens.
  const target = santa ? portraitTarget.set(0,2.02-0.32*wide,0.17) : portraitTarget.set(0,1.33-0.12*wide,0.45);
  const distance = T.MathUtils.clamp(eye.position.length(),16,78) * (santa ? 0.40 : 0.40-0.05*wide);
  group.localToWorld(target);
  eye.getWorldDirection(facing).negate();
  // Rise over the antlers as the camera crosses the line of the traces.
  const along = (santa ? facing.z : -facing.z) / Math.hypot(facing.x,facing.z);
  facing.y += Math.max(0, (santa ? 0.54 : 0.72)-facing.y) * T.MathUtils.smoothstep(along,0.70,0.95);
  facing.normalize();
  sleigh.aim(facing,dt);
  facing.applyQuaternion(group.quaternion);
  eye.position.copy(target).addScaledVector(facing,distance);
  eye.lookAt(target);
  sleigh.stars.quaternion.copy(eye.quaternion);
  if (eye.zoom !== 1) {
    eye.zoom = 1;
    eye.updateProjectionMatrix();
  }
  eye.updateMatrixWorld();
}

function stallView(stall: Stall): View {
  const { x, z, turn } = stall;
  return { look: [x, GROUND+1.78, z+0.57], dist: 16, az: turn-0.04, tilt: 0.176 };
}

function locationAt(point: T.Vector3) {
  const { x, z } = point;
  const stall = MARKET.find(s => Math.abs(s.x-x) < 1.89 && Math.abs(s.z-z) < 1.55);
  if (stall) return stall.id;
  if (Math.hypot(x-STATION.center.x, z-STATION.center.z) < 4.9) return 'station';
  if (Math.hypot(x-MILL.x,z-MILL.z) < 4.2) return 'mill';
  if (Math.hypot(x-TREE.x,z-TREE.z) < 3.73) return 'plaza';
  if (Math.hypot(x-RINK.x,z-RINK.z) < 3.23) return 'rink';
  if (Math.hypot(x-CLOCK.x,z-CLOCK.z) < 2.9) return 'clock';
  if (x > QUAY.west-1 && x < QUAY.east+1) return 'canal';
  return null;
}

function isPortrait(key: string) {
  return key === 'santa' || key === 'deer';
}

function bindPicking(rig: CameraRig, objects: T.Group[], show: (key: string) => void, current: () => string) {
  const [island, sleigh, train, mill] = objects;
  const ray = new T.Raycaster();
  rig.onTap = (x,y) => {
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1, 1-2*y/innerHeight), rig.camera);
    const first = ray.intersectObjects(objects, true)[0];
    if (!first) return;
    let parent: T.Object3D | null = first.object;
    let actor = first.object;
    while (parent && parent !== island) {
      if (parent === sleigh) {
        if (current() === 'sleigh' || isPortrait(current())) {
          return show(actor.name === 'santa' ? 'santa' : 'deer');
        }
        return show('sleigh');
      }
      if (parent === train) return show('train');
      if (parent === mill) return show('mill');
      actor = parent;
      parent = parent.parent;
    }
    const spot = locationAt(first.point);
    if (spot) return show(spot);
    if (isPortrait(current())) return;
    rig.onUserInput();
    rig.focus(first.point, 0.54, 19);
  };
}

// Look across the tracks at the town, from just beyond the inside pane of the first carriage.
export function windowCamera(eye: T.PerspectiveCamera, coach: T.Group, lookAhead = 0.12) {
  const a = coach.rotation.y;
  const side = new T.Vector3(-Math.sin(a),0,-Math.cos(a));
  eye.position.copy(coach.position).addScaledVector(side, 0.77);
  eye.position.y += 1.47;
  const target = eye.position.clone().add(side);
  target.x += Math.cos(a) * lookAhead;
  target.z -= Math.sin(a) * lookAhead;
  target.y += 0.183;
  eye.lookAt(target);
  eye.zoom = Math.min(0.92, Math.tan(eye.fov*Math.PI/360) / 0.50);
  eye.updateProjectionMatrix();
  eye.updateMatrixWorld();
}

function frame(v: View, current: string, aspect: number): View {
  if (aspect >= 1) return v;
  if (current === 'all') return { ...v, dist: 108, look: [0, 5, 1], tilt: 0.44 };
  if (current === 'market') return { ...v, dist: 35.5, tilt: 0.34 };
  return { ...v, dist: v.dist * 1.19 };
}

function viewButtons() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-view]');
  const menu = document.querySelector<HTMLElement>('#market-list')!;
  const railway = document.querySelector<HTMLElement>('#rail-list')!;
  const flight = document.querySelector<HTMLElement>('#sleigh-list')!;
  const hint = document.querySelector<HTMLElement>('#gesture-hint')!;
  const instructions = hint.textContent;
  return (key: string, atStall = false) => {
    const market = key === 'market' || atStall;
    const hash = key && key !== 'all' ? '#' + key : '';
    if (hash !== location.hash) history.replaceState(history.state,'',location.pathname+location.search+hash);
    hint.textContent = isPortrait(key) && !reduced ? '点一下打招呼' : instructions;
    menu.hidden = !market;
    railway.hidden = !['station','train','window'].includes(key);
    flight.hidden = !['santa','sleigh','deer'].includes(key);
    for (const b of buttons) {
      const active = b.dataset.view === key || (b.dataset.view === 'market' && market)
        || (b.parentElement?.tagName === 'NAV' && b.dataset.view === 'train' && !railway.hidden)
        || (b.parentElement?.tagName === 'NAV' && b.dataset.view === 'sleigh' && !flight.hidden);
      b.setAttribute('aria-pressed', String(active));
    }
  };
}

export function createTour(rig: CameraRig, island: T.Group, sleigh: Sleigh, train: Train, mill: T.Group) {
  // The first resize runs before the initial URL is resolved. Don't replace its hash.
  let current = '', auto = false, phase = 0, portrait = false, zoom = 1;
  const orbit = document.querySelector<HTMLButtonElement>('#orbit')!;
  const eye = rig.camera, mark = viewButtons();
  const view = (key: string) => {
    if (key === 'train' || key === 'window') return trainView(train.engine);
    if (key === 'sleigh' || isPortrait(key)) return sleighView(sleigh);
    return views[key];
  };
  function stop() {
    auto = false;
    orbit.setAttribute('aria-pressed','false');
  }
  function show(key: string, instant = false) {
    stop();
    const wasPortrait = isPortrait(current);
    current = key;
    if (isPortrait(key)) {
      zoom = 1;
      const santa = key === 'santa';
      rig.go({ look: [0,0,0], dist: 26, az: santa ? 0.78 : 0.84, tilt: santa ? 0.187 : 0.135 }, { instant: true });
      mark(key);
      return;
    }
    const stall = MARKET.find(s => s.id === key);
    const next = stall ? stallView(stall) : frame(view(key), key, eye.aspect);
    zoom = stall ? Math.min(2.18, Math.max(1.73, 2 * Math.tan(eye.fov * Math.PI / 360) * eye.aspect * next.dist / 7.29)) : 1;
    rig.go(next, { instant: instant || wasPortrait });
    mark(key, Boolean(stall));
  }
  function toggle(on: boolean) {
    if (current !== 'all') show('all');
    auto = on;
    phase = Math.atan2(eye.position.x, eye.position.z - 1);
    orbit.setAttribute('aria-pressed', String(on));
  }
  rig.onUserInput = () => {
    stop();
    if (!current || isPortrait(current)) return;
    current = '';
    zoom = 1;
    mark('');
  };
  function pick(key: string) {
    if (!reduced && isPortrait(key) && key === current) return sleigh.greet(key);
    show(key);
  }
  bindPicking(rig, [island, sleigh.team, train.train, mill], pick, () => current);
  document.querySelector('#globe')?.addEventListener('keydown', event => {
    if (event instanceof KeyboardEvent && event.key === 'Enter' && isPortrait(current)) pick(current);
  });
  return {
    show, toggle,
    get focus() { return current; },
    get inCarriage() { return current === 'window'; },
    resize() {
      const changed = portrait !== (eye.aspect < 1);
      portrait = eye.aspect < 1;
      if (current && !isPortrait(current) && (changed || zoom !== 1)) show(current, true);
    },
    update(dt: number) {
      if (isPortrait(current)) {
        rig.update(dt);
        flyingPortrait(eye,sleigh,current === 'santa',dt);
        return;
      }
      if (current === 'window') {
        rig.go(frame(view(current), current, eye.aspect), { instant: true });
        windowCamera(eye, train.coach);
        return;
      }
      if (current === 'sleigh' || current === 'train') rig.go(frame(view(current), current, eye.aspect));
      if (auto) {
        phase += dt * ORBIT_RATE;
        rig.go(frame({ ...views.all, az: phase }, 'all', eye.aspect));
      }
      rig.update(dt);
      const next = reduced ? zoom : T.MathUtils.damp(eye.zoom, zoom, 6, dt);
      if (eye.zoom !== next) {
        eye.zoom = Math.abs(zoom-next) < 0.001 ? zoom : next;
        eye.updateProjectionMatrix();
      }
      eye.updateMatrixWorld();
    },
    get moving() { return auto || ['sleigh','train','deer','santa','window'].includes(current) || eye.zoom !== zoom || rig.moving; },
  };
}
