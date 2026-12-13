import * as T from 'three';
import { seeded } from '@/island/geo';
import { distantShore } from './horizon';
import { TAU } from './workshop';
import { RAIL_RADIUS } from './layout';

// The sky is drawn in camera space, the far mountains move with the viewing direction.
const skyVertex = `
varying vec2 uvScreen;
void main() {
  uvScreen = uv;
  gl_Position = vec4(position.xy, 1., 1.);
}`;
const skyFragment = `
uniform float day, time, aspect, heading, horizon;
varying vec2 uvScreen;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(float x) {
  float i = floor(x);
  return mix(hash(vec2(i, 1)),hash(vec2(i+1., 1)),smoothstep(0.,1.,fract(x)));
}
float mist(vec2 q) {
  vec2 p = floor(q), f = fract(q);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),
             mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
}
float clouds(vec2 q) {
  float sum = 0.;
  for (int i=0; i<4; i++) {
    sum += (mist(q)-.44)*(.64/exp2(float(i)));
    q = mat2(1.61,-1.19,1.19,1.61)*q + 8.2;
  }
  return smoothstep(.017,.32,sum);
}
float stars(vec2 p, float size) {
  vec2 id = floor(p);
  vec2 xy = fract(p) - 0.1 - 0.8*vec2(hash(id),hash(id+9.));
  float d = length(xy);
  float star = 1.-smoothstep(0.,size,d);
  star += 0.3*exp(-d*38.);
  return star * step(.79,hash(id-3.)) * (.7+.3*sin(hash(id)*73.+time*1.8));
}
void main() {
  vec2 uv = uvScreen;
  vec2 q = vec2(uv.x * aspect,uv.y);
  float y = max(0., (uv.y - horizon)/(1.-horizon));
  vec3 twilight = mix(vec3(.37,.40,.64),vec3(.042,.105,.225),smoothstep(-.18,.78,y));
  twilight = mix(twilight,vec3(.029,.067,.165),smoothstep(.62,1.12,y));
  float dusk = pow(max(0., 4.*day*(1.-day)), 2.);
  vec3 color = mix(twilight, mix(vec3(.94,.90,.83),vec3(.22,.60,.85),sqrt(y)),day);
  color = mix(color, mix(vec3(1.,.63,.33),vec3(.33,.30,.62),sqrt(y)),.97*dusk);
  vec2 cloudUV = vec2(q.x*3.2+heading*.6+time*.028, y*7.5);
  float cloud = clouds(cloudUV)*smoothstep(-.18,.14,y)*(1.-smoothstep(.51,.94,y));
  vec3 edge = mix(vec3(1.,.97,.87),vec3(1.,.72,.46),dusk);
  color = mix(color,edge,cloud*(day*.78+dusk*.36));
  vec2 st = q + vec2(heading*.21,0.);
  color += (1.-day) * (stars(st*34.,.049) + .46*stars(st*60.,.041)) * vec3(.94,.92,.76);
  float w = q.x * 4.65 + heading*.6 + time*.029;
  float curl = .55 + .14*sin(w*1.45) + .07*cos(w*2.9);
  float curtain = exp(-max(0., y-curl)*4.7)*smoothstep(curl-.10,curl+.05,y);
  float silk = .56+.32*noise(w*14.+time*.17)+.12*noise(w*75.);
  color += mix(vec3(.047,.38,.29),vec3(.135,.084,.235),.5+.5*cos(w)) * curtain*silk*(1.-day);
  vec2 moon = q - vec2(.695*aspect, mix(.868, min(.882,horizon+.164),dusk));
  float d = length(moon);
  vec3 glow = mix(vec3(.98,.81,.53),vec3(1.,.9,.72),day);
  color += glow*(.18*exp(-d*11.) + .36*exp(-d*34.));
  float radius = mix(.032,.036,day);
  float disk = 1.-smoothstep(radius-.001,radius,d);
  color += vec3(1.,.46,.13) * dusk * .41 * exp(-d * 5.);
  color = mix(color,vec3(1.,.947,.782),disk);
  gl_FragColor = vec4(color, 1.);
}`;

