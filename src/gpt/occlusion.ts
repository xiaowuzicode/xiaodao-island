import * as T from 'three';

export type Volume = [x: number, y: number, z: number, radius: number];

// Approximate the fraction of the sky hidden by each nearby rounded detail.
// Take the maximum because neighbouring locks of hair overlap substantially.
function cover(p: T.Vector3, n: T.Vector3, volumes: Volume[]) {
  let darkest = 0;
  for (let i = 0; i < volumes.length; i++) {
    const ball = volumes[i], r = ball[3];
    const x = ball[0]-p.x, y = ball[1]-p.y, z = ball[2]-p.z;
    const squared = (x*x + y*y + z*z)/(r*r);
    if (squared >= 6.25) continue;
    const facing = (x*n.x + y*n.y + z*n.z)/r;
    const blocked = Math.max(0, 0.87 + facing) * (1-squared/6.25) / Math.max(1, squared);
    darkest = Math.max(darkest, blocked);
  }
  return Math.min(0.70, darkest*0.55);
}

/** Bake soft contact shading in the rest pose, so fur and trim need no shadow pass in flight. */
export function contact(root: T.Group, volumes: Volume[]) {
  root.updateWorldMatrix(true,true);
  const inverse = root.matrixWorld.clone().invert();
  const relative = new T.Matrix4(), basis = new T.Matrix3();
  const p = new T.Vector3(), n = new T.Vector3();
  root.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return;
    const geo: T.BufferGeometry = obj.geometry;
    const {position, normal, color} = geo.attributes;
    if (!color) return;
    relative.multiplyMatrices(inverse, obj.matrixWorld);
    basis.getNormalMatrix(relative);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position,i).applyMatrix4(relative);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(basis);
      const k = cover(p,n,volumes);
      color.setXYZ(i, color.getX(i)*(1-k*0.87), color.getY(i)*(1-k), color.getZ(i)*(1-k));
    }
  });
}
