import { describe, it, expect } from 'vite-plus/test';
import {
  RIDGE_STEP,
  RidgeBox,
  crestAt,
  layeredRidge,
  ridgeOutline,
  ridgeX,
} from '../utils/layeredRidges';
import { SCENE_X0, SCENE_X1, seededRandom } from '../utils/sceneKit';

const BOX: RidgeBox = { top: 70, span: 1.14, peakLimit: 86, floor: 184 };

describe('layeredRidge', () => {
  it('is stable for a seed', () => {
    expect(layeredRidge(0.4, 1, BOX, seededRandom(7))).toEqual(
      layeredRidge(0.4, 1, BOX, seededRandom(7)),
    );
  });

  it('samples the whole width and stays inside the box', () => {
    for (let seed = 1; seed < 40; seed++) {
      const { ys } = layeredRidge((seed % 6) / 5, 1.5, BOX, seededRandom(seed));
      expect(ys).toHaveLength((SCENE_X1 - SCENE_X0) / RIDGE_STEP + 1);
      for (const y of ys) {
        expect(y).toBeGreaterThanOrEqual(BOX.peakLimit);
        expect(y).toBeLessThanOrEqual(BOX.floor);
      }
    }
  });

  it('puts farther ridges higher', () => {
    const base = (depth: number) => layeredRidge(depth, 1, BOX, seededRandom(3)).base;
    for (let i = 1; i <= 5; i++) expect(base(i / 5)).toBeGreaterThan(base((i - 1) / 5));
  });

  it('is exactly the pen when the options are neutral (Rome relies on it)', () => {
    for (let seed = 1; seed < 20; seed++) {
      const plain = layeredRidge(0.2, 1.1, BOX, seededRandom(seed));
      const neutral = layeredRidge(
        0.2,
        1.1,
        { ...BOX, ampScale: 1, freqScale: 1, sharpBoost: 0, calm: () => 1 },
        seededRandom(seed),
      );
      expect(neutral).toEqual(plain);
    }
  });

  it('makes more summits with freqScale and sharpBoost', () => {
    // Prominent summits: the highest point within ±3 samples, 2 units above both window ends.
    const summits = (box: RidgeBox, seed: number) => {
      const { ys } = layeredRidge(0, 1, box, seededRandom(seed));
      let n = 0;
      for (let k = 3; k < ys.length - 3; k++) {
        const win = ys.slice(k - 3, k + 4);
        if (ys[k] === Math.min(...win) && Math.min(ys[k - 3], ys[k + 3]) - ys[k] > 2) n++;
      }
      return n;
    };
    const total = (box: RidgeBox) =>
      Array.from({ length: 20 }, (_, i) => summits(box, i + 1)).reduce((a, b) => a + b, 0);
    expect(total({ ...BOX, freqScale: 2, sharpBoost: 0.6 })).toBeGreaterThan(total(BOX) * 1.4);
  });
});

describe('ridgeOutline and crestAt', () => {
  const { ys } = layeredRidge(0.6, 1, BOX, seededRandom(5));

  it('closes the outline down to the floor across the whole width', () => {
    const d = ridgeOutline(ys, 190);
    expect(d.startsWith(`M${SCENE_X0} 190`)).toBe(true);
    expect(d.endsWith(`L${SCENE_X1} 190Z`)).toBe(true);
    expect(d).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('follows the smooth crest: the midpoints between samples lie on it', () => {
    for (let k = 1; k < ys.length - 2; k++)
      expect(crestAt(ys, ridgeX(k + 0.5))).toBeCloseTo((ys[k] + ys[k + 1]) / 2, 6);
  });
});
