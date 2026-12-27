/**
 * 圣诞版夜里的辉光：彩灯、树顶星、窗户、灯塔、驯鹿红鼻子这些自发光的东西亮起一圈光晕。
 * 只挑亮度超过阈值的像素发光（雪地、墙面在夜里都远低于阈值），强度跟着天黑程度从 0 涨上来；
 * 天没黑时直接走原来的渲染，不多花一点开销。手机端不建（调用方不传）。
 *
 * 走后期时色调映射挪到最后一步（OutputPass 读 renderer 的 toneMapping 和曝光，曝光仍由天空每帧调）。
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export const BLOOM = {
  /**
   * 天全黑时的光晕强度、扩散半径；发光阈值按像素最亮的那个颜色通道算（不是亮度）：
   * 红绿蓝彩灯颜色饱和、亮度低，按亮度算亮不起来；被路灯照亮的雪地三个通道都不高，正好压在阈值下。
   */
  strength: 0.42, radius: 0.15, threshold: 1.5, soft: 0.6,
  /** 进辉光前单个像素的亮度上限：灯塔灯头、海面月光反射这种特别亮的点不至于炸成一大团。 */
  maxValue: 2.3,
  /** night 低于 from 不开后期；到 full 时强度拉满。 */
  from: 0.12, full: 0.75,
  /** 光晕贴图按画布的几分之一算：糊一点反而柔和，也省一大半开销。 */
  scale: 0.5,
  /** 场景本身的多重采样数（走后期时画布自带的抗锯齿用不上了）。 */
  samples: 4,
} as const;

/**
 * 场景里偶尔有个别像素算出 NaN / 无穷大（直接画到屏幕上看不出来），进了浮点缓冲再被辉光一模糊会糊满整屏变黑。
 * 先过一遍：坏值归零，过亮的值压到上限（免得一颗火星闪出一大团光）。用位运算判断，驱动的快速数学优化不会把它省掉。
 */
const SANITIZE = {
  uniforms: { tDiffuse: { value: null }, maxValue: { value: BLOOM.maxValue as number } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float maxValue; varying vec2 vUv;
    float clean(float x) { return (floatBitsToUint(x) & 0x7f800000u) == 0x7f800000u ? 0.0 : clamp(x, 0.0, maxValue); }
    void main() { vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(clean(c.r), clean(c.g), clean(c.b), 1.0); }`,
};

export function createBloom(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: BLOOM.samples });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0, BLOOM.radius, BLOOM.threshold);
  const fullSize = bloom.setSize.bind(bloom);
  bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('luminance( texel.xyz )', 'max( max( texel.r, texel.g ), texel.b )');
  (bloom.highPassUniforms as Record<string, THREE.IUniform<number>>).smoothWidth.value = BLOOM.soft;
  bloom.setSize = (w: number, h: number) => fullSize(Math.max(1, Math.round(w * BLOOM.scale)), Math.max(1, Math.round(h * BLOOM.scale)));
  composer.addPass(new RenderPass(scene, camera));
  const sanitize = new ShaderPass(SANITIZE);
  composer.addPass(sanitize);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const size = new THREE.Vector2();
  let w = 0, h = 0, ratio = 0;
  /** 调试（?island-debug）：在控制台改 __xmasBloom 的数值即时看效果；direct=true 强制走原来的渲染。 */
  const tune = { strength: BLOOM.strength as number, radius: BLOOM.radius as number, threshold: BLOOM.threshold as number, maxValue: BLOOM.maxValue as number, direct: false, force: false };
  if (location.search.includes('island-debug')) Object.assign(window, { __xmasBloom: tune });

  return {
    /** 代替 renderer.render：night 0–1。 */
    render(night: number) {
      const k = tune.force ? 1 : THREE.MathUtils.smoothstep(night, BLOOM.from, BLOOM.full);
      if (k <= 0 || tune.direct) { renderer.render(scene, camera); return; }
      renderer.getSize(size);
      const pr = renderer.getPixelRatio(); // 帧率低时渲染循环会把像素比降到 1，这里跟着变
      if (size.x !== w || size.y !== h || pr !== ratio) {
        w = size.x; h = size.y; ratio = pr;
        composer.setPixelRatio(pr);
        composer.setSize(w, h);
      }
      bloom.strength = tune.strength * k;
      bloom.radius = tune.radius;
      bloom.threshold = tune.threshold;
      sanitize.uniforms.maxValue.value = tune.maxValue;
      composer.render();
    },
  };
}
export type Bloom = ReturnType<typeof createBloom>;
