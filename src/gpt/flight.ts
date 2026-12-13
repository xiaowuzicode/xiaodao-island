import * as T from 'three';
import { TAU } from './workshop';

// The two pairs and the leader use the same local units as the coach and traces.
export const FORMATION = [[-0.73,3.05],[0.73,3.05],[-0.73,5.41],[0.73,5.41],[0,7.83]] as const;
export const CIRCUIT_SECONDS = 57;
export const FLIGHT_SCALE = 1.38;
const HEIGHT = 18.2;
const PHASE = -1.11;
const WAYPOINTS = 128;

// Travelling by arc length keeps the traces taut at both ends of the ellipse.
const path = new T.CatmullRomCurve3(Array.from({length:WAYPOINTS}, (_,i) => {
  const a = PHASE + TAU*i/WAYPOINTS;
  return new T.Vector3(25*Math.sin(a),HEIGHT+1.65*Math.sin(2*a+0.42)+0.48*Math.sin(5*a),-16.75*Math.cos(a));
}),true);
const secondsPerUnit = FLIGHT_SCALE*CIRCUIT_SECONDS/path.getLength();
const ahead = new T.Vector3();

export function fly(t: number, out: T.Vector3) {
  return path.getPointAt(T.MathUtils.euclideanModulo(t/CIRCUIT_SECONDS,1),out);
}

function follow(g: T.Group, t: number) {
  fly(t,g.position);
  g.lookAt(fly(t+0.07,ahead));
}

export function placeCoach(sled: T.Group, t: number) {
  follow(sled,t);
  sled.rotateZ(-0.075 + Math.sin(t*1.6)*0.023);
}

export function placeDeer(root: T.Group, t: number, index: number, stride: number) {
  const [side, distance] = FORMATION[index];
  follow(root,t + distance*secondsPerUnit);
  root.translateX(side*FLIGHT_SCALE);
  root.position.y += 0.114*Math.sin(stride);
  root.rotateX(0.045*Math.cos(stride));
}
