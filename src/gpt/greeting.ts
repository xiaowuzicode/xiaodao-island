import * as T from 'three';
import { lit, star } from './workshop';

const HELLO_SECONDS = 1.45;

export interface Pose { yaw: number; pitch: number; beat: number; wave: number }

export function attention() {
  const pose: Pose = { yaw: 0.69, pitch: 0.10, beat: 0, wave: 0 };
  let greeted = '', started = 0, clock = 0;
  return {
    aim(facing: T.Vector3, dt: number) {
      // Look forward when a visitor goes behind the team. Don't turn the neck through 180°.
      const track = T.MathUtils.smoothstep(facing.z,-0.84,0.16);
      const yaw = T.MathUtils.clamp(Math.atan2(facing.x,facing.z),-0.96,0.96);
      pose.yaw = T.MathUtils.damp(pose.yaw, yaw*track*0.94, 6, dt);
      pose.pitch = T.MathUtils.damp(pose.pitch, Math.min(0.34, facing.y*0.58)*track, 5, dt);
    },
    greet(key: string) {
      started = clock;
      greeted = key;
    },
    update(t: number, focus: string) {
      clock = t;
      if (greeted !== focus) greeted = '';
      const u = greeted ? T.MathUtils.clamp((t-started)/HELLO_SECONDS,0,1) : 0;
      pose.beat = u;
      pose.wave = u === 1 ? 0 : Math.sin(Math.PI*u);
      return pose;
    },
  };
}

/** A tap on a character sends a few gold stars out from the glove or antlers. */
export function greetingStars(cluster: T.Group) {
  cluster.visible = false;
  const stars = Array.from({length:7}, (_,i) => {
    const spark = star(cluster,0,0,0,1,lit(i%3 ? '#ffdb75':'#fff4ce'));
    spark.raycast = () => {};
    return spark;
  });
  return (pose: Pose, anchor: T.Group) => {
    cluster.visible = pose.wave > 0;
    if (!cluster.visible) return;
    anchor.getWorldPosition(cluster.position);
    stars.forEach((spark,i) => {
      const u = T.MathUtils.clamp(pose.beat*1.37-i*0.06,0,1), a = (i-3)*0.49;
      const size = Math.sin(Math.PI*u)*(0.054+0.019*(i%3));
      spark.position.set(Math.sin(a)*(0.19+0.71*u),0.12+Math.cos(a)*u+0.34*u,0.21+0.12*Math.sin(i));
      spark.rotation.z = u*3.2+i;
      spark.scale.setScalar(size);
    });
  };
}
