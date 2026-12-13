import * as T from 'three';

const spans = 12;
const sides = 5;
const segmentsPerSide = 4;
const vertexCount = (spans+1)*sides;
const down = new T.Vector3(0,-1,0);

/** Two leather traces, from the glove over the rail to the team. Eight sagging
 * segments share one indexed geometry. Endpoints come from the animated joints. */
export function reins(team: T.Group) {
  const position = new T.BufferAttribute(new Float32Array(2*segmentsPerSide*vertexCount*3),3);
  const geometry = new T.BufferGeometry(), triangles: number[] = [];
  geometry.setAttribute('position',position);
  for (let n = 0; n < 2*segmentsPerSide; n++) {
    for (let i = 0; i < spans; i++) for (let j = 0; j < sides; j++) {
      const a = n*vertexCount + i*sides + j;
      const b = n*vertexCount + i*sides + (j+1)%sides;
      triangles.push(a,b,a+sides, b,b+sides,a+sides);
    }
  }
  geometry.setIndex(triangles);
  const material = new T.MeshBasicMaterial({ color:'#d59445',side:T.DoubleSide });
  const mesh = new T.Mesh(geometry,material);
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  team.add(mesh);
  const tangent = new T.Vector3(), lateral = new T.Vector3(), normal = new T.Vector3();
  const p = new T.Vector3(), v = new T.Vector3();

  function trace(id: number, a: T.Vector3, b: T.Vector3, sag: number) {
    tangent.subVectors(b,a).normalize();
    lateral.crossVectors(tangent,down).normalize();
    normal.crossVectors(lateral,tangent).normalize();
    for (let i = 0; i <= spans; i++) {
      const u = i/spans;
      p.lerpVectors(a,b,u);
      p.y -= sag * 4 * u * (1-u);
      for (let j = 0; j < sides; j++) {
        const k = Math.PI * 2 * j / sides;
        v.copy(p).addScaledVector(normal,0.015*Math.sin(k)).addScaledVector(lateral,0.017*Math.cos(k));
        position.setXYZ(id*vertexCount+i*sides+j,v.x,v.y,v.z);
      }
    }
  }

  const hand = new T.Vector3(), lip = new T.Vector3(), rear = new T.Vector3(), front = new T.Vector3(), lead = new T.Vector3();
  return (sled: T.Group, grip: T.Group, deer: T.Group[]) => {
    grip.getWorldPosition(hand);
    for (const i of [0,1]) {
      const s = i ? 1 : -1;
      sled.localToWorld(lip.set(s*0.42,1.53,1.44));
      deer[i].localToWorld(rear.set(s*0.353,1.082,0.16));
      deer[i+2].localToWorld(front.set(s*0.353,1.082,0.16));
      deer[4].localToWorld(lead.set(s*0.353,1.082,0.16));
      const n = i*segmentsPerSide;
      trace(n,hand,lip,0.023);
      trace(n+1,lip,rear,0.13);
      trace(n+2,rear,front,0.115);
      trace(n+3,front,lead,0.127);
    }
    position.needsUpdate = true;
  };
}
