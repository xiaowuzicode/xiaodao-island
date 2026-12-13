/**
 * A forty-second trip through the same working town. Each cut is on a 100 BPM
 * bar boundary; independently staged train and sleigh clocks make it replayable.
 */
import * as T from 'three';
import type { createTrain } from './rail';
import type { createSleigh } from './sleigh';
import { windowCamera } from './tour';
import { STATION, stationPoint } from './station';
import { MARKET, MILL } from './layout';

export const DURATION = 40;
const cuts = [0, 4.8, 7.2, 9.6, 12, 16.8, 19.2, 21.6, 26.4, 28.8, 33.6, DURATION];
const candy = MARKET.find(s => s.id === 'tanghulu')!;
type Train = ReturnType<typeof createTrain>;
type Team = ReturnType<typeof createSleigh>;

function compose(eye: T.PerspectiveCamera, target: T.Vector3, distance: number, az: number, tilt: number, zoom = 1) {
  const radius = distance * Math.cos(tilt);
  eye.position.set(Math.sin(az) * radius, Math.sin(tilt) * distance, Math.cos(az) * radius).add(target);
  eye.lookAt(target);
  eye.zoom = zoom;
  eye.updateProjectionMatrix();
  eye.updateMatrixWorld();
}

/** Set the actors first, then take their world coordinates as camera anchors. */
export function filmTime(t: number) {
  t = T.MathUtils.clamp(t, 0, DURATION - 0.0001);
  const shot = cuts.findIndex(end => end > t) - 1;
  const local = t - cuts[shot];
  const u = local / (cuts[shot+1] - cuts[shot]);
  const day = 1 - T.MathUtils.smoothstep(t, 7.2, 27.4);
  const trainTimes = [0.25, 57.61, 60.01, 62.41, 69.95, 74.75, 77.15, 79.55, 65.25, 67.65, 62.11];
  const trainTime = trainTimes[shot] + local;
  const flightTime = shot >= 9 ? t - 29.1 : 25 + t;
  return { shot, u, day, trainTime, flightTime, inCarriage: shot === 4 || shot === 8 };
}

function seaRun(eye: T.PerspectiveCamera, engine: T.Group, u: number) {
  const p = engine.position.clone();
  const a = engine.rotation.y;
  p.x -= 2.65 * Math.cos(a);
  p.y += 1.08;
  p.z += 2.65 * Math.sin(a);
  compose(eye, p, 16.8 + u * 8, 0.54 - u * 0.12, 0.036 + 0.079 * u);
}

function townShot(eye: T.PerspectiveCamera, shot: number, u: number) {
  switch (shot) {
    case 1: {
      const clock = stationPoint(-2.81,2.19,0.77);
      compose(eye, clock, 4.25 + 2.2 * u, STATION.yaw + 0.54 - 0.19*u, -0.06 + 0.10*u);
      break;
    }
    case 2:
      compose(eye,new T.Vector3(2.5+u*1.5,4.51,6.2),21-u*2.3,-0.42+0.21*u,0.20);
      break;
    case 3:
      compose(eye,new T.Vector3(candy.x-0.22+0.23*u,4.23-0.11*u,candy.z+0.85),7.26-u*1.64,0.23-u*0.34,0.113);
      break;
    case 5:
      compose(eye,new T.Vector3(-8.98+u*0.6,2.51,4.32),11.8-u*1.96,0.061-0.16*u,0.082+u*0.071);
      break;
    case 6:
      compose(eye,new T.Vector3(-14.01,3.10,4.52),10.0+u*0.46,0.31-u*0.29,0.495-u*0.056);
      break;
    case 7:
      compose(eye,new T.Vector3(MILL.x-1.7,9.46,MILL.z),37+u*3.3,0.31+u*0.38,0.184+0.14*u);
      break;
  }
}

export function filmCamera(eye: T.PerspectiveCamera, frame: ReturnType<typeof filmTime>, train: Train, sleigh: Team) {
  const { u,shot } = frame;
  if (frame.inCarriage) {
    windowCamera(eye,train.coach,shot === 4 ? 0.26 - 0.12*u : 0.10 + u*0.03);
    return;
  }
  if (shot === 0) {
    seaRun(eye,train.engine,u);
  } else if (shot === 9) {
    const center = sleigh.center;
    compose(eye,center,24 + u*4.9,Math.atan2(center.x,center.z)-0.83+u*0.32,0.21+u*0.17);
  } else if (shot === 10) {
    const ease = 1 - (1-u)**2;
    compose(eye,new T.Vector3(0,7.5-2.61*ease,1),59+20*ease,-0.21+0.4*ease,0.235+0.081*ease);
  } else townShot(eye,shot,u);
  if (eye.aspect < 1) {
    // Let the important part of the action fill the portrait frame, keeping the full ring for the finale.
    const framing = [0.71,1,1.24,0.75,1,1,1,1,1,0.78,0.71];
    eye.zoom *= framing[shot];
    eye.updateProjectionMatrix();
  }
}
