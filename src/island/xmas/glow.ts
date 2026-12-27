/** 夜里会亮、会一闪一闪的小灯：白天只带一点点亮，天黑按 night 0–1 调亮，三组错开闪。 */
import * as THREE from 'three';

export class Twinkle {
  private readonly mats: { m: THREE.MeshStandardMaterial; phase: number }[] = [];
  private readonly cache = new Map<string, THREE.MeshStandardMaterial>();
  /** max：天全黑时的亮度；day：白天的底亮度。 */
  constructor(private readonly max = 4, private readonly day = 0.18) {}
  /** 同色同组共用一个材质；group 0–2 决定闪的相位。 */
  get(color: string, group = 0) {
    const key = `${color}|${group}`;
    let m = this.cache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: this.day, roughness: 0.35 });
      this.cache.set(key, m);
      this.mats.push({ m, phase: group * 2.1 });
    }
    return m;
  }
  update(t: number, night: number) {
    const lit = Math.max(0, night - 0.1) / 0.9;
    for (const { m, phase } of this.mats) m.emissiveIntensity = this.day + lit * this.max * (0.72 + 0.28 * Math.sin(t * 2.6 + phase));
  }
}
