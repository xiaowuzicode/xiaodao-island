import * as THREE from 'three';
import { seeded } from '@/island/geo';
import { makeCoach } from './coach';
import { reindeer } from './reindeer';
import { reins } from './reins';
import { gradient } from './workshop';
import { FLIGHT_SCALE, FORMATION, fly, placeCoach, placeDeer } from './flight';
import { attention, greetingStars } from './greeting';

const TRAIL_SECONDS = 4.9;

function dust(scene: THREE.Scene, mobile: boolean) {
  const count = mobile ? 110 : 240, rand = seeded(2525);
  const jitter = Float32Array.from({ length: count * 3 }, () => rand() - 0.5);
  const points = new Float32Array(count * 3), colors = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(points, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.66, vertexColors: true, transparent: true, map: gradient(), depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const trail = new THREE.Points(geo, mat);
  trail.frustumCulled = false;
  scene.add(trail);
  const p = new THREE.Vector3();
  return (t: number, day: number) => {
    mat.opacity = 0.85 - 0.45 * day;
    for (let i = 0; i < count; i++) {
      const age = (i / count + t / TRAIL_SECONDS) % 1;
      fly(t - 0.57 - age * TRAIL_SECONDS, p);
      const spread = 0.35 + age * 1.84;
      points[3*i] = p.x + jitter[3*i] * spread;
      points[3*i+1] = p.y + 1.15 - age*age * 2.77 + jitter[3*i+1] * spread;
      points[3*i+2] = p.z + jitter[3*i+2] * spread;
      const k = (1-age) * (0.82 + Math.sin(4.3*t+i)*0.38);
      colors[3*i] = k;
      colors[3*i+1] = k * 0.69;
      colors[3*i+2] = k * 0.22;
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
}

export function createSleigh(scene: THREE.Scene, mobile: boolean) {
  const team = new THREE.Group();
  const { frame: sled, driver } = makeCoach();
  sled.name = 'santa';
  const trail = dust(scene, mobile), hitch = reins(team);
  const stars = new THREE.Group();
  team.add(stars);
  const response = attention(), sparkle = greetingStars(stars);
  const deer = FORMATION.map((_, i) => reindeer(i===FORMATION.length-1,i));
  const animals = deer.map(d => d.root);
  for (const animal of animals) animal.name = 'deer';
  const lead = animals[animals.length-1];
  for (const actor of [sled, ...animals]) {
    actor.scale.setScalar(FLIGHT_SCALE);
    team.add(actor);
  }
  team.traverse(o => o.castShadow = false);
  scene.add(team);
  const center = new THREE.Vector3();
  return {
    team, center, sled, lead, stars, aim: response.aim, greet: response.greet,
    update(t: number, day: number, focus = '') {
      const pose = response.update(t,focus);
      driver.update(t,focus==='santa' ? pose : null);
      placeCoach(sled,t);
      deer.forEach(({root, update},i) => {
        const stride = update(t,focus==='deer' && root===lead ? pose : null);
        placeDeer(root,t,i,stride);
      });
      sparkle(pose,focus==='santa' ? driver.mitten : deer[deer.length-1].brow);
      hitch(sled,driver.grip,animals);
      center.copy(sled.position).lerp(lead.position,0.50);
      center.y += 1.57;
      trail(t,day);
    },
  };
}
