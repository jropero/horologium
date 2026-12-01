/*!
 * Derived from "Imaginary Horizons" © 2026 Cliff Pyles, MIT License
 * https://codepen.io/editor/cliffpyles/pen/01a20a70-36e1-70b0-803b-60f54959ea82
 */
import { Rand, SCENE_X0, SCENE_X1, fmt } from './sceneKit';

/**
 * Layered ridges after the pen "Imaginary Horizons", shared by the heroes that
 * paint a range fading into the air: Rome's horizon backdrop
 * (utils/romanHorizon.ts) and the Qinling of the Zhongguo hero
 * (utils/chineseLandscape.ts). The pen's terrain is a peak wave with sharp
 * crests, two rolling waves and grit; the farther the ridge (depth 0), the
 * higher its base and the taller and sharper its peaks. It is sampled here in
 * TS because the pen's CSS `random()` / `@function` don't run in Android
 * WebView or Safari. Coordinates are the heroes' 300×200 viewBox.
 */

/** Sample spacing along x; samples run from SCENE_X0 to SCENE_X1 inclusive. */
export const RIDGE_STEP = 4;

/** Where a scene puts the pen's "land box" and how far its ridges may reach. */
export interface RidgeBox {
  /** y of the pen's 0% … */
  top: number;
  /** … and viewBox units per pen percent. */
  span: number;
  /** Crests are clamped to [peakLimit, floor]. */
  peakLimit: number;
  floor: number;
  /** Scales the pen's amplitudes (1 = the pen). */
  ampScale?: number;
  /** Scales the pen's frequencies: more, narrower peaks per ridge (1 = the pen). */
  freqScale?: number;
  /** 0–1: pushes the far ridges' crests toward the sharp peak wave (0 = the pen). */
  sharpBoost?: number;
  /** Amplitude factor along x, e.g. a calm band above an instrument. */
  calm?: (x: number) => number;
}

export interface LayeredRidge {
  /** Crest heights at `ridgeX(k)`. */
  ys: number[];
  /** y of the ridge's base line (the pen's per-ridge base). */
  base: number;
}

const TAU = Math.PI * 2;

/** x of the k-th sample (fractional k for the points between samples). */
export const ridgeX = (k: number) => SCENE_X0 + k * RIDGE_STEP;

/**
 * One ridge at `depth` (0 farthest … 1 nearest) on a day of roughness
 * `rough` (the pen rolls 0.6–1.5). Draws, in order: base, sharpness, three
 * frequencies, three phases, then one grit value per sample.
 */
export const layeredRidge = (
  depth: number,
  rough: number,
  box: RidgeBox,
  rand: Rand,
): LayeredRidge => {
  const between = (a: number, b: number) => a + rand() * (b - a);
  const base = 52 + depth * 36 + between(-3, 3);
  const amp = (18 - depth * 13) * rough * (box.ampScale ?? 1);
  const grit = 0.9 - depth * 0.6;
  const rolled = between(0.2, 1) * (1 - depth * 0.7);
  const sharp = rolled + (1 - rolled) * (box.sharpBoost ?? 0) * (1 - depth);
  const fs = box.freqScale ?? 1;
  const [f1, f2, f3] = [between(3, 8) * fs, between(9, 16) * fs, between(20, 36) * fs];
  const [p1, p2, p3] = [between(0, TAU), between(0, TAU), between(0, TAU)];
  const ys: number[] = [];
  for (let x = SCENE_X0; x <= SCENE_X1; x += RIDGE_STEP) {
    const t = (x - SCENE_X0) / (SCENE_X1 - SCENE_X0);
    const wave =
      sharp * (1 - Math.abs(Math.sin(t * f1 + p1))) +
      (1 - sharp) * (0.5 + 0.5 * Math.sin(t * f1 + p1)) +
      0.45 * Math.sin(t * f2 + p2) +
      0.18 * Math.sin(t * f3 + p3);
    const calm = box.calm ? box.calm(x) : 1;
    const pct = base - amp * calm * wave + (rand() * 2 - 1) * grit;
    ys.push(Math.min(box.floor, Math.max(box.peakLimit, box.top + pct * box.span)));
  }
  return { ys, base: box.top + base * box.span };
};

const midY = (ys: number[], k: number) => (ys[k] + ys[k + 1]) / 2;

/**
 * Closed outline of a ridge down to `floor`: quadratics through the midpoints
 * between samples, each sample the control point, so the crest reads as a
 * mountain rather than a polyline.
 */
export const ridgeOutline = (ys: number[], floor: number) => {
  let d = `M${SCENE_X0} ${fmt(floor)}L${SCENE_X0} ${fmt(ys[0])}L${fmt(ridgeX(0.5))} ${fmt(midY(ys, 0))}`;
  for (let k = 1; k < ys.length - 1; k++)
    d += `Q${fmt(ridgeX(k))} ${fmt(ys[k])} ${fmt(ridgeX(k + 0.5))} ${fmt(midY(ys, k))}`;
  return `${d}L${SCENE_X1} ${fmt(ys[ys.length - 1])}L${SCENE_X1} ${fmt(floor)}Z`;
};

/** Height of the smooth crest at x (the same quadratics as `ridgeOutline`). */
export const crestAt = (ys: number[], x: number) => {
  const k = Math.min(ys.length - 2, Math.max(1, Math.round((x - SCENE_X0) / RIDGE_STEP)));
  const u = Math.max(0, Math.min(1, (x - ridgeX(k - 0.5)) / RIDGE_STEP));
  const a = midY(ys, k - 1);
  const b = midY(ys, k);
  return (1 - u) ** 2 * a + 2 * u * (1 - u) * ys[k] + u ** 2 * b;
};
