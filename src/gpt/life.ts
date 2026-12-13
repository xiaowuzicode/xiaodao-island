import * as T from 'three';
import { seeded } from '@/island/geo';
import { GROUND, RINK } from './layout';
import { chimneys } from './village';
import { movingFeet, shoppers, villager } from './people';
import { cream, gold, gradient, pack, pine, ruby, TAU, type Parent } from './workshop';

const random = seeded(441);
const coats = ['#ca232c', '#1e91ac', '#ed9d2c', '#185e52', '#7d3567'];

export function townLife(root: Parent, rink: Parent, scene: Parent) {
  const walk = shoppers(scene);
  const positions = [
    [-4.79, 7.83, 2.4], [-1.32, 8.84, 2.65], [0.86, 8.55, -2.78], [5.08, 8.53, -2.68],
    [6.38, 8.17, 2.45], [12.10, 7.4, -2.73], [-15.16, 1.66, 0.36], [-12.10, 1.12, -2.97],
    [-4.1, 3.43, -1.73], [-3.13, 3.62, -1.99], [5.56, 3.35, -1.25], [6.11, 2.75, 1.85],
    [12.66, 2.79, 0.43], [9.83, 10.33, 0.11], [1.98, 11.52, -0.25],
  ];
  for (const [i, [x, z, a]] of positions.entries()) {
    const person = villager(root, coats[i % coats.length], i % 2 ? gold : ruby);
    person.position.set(x, GROUND + (z>7.83 ? 0.039 : 0), z);
    person.rotation.y = a;
    person.scale.setScalar(0.76 + random() * 0.31);
  }
  const skaters = [ruby, '#3594c9', gold, pine].map((c, i) => {
    const figure = villager(rink, c, i % 2 ? ruby : cream, false, true);
    const stride = movingFeet(figure,true);
    figure.scale.setScalar(0.78 + i*0.053);
    pack(figure);
    figure.traverse(o => o.castShadow = false);
    return { figure, stride };
  });
  return (t: number) => {
    walk(t);
    skaters.forEach(({figure, stride}, i) => {
      stride(t * 2.51 + i, 1);
      const angle = i * TAU / skaters.length + t * 0.57;
      const rx = RINK.rx * 0.67, rz = RINK.rz * 0.70;
      figure.position.set(rx * Math.sin(angle), 0.145, rz * Math.cos(angle));
      figure.rotation.y = Math.atan2(rx * Math.cos(angle), -rz * Math.sin(angle));
      figure.rotation.z = 0.11 + 0.066 * Math.sin(t * 2.5 + 2 * i);
    });
  };
}

export function flakes(scene: Parent, mobile: boolean) {
  const geo = new T.BufferGeometry(), count = mobile ? 1350 : 3200;
  const cloud = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    cloud[i * 3] = (random() - 0.5) * 94;
    cloud[i * 3 + 1] = random() * 48;
    cloud[i * 3 + 2] = (random() - 0.37) * 86;
  }
  geo.setAttribute('position', new T.BufferAttribute(cloud, 3));
  const time = { value: 0 };
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time },
    vertexShader: `
      uniform float time;
      varying float alpha;
      void main() {
        vec3 p=position;
        float seed=fract(position.x * 37.72);
        p.y=mod(p.y-time*(.66+seed*.89),48.);
        p.x+=sin(p.y*.21+position.z*.64+time*.79)*.65;
        p.z+=.5*sin(time*.47+p.x);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((66.+seed*94.)/max(-mv.z,1.),1.,8.);
        alpha=(.43+.46*seed)*smoothstep(0.,4.,p.y)*smoothstep(1.,12.,-mv.z);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        gl_FragColor=vec4(.97,.98,1.,alpha*(1.-smoothstep(.17,.50,length(gl_PointCoord-.5))));
      }`,
  });
  const particles = new T.Points(geo, material);
  particles.frustumCulled = false;
  scene.add(particles);
  return { particles, time };
}

export function smoke(scene: Parent) {
  const mist = gradient();
  const clouds = chimneys.flatMap(origin => Array.from({ length: 6 }, (_, i) => {
    const mat = new T.SpriteMaterial({ map: mist, color: '#c9dbff', transparent: true, depthWrite: false });
    const puff = new T.Sprite(mat);
    scene.add(puff);
    return { puff, origin, offset: i / 6 + random() * 0.04 };
  }));
  return (t: number) => {
    for (const { puff, origin, offset } of clouds) {
      const age = (offset + t * 0.15) % 1;
      puff.position.copy(origin);
      puff.position.y += age * 3.9;
      puff.position.x -= age ** 2 * 2.4 + 0.093 * Math.sin(15 * age);
      puff.scale.setScalar(0.89 + age * 2.36);
      puff.material.opacity = 0.36 * (1 - age);
    }
  };
}
