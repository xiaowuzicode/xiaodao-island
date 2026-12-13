import * as T from 'three';
import { contact, type Volume } from './occlusion';
import type { Pose } from './greeting';
import { box, group, piece, star, TAU, type Parent } from './workshop';
import { bell, brass, enamel, eye, felt, fuse, gilt, hatWool, leaf, leather, oval, pearl, scarlet, sweep, wine, wool } from './sculpt';

const skin = '#f8b281', rose = '#e98165', peach = '#ffa384';
const shade = '#dfc8b3';
const lens = new T.TorusGeometry(0.145, 0.012, 8, 40);
const brim = new T.TorusGeometry(0.446,0.104,16,56);

function spectacles(head: Parent) {
  const frame = group(head,0,0.019,0);
  for (const s of [-1,1]) {
    const rim = piece(frame,lens,brass,s*0.184,0.01,0.464);
    rim.rotation.y = s*0.34;
    rim.scale.y = 0.88;
    sweep(frame,brass,[[s*0.323,0.025,0.417],[s*0.438,0.013,0.222],[s*0.451,0.018,0.025]],[0.012,0.014]);
    oval(frame,'#fff3b9',s*0.274,0.098,0.446,0.025,0.009,0.011).rotation.z=-s*0.60;
  }
  sweep(frame,brass,[[-0.048,0.035,0.516],[0,0.059,0.533],[0.048,0.035,0.516]],[0.012,0.013,0.012]);
  fuse(frame,gilt);
}

function eyes(head: Parent) {
  const eyes = group(head,0,0.063,0);
  for (const s of [-1,1]) {
    const x = s*0.177;
    oval(eyes,'#4e241d',x,0,0.419,0.061,0.081,0.038).rotation.y = 0.32*s;
    oval(eyes,eye,x,0.011,0.438,0.048,0.059,0.027).rotation.y = 0.32*s;
    oval(eyes,'#ffffff',x-0.015,0.036,0.463,0.017);
    oval(eyes,'#ffe5af',x+0.018,-0.012,0.462,0.0085);
  }
  fuse(eyes,enamel);
  return eyes;
}

function face(head: Parent) {
  const g = group(head);
  oval(g,skin,0,0.015,0,0.473,0.481,0.45);
  for (const s of [-1,1]) {
    oval(g,rose,0.451*s,-0.018,0,0.095,0.12,0.086);
    oval(g,skin,0.44*s,-0.042,0.05,0.089,0.106,0.066);
    oval(g,peach,0.237*s,-0.058,0.337,0.151,0.115,0.093);
    oval(g,'#f47f69',0.26*s,-0.065,0.412,0.078,0.046,0.025).rotation.y=0.48*s;
    sweep(g,pearl,[[s*0.069,0.177,0.432],[s*0.153,0.213,0.421],[s*0.237,0.194,0.38],[s*0.307,0.171,0.323]],
      [0.006,0.043,0.044,0.030,0.003],14);
  }
  oval(g,'#ee8364',0,-0.044,0.468,0.112,0.089,0.102);
  oval(g,'#ffb084',-0.020,-0.021,0.544,0.061,0.036,0.022);
  oval(g,'#fff0ce',-0.034,-0.008,0.563,0.019,0.009,0.009);
  fuse(g,felt);
  spectacles(head);
  return eyes(head);
}

