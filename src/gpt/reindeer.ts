/** Five harnessed reindeer. Local +z is forward, joints rotate about local x. */
import * as T from 'three';
import { contact } from './occlusion';
import type { Pose } from './greeting';
import { drum, glow, group, piece, type Parent } from './workshop';
import { bell, brass, enamel, eye, fuse, gilt, leather, oval, scarlet, sweep, wine, wool } from './sculpt';

const cinnamon = '#ac5c31', caramel = '#c97c44', velvet = '#733922', cream = '#ffe1ad';
const nearWhite = '#fff4dd', hoof = '#44202a';
// One shared phase drives hoof contacts, head bob and the rise of the harness.
const STRIDE_RATE = 4.63;
const PAIR_OFFSET = 1.48;

function antler(head: Parent, s: number) {
  const b = group(head, s * 0.111,0.201,-0.061);
  b.rotation.y = s * 0.16;
  const honey = '#d69658';
  sweep(b, honey, [[0,0,0],[0.081*s,0.133,-0.059],[0.212*s,0.254,-0.144],
    [0.311*s,0.392,-0.201],[0.373*s,0.563,-0.174]], [0.056,0.045,0.040,0.031,0.023,0.011],12);
  sweep(b, honey, [[0.046*s,0.101,-0.043],[0.068*s,0.211,0.016],[0.055*s,0.319,0.097]],
    [0.038,0.027,0.019,0.002],12);
  sweep(b, honey, [[0.176*s,0.225,-0.12],[0.193*s,0.36,-0.051],[0.148*s,0.483,0.019]],
    [0.037,0.032,0.017,0.002],12);
  sweep(b, honey, [[0.294*s,0.375,-0.185],[0.406*s,0.451,-0.254],[0.477*s,0.561,-0.29]],
    [0.03,0.018,0.002],12);
  oval(b,'#bf8141',0,0,0,0.068,0.052,0.059);
}

function ear(head: Parent, side: number) {
  const g = group(head,0.206*side,0.122,-0.10);
  const outer = oval(g,cinnamon,side*0.095,0.07,-0.014,0.083,0.182,0.073);
  outer.rotation.z = -side*0.94;
  const inner = oval(g,'#f4ad87',side*0.108,0.085,0.026,0.053,0.119,0.043);
  inner.rotation.z = -side*0.94;
  fuse(g);
  return g;
}

function muzzle(g: Parent, lead: boolean) {
  oval(g,cream,0,-0.088,0.218,0.218,0.151,0.199);
  oval(g,wool,0,-0.158,0.263,0.157,0.083,0.143);
  for (const s of [-1,1]) {
    sweep(g,leather,[[0,-0.154,0.404],[s*0.055,-0.163,0.398],[s*0.099,-0.143,0.372]],[0.008,0.01,0.004],8);
    oval(g,'#c77851',s*0.115,-0.103,0.365,0.008);
    oval(g,'#c77851',s*0.139,-0.128,0.349,0.008);
  }
  const button = group(g);
  const color = lead ? '#ff2520' : '#372029';
  oval(button,color,0,-0.035,0.396,lead ? 0.119:0.085,lead ? 0.105:0.068,lead ? 0.115:0.077);
  oval(button,lead ? '#ffdbca' : '#e4cbb0',0.031,0.002,lead?0.492:0.452,0.023,0.014,0.013);
  fuse(button,enamel);
  if (lead) glow(g,0,-0.037,0.52,0.54,'#ff3013');
}

function expression(head: Parent, fur: string, lead: boolean) {
  const face = group(head);
  oval(face,fur,0,0,0,0.295,0.292,0.309);
  oval(face,caramel,0,0.003,0.109,0.277,0.258,0.243);
  const pupils = group(head,0,0.044,0);
  for (const s of [-1,1]) {
    const x = s*0.177;
    const orbit = group(pupils,x,0,0.229,s*0.57);
    oval(orbit,'#673525',0,0,0.017,0.074,0.095,0.044);
    oval(orbit,eye,0,0,0.038,0.065,0.082,0.045);
    oval(orbit,'#ffffff',-0.019,0.031,0.079,0.017);
    oval(orbit,'#f6d7a1',0.023,-0.021,0.080,0.008);
    oval(face,'#f79a76',s*0.235,-0.046,0.183,0.044,0.024,0.029).rotation.y=s*0.62;
    sweep(face,velvet,[[s*0.136,0.151,0.237],[s*0.174,0.163,0.204],[s*0.218,0.146,0.166]],[0.005,0.016,0.004]);
    antler(face,s);
  }
  fuse(pupils,enamel);
  for (let i=-1;i<=1;i++) {
    oval(face,velvet,i*0.053,0.26,0.053,0.053,0.093,0.104).rotation.z = i*0.35+0.73;
  }
  muzzle(face,lead);
  fuse(face);
  return pupils;
}

