/** World coordinates in metres. South (+z) faces the landing stage. */
export const GROUND = 2.4;
export const QUAY = { xRadius: 19.5, zRadius: 13.45, west: -11.35, east: -6.15 };
export const BRIDGE_Z = 4.25;
export const MILL = { x: 20.1, z: -0.53, base: 2.52, hub: 9.72, yaw: -0.30, reach: 6.05 };
export const CLOCK = { x: -3.48, z: -5.73 };
export const TREE = { x: 1.23, z: 0.61 };
export const RINK = { x: -14.05, z: 4.28, rx: 2.50, rz: 3.04, turn: -0.32 };
export const RAIL_RADIUS = { x: 28.35, z: 22.6 };
export const PIER = { x: 11.1, z: 10.67, turn: -0.22, length: 6.5 };
export const CAR_SPACING = 2.8;

export const MARKET = [
  { id: 'chestnuts', name: '烤栗子', x: -4.00, z: 6.08, turn: 0.24, color: '#ab4720' },
  { id: 'tanghulu', name: '冰糖葫芦', x: -0.12, z: 6.91, turn: 0.09, color: '#c82835' },
  { id: 'waffles', name: '荷兰华夫饼', x: 3.80, z: 7.00, turn: -0.02, color: '#1b655c' },
  { id: 'cocoa', name: '热巧克力', x: 7.74, z: 6.52, turn: -0.19, color: '#b12c39' },
  { id: 'gifts', name: '圣诞礼物', x: 11.53, z: 5.32, turn: -0.43, color: '#265878' },
] as const;

export type Stall = typeof MARKET[number];

export function landDepth(x: number) {
  return QUAY.zRadius * Math.sqrt(Math.max(0, 1 - (x / QUAY.xRadius) ** 2));
}

export function onQuay(x: number, z: number) {
  return Math.abs(z) < landDepth(x) && (x <= QUAY.west || x >= QUAY.east);
}