function beard(head: Parent) {
  const g = group(head);
  oval(g,shade,0,-0.07,-0.17,0.505,0.43,0.40);
  oval(g,wool,0,-0.319,0.169,0.476,0.338,0.337);
  for (const s of [-1,1]) {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.348;
      oval(g, i % 3 === 0 ? wool : pearl,s*0.443*Math.cos(a*0.65),0.121-i*0.041,-0.036-0.36*Math.sin(a*0.65),
        0.107+0.017*Math.sin(i),0.142,0.13);
    }
    for (let i = 0; i < 5; i++) {
      const a = i*0.27;
      const t = 0.395 * Math.cos(a);
      oval(g, i%2 ? pearl : wool,s*t,-0.187-0.264*Math.sin(a),0.23+0.14*Math.sin(a),
        0.136,0.143+0.043*Math.sin(a),0.11).rotation.z = -s * (0.37-a*0.26);
    }
    // Swept sideburns curl inwards as they meet the beard.
    sweep(g,pearl,[[s*0.436,0.093,0.13],[s*0.423,-0.099,0.18],[s*0.379,-0.19,0.297],[s*0.302,-0.31,0.334]],
      [0.057,0.092,0.12,0.101,0.016],16);
    for (let j = 0; j < 3; j++) {
      const dx = s*(0.055+j*0.107);
      const drop = 0.686-j*0.071;
      sweep(g,j===1 ? wool : pearl,[[dx,-0.278,0.41],[dx*1.16,-0.39,0.429-j*0.027],[dx*0.9,-drop+0.068,0.381-j*0.029],[dx*0.53,-drop,0.32]],
        [0.03,0.094,0.102,0.076,0.006],14);
    }
  }
  oval(g,'#69192a',0,-0.212,0.505,0.117,0.079,0.026);
  oval(g,'#e0685e',0,-0.249,0.526,0.066,0.025,0.014);
  for (const s of [-1,1]) {
    sweep(g,pearl,[[s*0.004,-0.101,0.50],[s*0.091,-0.117,0.514],[s*0.185,-0.154,0.488],
      [s*0.294,-0.166,0.439],[s*0.385,-0.105,0.38]], [0.037,0.081,0.08,0.064,0.034,0.006],18);
  }
  fuse(g);
}

function cap(head: Parent) {
  const hat = group(head,0,0.324,0);
  hat.rotation.z = 0.067;
  const crown = group(hat);
  sweep(crown,scarlet,[[0,0,-0.01],[0,0.167,-0.013],[-0.084,0.372,-0.012],[-0.288,0.50,-0.027],
    [-0.472,0.442,-0.06],[-0.595,0.222,-0.08]],[0.456,0.445,0.391,0.328,0.243,0.177,0.126,0.025],40);
  const band = piece(crown,brim,pearl,0,0.008,0);
  band.rotation.x = Math.PI/2;
  band.scale.y = 0.977;
  for (let i = 0; i < 38; i++) {
    const a = i*TAU/38, x = Math.sin(a), z = Math.cos(a);
    oval(crown,i % 3 ? pearl : wool,0.454*x,0.008+0.009*Math.sin(a*6),0.443*z,0.099,0.104+0.011*Math.cos(8*a),0.091);
  }
  const pin = group(crown,0.332,0.048,0.39,0.57);
  for (const s of [-1,1]) oval(pin,leaf,0.073*s,0.04,0.042,0.045,0.12,0.029).rotation.z=-s*0.91;
  for (const x of [-0.041,0.03,0.008]) oval(pin,wine,x,x===0.008?0.014:-0.036,0.082,0.044);
  fuse(crown,hatWool);
  const pom = group(hat,-0.571,0.245,-0.077);
  oval(pom,pearl,0,-0.119,0,0.151);
  for (let j=0; j<10; j++) oval(pom,wool,0.102*Math.cos(j*2.4),-0.122+0.057*Math.sin(j),0.096*Math.sin(j*2.4),0.066);
  fuse(pom);
  return pom;
}

function coat(g: Parent) {
  const suit = group(g);
  oval(suit,scarlet,0,0.036,0,0.523,0.557,0.518);
  oval(suit,wine,0,-0.237,0.066,0.52,0.249,0.523);
  oval(suit,leather,0,-0.074,0.045,0.544,0.136,0.554);
  box(suit,brass,0,-0.062,0.594,0.243,0.168,0.057);
  box(suit,leather,0,-0.06,0.627,0.16,0.09,0.026);
  for (const y of [0.136,0.251,0.369]) bell(suit,0,y,0.533-0.36*y*y,0.052);
  for (const s of [-1,1]) {
    oval(suit,wine,0.288*s,-0.257,0.436,0.211,0.211,0.33);
    oval(suit,leather,0.283*s,-0.442,0.665,0.178,0.234,0.239);
    oval(suit,wool,0.286*s,-0.307,0.613,0.193,0.059,0.189);
  }
  fuse(suit);
  contact(suit,[[0,0.49,0.24,0.47],[0,-0.26,0.05,0.49],[0.29,-0.26,0.43,0.22],[-0.29,-0.26,0.43,0.22]]);
}