function torso(root: Parent, fur: string) {
  const g = group(root);
  oval(g,fur,0,1.044,-0.062,0.323,0.366,0.656);
  oval(g,caramel,0,1.031,0.227,0.32,0.383,0.357);
  oval(g,'#e8ac76',0,0.904,0.018,0.269,0.238,0.486);
  sweep(g,fur,[[0,1.059,0.25],[0,1.264,0.376],[0,1.589,0.531],[0,1.74,0.624]],
    [0.302,0.277,0.201,0.159,0.146],21);
  oval(g,cream,0,1.249,0.522,0.206,0.29,0.132).rotation.x = 0.43;
  for (let i = -1; i <= 1; i++) {
    oval(g,nearWhite,i*0.107,1.157+Math.abs(i)*0.032,0.553,0.09,0.163,0.078).rotation.x = 0.36;
  }
  for (const s of [-1,1]) {
    oval(g,fur,0.149*s,1.073,-0.365,0.183,0.288,0.265);
    for (const [z,y,r] of [[-0.303,1.171,0.05],[-0.457,1.158,0.032],[-0.381,1.24,0.036],[-0.235,1.243,0.025]]) {
      oval(g,cream,s * (y > 1.20 ? 0.283 : 0.31),y,z,0.016,r*0.74,r);
    }
  }
  oval(g,wool,0,1.187,-0.652,0.105,0.087,0.166).rotation.x=0.47;
  fuse(g);
}

function harness(root: Parent, lead: boolean) {
  const g = group(root);
  const collar = group(g,0,1.419,0.458);
  collar.rotation.x = 0.44;
  const color = lead ? scarlet : wine;
  for (const s of [-1,1]) {
    sweep(g,leather,[[s*0.176,1.365,0.544],[s*0.29,1.211,0.328],
      [s*0.338,1.051,0.146],[s*0.301,0.947,-0.167]], [0.037,0.048,0.028]);
    oval(g,brass,s*0.34,1.083,0.156,0.038,0.075,0.072);
    oval(g,leather,s*0.368,1.083,0.156,0.023,0.042,0.042);
    const y = 0.065*s;
    const strip = piece(collar,new T.TorusGeometry(0.223,0.018,7,24),brass,0,y,0);
    strip.rotation.x=Math.PI/2;
  }
  drum(collar,color,0,0,0,0.242,0.13,0.913,28);
  for (const a of [-1.16,-0.62,0,0.62,1.16]) {
    bell(collar,Math.sin(a)*0.243,-0.064,Math.cos(a)*0.24,a===0?0.062:0.038);
  }
  fuse(g,gilt);
}

function leg(root: Parent, side: number, front: boolean, fur: string) {
  const upper = group(root,side*0.177,0.969,front?0.285:-0.377);
  oval(upper,fur,0,-0.063,0,0.122,0.242,0.132);
  sweep(upper,fur,[[0,-0.07,0],[0,-0.229,front?0.02:-0.053],[0,-0.434,0]],
    [0.098,0.086,0.060,0.054]);
  oval(upper,caramel,0,-0.416,0,0.069,0.077,0.071);
  fuse(upper);
  const shin = group(upper,0,-0.421,0);
  sweep(shin,caramel,[[0,0,0],[0,-0.179,-0.011],[0,-0.379,0.008]],[0.057,0.044,0.061]);
  oval(shin,cream,0,-0.312,0,0.061,0.071,0.062);
  oval(shin,hoof,0,-0.405,0.026,0.071,0.071,0.096);
  oval(shin,leather,0,-0.441,0.036,0.074,0.039,0.091);
  fuse(shin);
  return { upper, shin, offset: side*0.38, front };
}

export function reindeer(lead: boolean, index: number) {
  const root = new T.Group();
  const fur = ['#935236','#bd7342','#a25128','#a86640',cinnamon][index];
  torso(root,fur);
  harness(root,lead);
  const head = group(root,0,1.763,0.648);
  const eyes = expression(head,fur,lead);
  const ears = [-1,1].map(s => ear(head,s));
  contact(head,[[0,0,0,0.288],[0,-0.088,0.228,0.175],[0,-0.041,0.394,lead?0.108:0.071],
    [-0.183,0.044,0.249,0.064],[0.183,0.044,0.249,0.064]]);
  contact(root,[[0,1.763,0.648,0.302],[0,1.408,0.455,0.235],[0,1.048,0.241,0.308],
    [0,1.04,-0.065,0.34], [0,1.073,-0.375,0.297], [0,1.238,0.47,0.223]]);
  const legs = [-1,1].flatMap(s => [leg(root,s,true,fur),leg(root,s,false,fur)]);
  return {
    root, brow: group(head,0,0.56,0),
    update(time: number, pose: Pose | null) {
      const phase = time*STRIDE_RATE + index*PAIR_OFFSET;
      const nod = pose ? Math.sin(4*Math.PI*pose.beat)*pose.wave : 0;
      head.rotation.x = -(pose?.pitch ?? 0.043) + 0.065*Math.sin(phase + 0.64) + nod*0.25;
      head.rotation.y = 0.09*Math.sin(time*1.51+index) + (pose ? pose.yaw*0.91 : 0);
      eyes.scale.y = 0.051 + 0.949 * T.MathUtils.smoothstep(Math.abs((time+index*0.57)%3.78-1.44),0,0.095);
      ears.forEach((ear, i) => ear.rotation.x = 0.13*Math.sin(phase*0.52+i) + nod*0.5);
      for (const { upper, shin, offset, front } of legs) {
        const angle = phase + offset + (front ? 0 : 0.6);
        const swing = Math.cos(angle);
        const fold = 0.5 + 0.5*Math.sin(angle - 0.49);
        upper.rotation.x = (front ? -1 : 1) * (0.47 + 0.77*swing);
        shin.rotation.x = (front ? 1 : -1) * (0.26 + (front ? 1.08 : 0.88)*fold);
        upper.rotation.z = Math.sin(angle) * 0.055 + offset * 0.19;
      }
      return phase;
    },
  };
}