function skyDome(scene: T.Scene) {
  const uniforms = { day: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, heading: { value: 0 }, horizon: { value: 0.67 } };
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    vertexShader: skyVertex, fragmentShader: skyFragment, uniforms, depthWrite: false, depthTest: false,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);
  return uniforms;
}

function mountainRing(inner: number, seed: number, height: number, tint: string) {
  const random = seeded(seed);
  const positions: number[] = [], shades: number[] = [], indices: number[] = [];
  const n = 420, c = new T.Color(), base = new T.Color(tint), ice = new T.Color('#adc2db');
  for (let i = 0; i <= n; i++) {
    const a = TAU * i / n;
    const ridge = 0.43 + 0.15 * Math.sin(a * 13 + seed) + 0.13 * Math.cos(a * 29) + 0.10 * Math.sin(a * 53) + random() * 0.10;
    const h = height * ridge;
    for (const [row, f] of [0, 0.57 + random() * 0.24, 1].entries()) {
      const r = inner + f * 13;
      positions.push(Math.sin(a) * r, f * (h + 0.4) - 0.4, Math.cos(a) * r);
      c.copy(base).lerp(ice, row === 2 ? 0.18 : f * 0.04);
      c.multiplyScalar(0.85 + random() * 0.3);
      shades.push(c.r, c.g, c.b);
      if (i > 0 && row < 2) {
        const k = i * 3 + row;
        indices.push(k-3,k,k+1, k-3,k+1,k-2);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  geo.setIndex(indices);
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }));
}

const seaVertex = `
varying vec3 wp;
varying vec4 mirrorCoords;
uniform mat4 mirrorMatrix;
void main(){
  wp = (modelMatrix * vec4(position,1.)).xyz;
  mirrorCoords = mirrorMatrix * vec4(wp,1.);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp,1.);
}`;
const seaFragment = `
uniform sampler2D reflection;
uniform vec3 engine;
uniform vec2 track;
uniform float t, day;
varying vec3 wp;
varying vec4 mirrorCoords;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .103, .0973));
  p3 += dot(p3,p3.yzx + 33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float n(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 v = wp.xz;
  // Cut the receding half of a viewing ray at the ridge. This works both when
  // looking out from the sleigh and when looking in from above the shoreline.
  if (length(v) > 84. && dot(v-cameraPosition.xz, v) > 0.) discard;
  vec2 axis = normalize(cameraPosition.xz + vec2(.01));
  vec2 p = vec2(dot(v, vec2(axis.y,-axis.x)),dot(v,axis));
  float a = n(p*vec2(.42,2.8)+vec2(t*.16,-t*.75));
  float b = n(p*vec2(.83,7.)+vec2(-t*.28,t*.66));
  float c = n(p*vec2(1.1,14.)+vec2(t*.46,t*.67));
  // Use distance along the ellipse, so the wake follows curves and crosses the seam.
  vec2 onTrack = v/track;
  float delta = atan(engine.x/track.x,engine.z/track.y)-atan(onTrack.x,onTrack.y);
  float behind = atan(sin(delta),cos(delta))*25.5;
  float away = abs(length(onTrack)-1.)*24.;
  float distanceFromWake = abs(away - (.46 + max(behind,0.)*.115));
  float contact = 1.-smoothstep(.68,2.2,engine.y);
  float wake = exp(-distanceFromWake*2.6)*smoothstep(-.5,1.,behind)*(1.-smoothstep(6.,16.,behind))*contact;
  float swells = sin(v.x*2.8 + v.y*0.8 + t*2.)*.034 + cos(p.y*2.3-t*1.3)*.032;
  float ripple = .58*a+.29*b+.13*c-.50 + swells + wake*(b-.51)*.68;
  vec2 uv = .5+.5*mirrorCoords.xy/mirrorCoords.w;
  uv += vec2(ripple*.032, ripple*.073 + .003*sin(6.*p.y+t));
  vec3 reflected = texture2D(reflection,clamp(uv,.002,.998)).rgb;
  float goldHour = pow(max(0.,4.*day*(1.-day)),2.);
  float depth = smoothstep(14.,35.,length(v*vec2(.82,1.04)));
  vec3 base = mix(vec3(.03,.211,.266), vec3(.014,.062,.141),depth);
  float shoal = n(v*.18)*.57+n(v*.47)*.24+n(v*1.6)*.19;
  base += day*vec3(.015,.24,.29);
  base += vec3(.005,.107,.114)*(1.-depth)*smoothstep(.3,.79,shoal);
  base = mix(base,vec3(.165,.155,.29),goldHour*.69);
  float highlights = smoothstep(.12,.30,ripple);
  float flicker = .15 + .079*a+.086*b;
  vec3 col = mix(base,reflected,vec3(flicker*.87,flicker*.86,flicker*.97));
  col += max(vec3(0.),reflected-.43)*.67;
  col += (.11*ripple+highlights*.052) * vec3(.57,.85,1.);
  col += wake * (0.05 + smoothstep(.41,.72,c)*.53) * vec3(.70,.91,1.);
  float path = 1.-smoothstep(0., .12,abs(uv.x-.695+ripple*.16));
  col += goldHour*path*vec3(.96,.48,.17)*(.065+highlights*.75);
  col += vec3(.47,.64,.87)*smoothstep(.276,.42,ripple)*.19;
  float haze = smoothstep(24.,78.,length(v));
  col = mix(col,mix(vec3(.12,.235,.388),vec3(.57,.77,.84),day),haze*.91);
  gl_FragColor = vec4(col,1.);
}`;

