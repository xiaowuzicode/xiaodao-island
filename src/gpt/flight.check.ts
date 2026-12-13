/** bun src/gpt/flight.check.ts — 只检查 3D 模型和飞行数据，不需要浏览器。 */
import * as T from 'three';
import { CIRCUIT_SECONDS, FLIGHT_SCALE, FORMATION, fly, placeCoach, placeDeer } from './flight';
import { attention } from './greeting';
import { reindeer } from './reindeer';
import { reins } from './reins';
import { santa } from './santa';

function checkSculpture(figure: T.Group, name: string, budget: number) {
  let bytes = 0, meshes = 0;
  figure.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const geo: T.BufferGeometry = o.geometry;
    meshes++;
    bytes += geo.index?.array.byteLength ?? 0;
    for (const attribute of Object.values(geo.attributes)) {
      bytes += attribute.array.byteLength;
      if (!attribute.array.every(Number.isFinite)) throw new Error(name + ' 模型出现无效顶点');
    }
    if (geo.getAttribute('color')?.count !== geo.getAttribute('position').count) {
      throw new Error(name + ' 模型缺少顶点色');
    }
  });
  if (!meshes || bytes > budget) throw new Error(name + ' 模型缓冲区超出预算或为空，字节数 ' + bytes);
}

// Keep the five animals and the driver under 12 MiB without reducing silhouette detail.
const MiB = 1024 * 1024;
const sled = new T.Group();
const driver = santa(sled);
const herd = FORMATION.map((_,i) => reindeer(false,i));
checkSculpture(sled, '圣诞老人', 3.5 * MiB);
checkSculpture(herd[0].root, '驯鹿', 1.7 * MiB);

function checkGreeting() {
  const face = attention();
  face.aim(new T.Vector3(-1,0,1).normalize(),1);
  if (face.update(0,'santa').yaw >= 0) throw new Error('视线没有转向左侧的访客');
  face.greet('santa');
  if (face.update(0.75,'santa').wave < 0.8) throw new Error('点击后没有挥手');
  if (face.update(0.8,'deer').wave) throw new Error('切换角色时重复触发打招呼');
  face.aim(new T.Vector3(0,0,-1),1);
  if (Math.abs(face.update(2,'deer').yaw) > 0.01) throw new Error('镜头绕到背面时没有回正');
}

function checkFlight() {
  const samples = 720;
  const team = new T.Group(), trace = reins(team);
  const strap = team.children[0];
  if (!(strap instanceof T.Mesh) || herd.length !== 5) throw new Error('雪橇编队缺少缰绳或驯鹿');
  const geo: T.BufferGeometry = strap.geometry;
  const deer = herd.map(d => d.root);
  team.add(sled,...deer);
  for (const actor of [sled,...deer]) actor.scale.setScalar(FLIGHT_SCALE);
  const start = fly(0,new T.Vector3()), end = fly(CIRCUIT_SECONDS,new T.Vector3());
  if (start.distanceTo(end) > 0.001) throw new Error('飞行轨道首尾没有闭合');
  const previous = start.clone();
  for (let i = 0; i <= samples; i++) {
    const t = i*CIRCUIT_SECONDS/samples;
    driver.update(t,null);
    placeCoach(sled,t);
    herd.forEach((d,j) => placeDeer(d.root,t,j,d.update(t,null)));
    trace(sled,driver.grip,deer);
    const stride = previous.distanceTo(sled.position);
    if (i && (stride < 0.16 || stride > 0.21)) throw new Error('雪橇飞行速度异常，采样点 ' + i);
    previous.copy(sled.position);
    if (!geo.attributes.position.array.every(Number.isFinite)) throw new Error('缰绳坐标异常，采样点 ' + i);
    // The harness runs from the coach to two pairs and finally to the leader.
    for (const [j,root] of deer.entries()) {
      if (root.position.y < 15 || root.position.y > 21) throw new Error('飞行高度异常，采样点 ' + i);
      const behind = j < 2 ? sled : deer[j-2];
      const gap = root.position.distanceTo(behind.position);
      if (gap < (j < 2 ? 3.9 : 2.8) || gap > (j < 2 ? 4.6 : 3.8)) {
        throw new Error('转弯时驯鹿间距异常，鹿 ' + j + '，采样点 ' + i);
      }
    }
  }
}

checkGreeting();
checkFlight();
console.log('[gpt-island] 角色几何、打招呼、飞行轨道、驯鹿编队和缰绳检查通过');
