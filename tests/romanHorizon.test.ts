import { describe, it, expect } from 'vite-plus/test';
import { HORIZON_FLOOR, RIDGE_COUNT, generateRomanHorizon } from '../utils/romanHorizon';
import { SCENE_X0, SCENE_X1 } from '../utils/sceneKit';

const SEEDS = Array.from({ length: 40 }, (_, i) => 20261101 + i * 37);

/** [x, y] pairs of a path made of M/L commands. */
const points = (d: string) => {
  const n = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
};

describe('generateRomanHorizon', () => {
  it('is stable for a seed and differs between days', () => {
    expect(generateRomanHorizon(20261127)).toEqual(generateRomanHorizon(20261127));
    const shapes = new Set(SEEDS.map(s => generateRomanHorizon(s).ridges[0].d));
    expect(shapes.size).toBe(SEEDS.length);
  });

  it('draws six ridges from far to near, each across the whole width', () => {
    for (const seed of SEEDS) {
      const { ridges, waterline } = generateRomanHorizon(seed);
      const floor = waterline ?? HORIZON_FLOOR;
      expect(ridges).toHaveLength(RIDGE_COUNT);
      ridges.forEach((r, i) => {
        expect(r.depth).toBeCloseTo(i / (RIDGE_COUNT - 1));
        expect(r.d).not.toMatch(/NaN|undefined|Infinity/);
        const pts = points(r.d);
        const xs = pts.map(p => p[0]);
        expect(Math.min(...xs)).toBeLessThanOrEqual(SCENE_X0);
        expect(Math.max(...xs)).toBeGreaterThanOrEqual(SCENE_X1);
        // Closed down to the floor (or the lake shore), never above the hour arc's top.
        expect(pts[0][1]).toBe(floor);
        expect(pts[pts.length - 1][1]).toBe(floor);
        for (const [, y] of pts) {
          expect(y).toBeGreaterThanOrEqual(60);
          expect(y).toBeLessThanOrEqual(floor);
        }
      });
    }
  });

  it('puts the nearer ridges lower on average', () => {
    for (const seed of SEEDS) {
      const means = generateRomanHorizon(seed).ridges.map(r => {
        const ys = points(r.d)
          .slice(1, -1)
          .map(p => p[1]);
        return ys.reduce((a, b) => a + b, 0) / ys.length;
      });
      for (let i = 1; i < means.length; i++) expect(means[i]).toBeGreaterThan(means[i - 1] - 2);
      expect(means[means.length - 1]).toBeGreaterThan(means[0] + 15);
    }
  });

  it('has a lake on some days and trees on others', () => {
    const all = SEEDS.map(generateRomanHorizon);
    const lakes = all.filter(h => h.waterline !== null);
    expect(lakes.length).toBeGreaterThan(0);
    expect(lakes.length).toBeLessThan(all.length);
    for (const h of lakes) {
      expect(h.waterline).toBeGreaterThanOrEqual(146);
      expect(h.waterline).toBeLessThanOrEqual(152);
    }
    const wooded = all.filter(h => h.trees);
    expect(wooded.length).toBeGreaterThan(0);
    expect(wooded.length).toBeLessThan(all.length);
    for (const h of wooded) expect(h.trees).not.toMatch(/NaN|undefined|Infinity/);
  });
});
