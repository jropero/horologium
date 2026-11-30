import { describe, it, expect } from 'vite-plus/test';
import {
  HORIZON_ANCHORS,
  HorizonInput,
  horizonDrift,
  horizonPalette,
  horizonTones,
  oklchToHex,
} from '../utils/romanHorizonPalette';

const SEED = 20261127;
const at = (sunAltitude: number, extra: Partial<HorizonInput> = {}) =>
  horizonTones({ sunAltitude, isMorning: true, weatherCond: 'clear', seed: SEED, ...extra });

describe('oklchToHex', () => {
  it('converts the OKLCH corners', () => {
    expect(oklchToHex([0, 0, 0])).toBe('#000000');
    expect(oklchToHex([1, 0, 0])).toBe('#ffffff');
    // sRGB red is oklch(0.628 0.2577 29.23).
    expect(oklchToHex([0.628, 0.2577, 29.23])).toBe('#ff0000');
  });
});

describe('horizonTones', () => {
  it('drifts the hue by at most ±10° per day', () => {
    for (let s = 20260101; s < 20260160; s++)
      expect(Math.abs(horizonDrift(s))).toBeLessThanOrEqual(10);
  });

  it('is the day light high up and the night light deep down', () => {
    const drift = horizonDrift(SEED);
    const day = at(30);
    const night = at(-20);
    for (const k of Object.keys(day) as (keyof typeof day)[]) {
      const [l, c, h] = HORIZON_ANCHORS.day[k];
      expect(day[k][0]).toBeCloseTo(l, 5);
      expect(day[k][1]).toBeCloseTo(c, 5);
      expect(day[k][2]).toBeCloseTo(h + drift, 5);
      expect(night[k][0]).toBeCloseTo(HORIZON_ANCHORS.night[k][0], 5);
    }
  });

  it('passes golden hour into dawn in the morning and dusk in the evening', () => {
    const dawn = at(-4, { isMorning: true });
    const dusk = at(-4, { isMorning: false });
    expect(dawn.skyZenith[0]).toBeCloseTo(HORIZON_ANCHORS.dawn.skyZenith[0], 5);
    expect(dusk.skyZenith[0]).toBeCloseTo(HORIZON_ANCHORS.dusk.skyZenith[0], 5);
    // At 0° the sky sits between golden and dawn.
    const l0 = at(0).skyHorizon[0];
    const ends = [HORIZON_ANCHORS.golden.skyHorizon[0], HORIZON_ANCHORS.dawn.skyHorizon[0]];
    expect(l0).toBeGreaterThanOrEqual(Math.min(...ends) - 1e-9);
    expect(l0).toBeLessThanOrEqual(Math.max(...ends) + 1e-9);
  });

  it('changes continuously with the sun', () => {
    for (let alt = -16; alt <= 16; alt += 0.25) {
      const a = at(alt).haze;
      const b = at(alt + 0.25).haze;
      expect(Math.abs(a[0] - b[0])).toBeLessThan(0.02);
      expect(Math.abs(a[1] - b[1])).toBeLessThan(0.01);
    }
  });

  it('takes the colour out of the light under rain and storm', () => {
    const clear = at(30);
    const storm = at(30, { weatherCond: 'storm' });
    const cloudy = at(30, { weatherCond: 'cloudy' });
    expect(storm.skyZenith[1]).toBeLessThan(cloudy.skyZenith[1]);
    expect(cloudy.skyZenith[1]).toBeLessThan(clear.skyZenith[1]);
    expect(storm.skyZenith[0]).toBeLessThan(clear.skyZenith[0]);
  });
});

describe('horizonPalette', () => {
  it('returns hex colours and drops the glow under an overcast sky', () => {
    const p = horizonPalette({
      sunAltitude: 30,
      isMorning: true,
      weatherCond: 'clear',
      seed: SEED,
    });
    for (const [k, v] of Object.entries(p))
      if (k !== 'glow') expect(v).toMatch(/^#[0-9a-f]{6}$/);
    expect(p.glow).toBe(1);
    expect(
      horizonPalette({ sunAltitude: 30, isMorning: true, weatherCond: 'rain', seed: SEED })
        .glow,
    ).toBe(0);
    expect(
      horizonPalette({ sunAltitude: -20, isMorning: true, weatherCond: 'clear', seed: SEED })
        .glow,
    ).toBeCloseTo(0.4);
  });
});
