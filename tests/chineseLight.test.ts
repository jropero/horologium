import { describe, it, expect } from 'vite-plus/test';
import { chineseLight, chineseSkyGradient } from '../components/ChineseScene';
import { WeatherCondition } from '../types';

const WEATHERS: WeatherCondition[] = [
  'clear',
  'partly-cloudy',
  'cloudy',
  'rain',
  'fog',
  'snow',
];
const WARMTHS = [0, 0.8, -0.8];
/** Every weather × season, at 0.1° steps of the sun from −14° to 20°. */
const STEPS = WEATHERS.flatMap(weather =>
  WARMTHS.flatMap(warmth =>
    Array.from({ length: 340 }, (_, i) => ({ weather, warmth, alt: -14 + i * 0.1 })),
  ),
);
const KEYS = ['paper', 'haze', 'wash', 'water', 'rim', 'stone'] as const;

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
/** Largest channel difference between two colours (0–255). */
const gap = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

/** Inputs at a sun altitude; sunrise and sunset happen at −0.833°. */
const input = (sunAltitude: number, weatherCond: WeatherCondition, warmth: number) => ({
  isDay: sunAltitude > -0.833,
  sunAltitude,
  weatherCond,
  aurora: false,
  warmth,
});

/** Colour of a CSS gradient at an offset (linear between its stops). */
const skyAt = (css: string, at: number) => {
  const stops = [...css.matchAll(/(#[0-9a-f]{6}) (\d+(?:\.\d+)?)%/g)].map(
    m => [rgb(m[1]), Number(m[2])] as const,
  );
  const i = stops.findIndex(([, o]) => o >= at);
  if (i <= 0) return stops[Math.max(0, i)][0];
  const [c0, o0] = stops[i - 1];
  const [c1, o1] = stops[i];
  return c0.map((v, k) => v + (c1[k] - v) * ((at - o0) / (o1 - o0)));
};

describe('chineseLight', () => {
  it('keeps the clear day, the golden hour and the indigo night', () => {
    expect(chineseLight(input(30, 'clear', 0)).paper).toBe('#ebe3cf');
    expect(chineseLight(input(2, 'clear', 0)).paper).toBe('#efd5b6');
    expect(chineseLight(input(-20, 'clear', 0)).paper).toBe('#1f2748');
    // Overcast skies never turn golden.
    expect(chineseLight(input(4, 'cloudy', 0)).paper).toBe('#dcdad1');
  });

  it('lights the lamps at sunset, not before', () => {
    expect(chineseLight(input(-0.5, 'clear', 0)).lit).toBe(false);
    expect(chineseLight(input(-1, 'clear', 0)).lit).toBe(true);
  });

  it('never jumps between two moments 0.1° apart', () => {
    for (const { weather, warmth, alt } of STEPS) {
      const a = chineseLight(input(alt, weather, warmth));
      const b = chineseLight(input(alt + 0.1, weather, warmth));
      for (const k of KEYS)
        expect(gap(rgb(a[k]), rgb(b[k])), `${weather} ${alt.toFixed(1)}° ${k}`).toBeLessThan(8);
    }
  });
});

describe('chineseSkyGradient', () => {
  it('keeps the clear day sky as it was', () => {
    expect(chineseSkyGradient(input(30, 'clear', 0))).toBe(
      'linear-gradient(to bottom, #cdcfc6 0%, #e0dccb 45%, #efe7d3 100%)',
    );
  });

  it('never jumps between two moments 0.1° apart', () => {
    for (const { weather, warmth, alt } of STEPS) {
      const a = chineseSkyGradient(input(alt, weather, warmth));
      const b = chineseSkyGradient(input(alt + 0.1, weather, warmth));
      for (const at of [0, 25, 50, 75, 100])
        expect(
          gap(skyAt(a, at), skyAt(b, at)),
          `${weather} ${alt.toFixed(1)}° @${at}%`,
        ).toBeLessThan(8);
    }
  });
});
