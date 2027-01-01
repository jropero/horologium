import { describe, it, expect } from 'vite-plus/test';
import {
  CHANNEL,
  TEMPLE_Y,
  TamilLandscape,
  TamilMonument,
  VIMANA,
  fullWidthLayers,
  generateTamilLandscape,
} from '../utils/tamilLandscape';
import { SCENE_X0, SCENE_X1 } from '../utils/sceneKit';
import { KURALS, getKuralOfDay } from '../utils/tirukkuralData';

const LANDS = [20819, 20820, 20833, 1, 99999999].map(generateTamilLandscape);

/** Absolute M/L/C paths only: numbers are x, y pairs. */
const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const xsOf = (d: string) => numbers(d).filter((_, i) => i % 2 === 0);
const ysOf = (d: string) => numbers(d).filter((_, i) => i % 2 === 1);
const span = (ns: number[]) => Math.max(...ns) - Math.min(...ns);
const monuments = (l: TamilLandscape) => [...l.temple, l.cloister, ...l.palms, l.pot];
const pathsOf = (m: TamilMonument) => [m.body, m.relief, m.detail, m.openings];
const find = (l: TamilLandscape, kind: string) => l.temple.find(m => m.kind === kind)!;

describe('generateTamilLandscape', () => {
  it('is stable for a day, keeps the temple and varies the rest', () => {
    expect(generateTamilLandscape(20819)).toEqual(LANDS[0]);
    for (const l of LANDS) {
      expect(l.temple).toEqual(LANDS[0].temple);
      expect(l.cloister).toEqual(LANDS[0].cloister);
    }
    expect(new Set(LANDS.map(l => l.rice)).size).toBe(LANDS.length);
  });

  it('never emits NaN or undefined in a path', () => {
    for (const l of LANDS) {
      const all = [
        ...monuments(l).flatMap(pathsOf),
        ...fullWidthLayers(l),
        l.shimmer,
        l.bunds,
        l.rice,
        l.egrets,
        l.tufts,
        l.sugarCane,
      ];
      expect(all.join(' ')).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('gives the tower its published proportions: 63.4 m high, 30.18 m wide', () => {
    const v = find(LANDS[0], 'vimana');
    const height = span([...ysOf(v.body), ...ysOf(find(LANDS[0], 'finial').body)]);
    // The base mouldings project 1.2 m on each side.
    expect(height / span(xsOf(v.body))).toBeCloseTo(VIMANA.height / (VIMANA.width + 2.4), 1);
  });

  it('keeps both gateways on the east (left) and lower than half the tower', () => {
    const rise = (kind: string) => span(ysOf(find(LANDS[0], kind).body));
    const left = (kind: string) => Math.min(...xsOf(find(LANDS[0], kind).body));
    expect(left('outerGate')).toBeLessThan(left('innerGate'));
    expect(left('innerGate')).toBeLessThan(left('halls'));
    expect(left('halls')).toBeLessThan(left('vimana'));
    expect(rise('outerGate')).toBeLessThan(rise('vimana') / 2);
    expect(rise('innerGate')).toBeLessThan(rise('outerGate'));
  });

  it('stands the temple on its ground line, north of the channel', () => {
    const standing = LANDS[0].temple.filter(m => m.kind !== 'finial');
    for (const m of standing) expect(Math.max(...ysOf(m.body))).toBeCloseTo(TEMPLE_Y, 1);
    expect(CHANNEL.top).toBeGreaterThan(TEMPLE_Y);
  });

  it('covers the whole visible width', () => {
    for (const d of LANDS.flatMap(fullWidthLayers)) {
      const xs = xsOf(d);
      expect(Math.min(...xs)).toBeLessThanOrEqual(SCENE_X0);
      expect(Math.max(...xs)).toBeGreaterThanOrEqual(SCENE_X1);
    }
  });
});

describe('Tirukkural of the day', () => {
  it('has unique numbers and two Tamil lines each', () => {
    expect(new Set(KURALS.map(k => k.number)).size).toBe(KURALS.length);
    for (const k of KURALS) {
      for (const line of k.lines) expect(line).toMatch(/^[஀-௿ ]+\.?$/);
    }
  });

  it('changes every day and never runs out, before 1970 included', () => {
    for (const d of [-40000, -1, 0, 20819]) {
      expect(getKuralOfDay(d)).toBeDefined();
      expect(getKuralOfDay(d)).not.toBe(getKuralOfDay(d + 1));
    }
  });
});