function arm(g: Parent, side: number) {
  const sleeve = group(g,side*0.426,0.299,0.031);
  oval(sleeve,scarlet,0,0,0,0.178,0.192,0.186);
  const reach = side > 0 ? 0.342 : 0.244;
  const forward = side > 0 ? 0.025 : 0.18;
  const elbow = group(sleeve,side*reach,-0.105,forward);
  sweep(sleeve,scarlet,[[0,0,0],[side*reach*0.55,-0.073,forward*0.54],[side*reach,-0.112,forward]],
    [0.17,0.17,0.153],16);
  oval(sleeve,wine,side*reach,-0.111,forward,0.158,0.158,0.156);
  fuse(sleeve);
  const mitten = group(elbow);
  oval(mitten,scarlet,0,0.194,0,0.157,0.265,0.156);
  oval(mitten,pearl,0,0.374,0,0.177,0.078,0.18);
  for (let i=0; i<12; i++) oval(mitten,wool,Math.sin(i*TAU/12)*0.139,0.37,Math.cos(i*TAU/12)*0.139,0.052,0.062,0.051);
  oval(mitten,leaf,0,0.55,0,0.139,0.187,0.113);
  oval(mitten,leaf,-side*0.119,0.521,0.02,0.084,0.109,0.083).rotation.z=side*0.54;
  star(mitten,0,0.55,0.111,0.073,brass);
  fuse(mitten);
  contact(mitten,[[0,0.184,0,0.158],[0,0.375,0,0.136],[0,0.542,0,0.13]]);
  return elbow;
}

function shadeBeard(head: T.Group) {
  const volumes: Volume[] = [
    [0,0.016,0,0.45],[0,-0.055,0.465,0.102],[0,-0.32,0.186,0.324],[0,0.385,0,0.43],
  ];
  for (const side of [-1,1]) {
    volumes.push(
      [0.23*side,-0.068,0.328,0.121], [0.33*side,-0.264,0.305,0.126],
      [0.08*side,-0.117,0.511,0.087], [0.18*side,-0.153,0.488,0.087], [0.258*side,-0.16,0.45,0.066],
      [0.06*side,-0.467,0.405,0.103], [0.16*side,-0.43,0.385,0.097], [0.276*side,-0.394,0.34,0.097],
    );
  }
  for (let i=0;i<18;i++) {
    const a = i*TAU/18;
    volumes.push([0.43*Math.sin(a),0.334+0.03*Math.sin(a),0.426*Math.cos(a),0.117]);
  }
  contact(head,volumes);
}

export function santa(root: Parent) {
  const g = group(root,0,1.567,0.395);
  coat(g);
  const head = group(g,0,0.801,0.051);
  beard(head);
  const blink = face(head);
  const pom = cap(head);
  shadeBeard(head);
  const wave = arm(g,1), hand = arm(g,-1);
  hand.rotation.x = 1.66;
  hand.rotation.z = -0.29;
  const grip = group(hand, 0,0.592,0.045);
  const mitten = group(wave,0,0.69,0.01);
  wave.rotation.order = 'ZXY';
  return {
    grip, mitten,
    update(t: number, pose: Pose | null) {
      const phase = t * 1.20;
      g.rotation.z = Math.sin(phase)*0.034;
      const bounce = pose ? pose.wave*Math.sin(pose.beat*4*Math.PI) : 0;
      const swing = T.MathUtils.smoothstep(Math.cos(phase), -0.12,0.51);
      const lift = pose ? Math.max(pose.wave,0.62 + 0.38*swing) : swing;
      head.rotation.y = (pose?.yaw ?? 0.29+0.40*lift) + Math.sin(t*1.64)*0.052;
      head.rotation.x = -(pose?.pitch ?? 0.08) + 0.048*Math.cos(t*2.7) + 0.139*bounce;
      head.rotation.z = -0.061*lift - 0.077*bounce;
      const close = Math.min(1,Math.abs((t+1.8)%3.46-1.73)/0.093);
      blink.scale.y = 0.067+0.933*T.MathUtils.smoothstep(close,0,1);
      pom.rotation.z = Math.sin(t*3.12)*0.44;
      wave.rotation.z = -0.62 - Math.sin(t*5.83)*0.32*lift + bounce*0.24;
      wave.rotation.x = 1.06-lift*0.91;
      wave.rotation.y = 0.58 + 0.14*Math.cos(t*4.3);
      hand.rotation.x = 1.69 + Math.sin(t*2.38)*0.048;
    },
  };
}
