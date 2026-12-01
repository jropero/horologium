/*!
 * Derived from "Imaginary Horizons" © 2026 Cliff Pyles, MIT License
 * https://codepen.io/editor/cliffpyles/pen/01a20a70-36e1-70b0-803b-60f54959ea82
 */
import { RidgeBox, crestAt, layeredRidge, ridgeOutline } from './layeredRidges';
import { SCENE_X0, SCENE_X1, fmt, seededRandom } from './sceneKit';

/**
 * Hazy mountain backdrop of Rome's panoramic hero: six ridges fading into the
 * air, sometimes a lake below them, sometimes a line of cypresses and stone
 * pines. The ridges are the pen's layered terrain (utils/layeredRidges.ts,
 * shared with the Qinling of the Zhongguo hero). Coordinates are the 300×200
 * viewBox.
 */

export interface HorizonRidge {
  /** 0 = farthest, 1 = nearest. */
  depth: number;
  d: string;
}

export interface RomanHorizon {
  ridges: HorizonRidge[];
  /** y of the lake's shore line, or null on a dry day. */
  waterline: number | null;
  /** Tree silhouettes standing on `treeRidge`, or null. */
  trees: string | null;
  /** Index into `ridges` of the ridge the trees stand on (drawn right after it). */
  treeRidge: number;
}

export const RIDGE_COUNT = 6;
/** Where the ridges close when there is no lake (hidden behind the ground). */
export const HORIZON_FLOOR = 184;
/** No peak rises above this (the hour arc tops out at y 60). */
const PEAK_LIMIT = 86;
/** The pen's "land box": 0% maps here, 100% to the floor or the waterline. */
const LAND_TOP = 70;
const TAU = Math.PI * 2;

type Between = (a: number, b: number) => number;

/** The pen's land box for Rome: 0% at y 70, 100% at the floor (or the lake shore). */
const romanBox = (floor: number): RidgeBox => ({
  top: LAND_TOP,
  span: (floor - LAND_TOP) / 100,
  peakLimit: PEAK_LIMIT,
  floor,
  // Calmer above the instrument (x 104–196): a gentle dip in amplitude.
  calm: x => 1 - 0.4 * Math.exp(-(((x - 150) / 45) ** 2)),
});

/** Cypress: a narrow flame standing on (x, y). Returns the path and its width. */
const cypress = (x: number, y: number, h: number): [string, number] => {
  const w = h * 0.2;
  return [
    `M${fmt(x - w)} ${fmt(y)}Q${fmt(x - w * 1.1)} ${fmt(y - h * 0.6)} ${fmt(x)} ${fmt(y - h)}Q${fmt(x + w * 1.1)} ${fmt(y - h * 0.6)} ${fmt(x + w)} ${fmt(y)}Z`,
    w * 2,
  ];
};

/** Stone pine: a bare trunk under a flat umbrella crown. */
const stonePine = (x: number, y: number, h: number): [string, number] => {
  const w = h * 0.85;
  const top = y - h;
  const under = fmt(top + h * 0.3);
  return [
    `M${fmt(x - 0.15)} ${fmt(y)}L${fmt(x - 0.15)} ${under}L${fmt(x - w)} ${under}Q${fmt(x - w * 0.6)} ${fmt(top)} ${fmt(x)} ${fmt(top)}Q${fmt(x + w * 0.6)} ${fmt(top)} ${fmt(x + w)} ${under}L${fmt(x + 0.15)} ${under}L${fmt(x + 0.15)} ${fmt(y)}Z`,
    w * 2,
  ];
};

/** Cypresses and stone pines along a ridge, in stands that rise and thin out (the pen's slow wave). */
const treeline = (ys: number[], rand: () => number, between: Between): string | null => {
  const ridgeAt = (x: number) => crestAt(ys, x);
  const height = between(3.5, 8) * 0.7;
  const f1 = between(6, 18);
  const p1 = between(0, TAU);
  // One tree at x: its path and how far to step to the next one.
  const plant = (x: number, stand: number): [string, number] => {
    const h = height * (0.5 + 0.5 * stand) * between(0.55, 1);
    const isCypress = rand() < 0.65;
    const [tree, width] = (isCypress ? cypress : stonePine)(x, ridgeAt(x) + 0.6, h);
    return [tree, width + (isCypress ? between(0.2, 1.4) : between(0.4, 2.5))];
  };
  let d = '';
  for (let x = SCENE_X0; x < SCENE_X1;) {
    const stand = 0.5 + 0.5 * Math.sin(((x - SCENE_X0) / (SCENE_X1 - SCENE_X0)) * f1 + p1);
    const [tree, step] = stand < 0.3 ? ['', 3] : plant(x, stand);
    d += tree;
    x += step;
  }
  return d || null;
};

export const generateRomanHorizon = (seed: number): RomanHorizon => {
  const rand = seededRandom(seed * 31 + 11);
  const between: Between = (a, b) => a + rand() * (b - a);

  const rough = between(0.6, 1.2);
  const lake = rand() < 0.35;
  const waterline = lake ? Math.round(between(146, 152) * 10) / 10 : null;
  const floor = waterline ?? HORIZON_FLOOR;

  const box = romanBox(floor);
  const heights = Array.from(
    { length: RIDGE_COUNT },
    (_, i) => layeredRidge(i / (RIDGE_COUNT - 1), rough, box, rand).ys,
  );
  const ridges: HorizonRidge[] = heights.map((ys, i) => ({
    depth: i / (RIDGE_COUNT - 1),
    d: ridgeOutline(ys, floor),
  }));

  // Trees on the middle distance, where they show above the aqueduct deck.
  const treeRidge = 3;
  const trees = rand() < 0.45 ? treeline(heights[treeRidge], rand, between) : null;

  return { ridges, waterline, trees, treeRidge };
};