// Render the island from below the waterline to get moving reflections without duplicating assets.
export function fjord(scene: T.Scene, small: boolean) {
  const sky = skyDome(scene);
  const far = mountainRing(87, 72, 6.4, '#354d76');
  const near = mountainRing(73, 163, 3.1, '#223b62');
  const belt = distantShore();
  scene.add(far, near, belt.trees, belt.glow);
  const target = new T.WebGLRenderTarget(1, 1);
  const camera = new T.PerspectiveCamera();
  const waterline = [new T.Plane(new T.Vector3(0, 1, 0), 0)];
  const direction = new T.Vector3();
  const horizon = new T.Vector3();
  const noClipping: T.Plane[] = [];
  const uniforms = {
    reflection: { value: target.texture }, mirrorMatrix: { value: new T.Matrix4() },
    day: sky.day, t: sky.time,
    engine: { value: new T.Vector3() }, track: { value: new T.Vector2(RAIL_RADIUS.x, RAIL_RADIUS.z) },
  };
  const sea = new T.Mesh(new T.CircleGeometry(129, 112), new T.ShaderMaterial({ vertexShader: seaVertex, fragmentShader: seaFragment, uniforms }));
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  function mirror(renderer: T.WebGLRenderer, eye: T.PerspectiveCamera) {
    camera.copy(eye);
    camera.position.y *= -1;
    eye.getWorldDirection(direction);
    direction.y *= -1;
    camera.lookAt(direction.add(camera.position));
    camera.updateMatrixWorld();
    uniforms.mirrorMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    sea.visible = false;
    renderer.clippingPlanes = waterline;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clippingPlanes = noClipping;
    sea.visible = true;
  }
  return {
    sea, mirror,
    resize(w: number, h: number) {
      sky.aspect.value = w / h;
      const ratio = Math.min(0.7, (small ? 600 : 1024) / w);
      target.setSize(Math.ceil(w * ratio), Math.ceil(h * ratio));
    },
    update(t: number, day: number, eye: T.Camera, engine: T.Vector3) {
      uniforms.engine.value.copy(engine);
      belt.update(day);
      sky.day.value = day;
      sky.time.value = t;
      const dir = eye.getWorldDirection(direction);
      // Unwrap the heading so the aurora and star field don't jump at north.
      const delta = Math.atan2(dir.x, -dir.z) - sky.heading.value;
      sky.heading.value += Math.atan2(Math.sin(delta),Math.cos(delta));
      horizon.set(dir.x, 0, dir.z).normalize().multiplyScalar(73).project(eye);
      sky.horizon.value = T.MathUtils.clamp(0.5 + horizon.y / 2, 0.16, 0.88);
      far.material.color.setScalar(1 + day * 1.25);
      near.material.color.setScalar(1 + day * 1.55);
    },
  };
}
