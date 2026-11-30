/*!
 * Derived from "Imaginary Horizons" © 2026 Cliff Pyles, MIT License
 * https://codepen.io/editor/cliffpyles/pen/01a20a70-36e1-70b0-803b-60f54959ea82
 */
import { WeatherCondition } from '../types';
import { seededRandom } from './sceneKit';

/**
 * Light of the horizon backdrop behind Rome's panoramic hero (sky gradient,
 * hazy ridges, lake). The pen paints one of five fixed lights; here they are
 * anchors blended by the real sun altitude, then dulled by the weather.
 * Colours are worked in OKLCH and returned as `#rrggbb` so CSS can transition
 * them.
 */

/** Lightness 0–1, chroma, hue in degrees. */
export type Oklch = [number, number, number];

export type HorizonTone =
  | 'skyZenith'
  | 'skyMiddle'
  | 'skyHorizon'
  | 'haze'
  | 'landNear'
  | 'orbGlow';

type Anchor = Record<HorizonTone, Oklch>;
type AnchorName = 'dawn' | 'day' | 'golden' | 'dusk' | 'night';

/** The pen's five lights. */
export const HORIZON_ANCHORS: Record<AnchorName, Anchor> = {
  dawn: {
    skyZenith: [0.36, 0.07, 280],
    skyMiddle: [0.62, 0.1, 335],
    skyHorizon: [0.86, 0.09, 65],
    haze: [0.7, 0.07, 330],
    landNear: [0.24, 0.05, 300],
    orbGlow: [0.85, 0.13, 55],
  },
  day: {
    skyZenith: [0.55, 0.13, 250],
    skyMiddle: [0.72, 0.09, 238],
    skyHorizon: [0.92, 0.035, 215],
    haze: [0.8, 0.045, 225],
    landNear: [0.3, 0.05, 165],
    orbGlow: [0.95, 0.06, 95],
  },
  golden: {
    skyZenith: [0.58, 0.09, 240],
    skyMiddle: [0.79, 0.09, 65],
    skyHorizon: [0.89, 0.12, 80],
    haze: [0.74, 0.09, 60],
    landNear: [0.26, 0.05, 35],
    orbGlow: [0.86, 0.15, 70],
  },
  dusk: {
    skyZenith: [0.24, 0.07, 285],
    skyMiddle: [0.48, 0.14, 345],
    skyHorizon: [0.74, 0.16, 45],
    haze: [0.46, 0.1, 330],
    landNear: [0.15, 0.04, 300],
    orbGlow: [0.7, 0.19, 35],
  },
  night: {
    skyZenith: [0.11, 0.035, 268],
    skyMiddle: [0.18, 0.05, 258],
    skyHorizon: [0.3, 0.06, 245],
    haze: [0.27, 0.05, 250],
    landNear: [0.1, 0.02, 260],
    orbGlow: [0.7, 0.05, 240],
  },
};

const TONES = Object.keys(HORIZON_ANCHORS.day) as HorizonTone[];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Mix two colours in OKLab (like CSS `color-mix(in oklab, …)`); `t` = share of `b`. */
export const mixOklab = (a: Oklch, b: Oklch, t: number): Oklch => {
  const lab = ([l, c, h]: Oklch) => [
    l,
    c * Math.cos((h * Math.PI) / 180),
    c * Math.sin((h * Math.PI) / 180),
  ];
  const [l1, a1, b1] = lab(a);
  const [l2, a2, b2] = lab(b);
  const l = l1 + (l2 - l1) * t;
  const aa = a1 + (a2 - a1) * t;
  const bb = b1 + (b2 - b1) * t;
  const c = Math.hypot(aa, bb);
  // Keep the first colour's hue when the mix is grey (e.g. toward black).
  const h = c < 1e-6 ? a[2] : (Math.atan2(bb, aa) * 180) / Math.PI;
  return [l, c, h];
};

/**
 * Anchors blend in OKLab, not by hue: blue → gold through hue would sweep
 * through green; through OKLab it passes a soft neutral, as real twilight does.
 */
const mixAnchor = (a: Anchor, b: Anchor, t: number): Anchor =>
  Object.fromEntries(TONES.map(k => [k, mixOklab(a[k], b[k], t)])) as Anchor;

/** OKLCH → `#rrggbb` (sRGB, clipped). */
export const oklchToHex = ([L, C, H]: Oklch): string => {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${lin
    .map(x => {
      const v = clamp01(x);
      const g = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(g * 255)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
};

/** Hue offset of the day's painting, ±10° (the pen uses ±24°: too wild for Rome). */
export const horizonDrift = (seed: number) => (seededRandom(seed * 7 + 3)() * 2 - 1) * 10;

/**
 * Anchors blended by sun altitude: day above +12°, golden at +2°, dawn or
 * dusk at −4°, night from −12°.
 */
const lightAt = (sunAltitude: number, isMorning: boolean): Anchor => {
  const a = HORIZON_ANCHORS;
  const twilight = isMorning ? a.dawn : a.dusk;
  if (sunAltitude >= 12) return a.day;
  if (sunAltitude >= 2) return mixAnchor(a.day, a.golden, (12 - sunAltitude) / 10);
  if (sunAltitude >= -4) return mixAnchor(a.golden, twilight, (2 - sunAltitude) / 6);
  if (sunAltitude >= -12) return mixAnchor(twilight, a.night, (-4 - sunAltitude) / 8);
  return a.night;
};

const SLATE: Oklch = [0.62, 0.02, 250];

/** Weather: clouds take the colour out of the light; snow brightens it. */
const weathered = (tone: Oklch, cond: WeatherCondition, key: HorizonTone): Oklch => {
  const [l, c, h] = tone;
  switch (cond) {
    case 'rain':
    case 'storm': {
      const grey = mixOklab(tone, [SLATE[0] * 0.75, SLATE[1], SLATE[2]], 0.45);
      return [Math.min(grey[0], l) * 0.85, grey[1] * 0.35, grey[2]];
    }
    case 'cloudy':
    case 'fog': {
      const grey = mixOklab(tone, SLATE, key === 'landNear' ? 0.15 : 0.35);
      return [grey[0], grey[1] * 0.5, grey[2]];
    }
    case 'snow':
      return [l + (1 - l) * (key === 'landNear' ? 0.1 : 0.2), c * 0.4, h];
    case 'partly-cloudy':
      return [l, c * 0.8, h];
    default:
      return tone;
  }
};

export interface HorizonInput {
  sunAltitude: number;
  /** Before solar noon of the current day (dawn rather than dusk). */
  isMorning: boolean;
  weatherCond: WeatherCondition;
  seed: number;
}

/** The blended, drifted, weathered OKLCH tones (tested; `horizonPalette` turns them into hex). */
export const horizonTones = ({
  sunAltitude,
  isMorning,
  weatherCond,
  seed,
}: HorizonInput): Record<HorizonTone, Oklch> => {
  const base = lightAt(sunAltitude, isMorning);
  const drift = horizonDrift(seed);
  return Object.fromEntries(
    TONES.map(k => {
      const [l, c, h] = base[k];
      return [k, weathered([l, c, h + drift], weatherCond, k)];
    }),
  ) as Record<HorizonTone, Oklch>;
};

export interface HorizonPalette {
  skyZenith: string;
  skyMiddle: string;
  skyHorizon: string;
  haze: string;
  landNear: string;
  /** landNear 30% toward black: treelines. */
  landDeep: string;
  orbGlow: string;
  /** Top, middle and bottom of the lake (sky colours mixed with the land). */
  waterTop: string;
  waterMid: string;
  waterDeep: string;
  /** 0–1: how strongly the sun or moon lights the haze around it. */
  glow: number;
}

const BLACK: Oklch = [0, 0, 0];

export const horizonPalette = (input: HorizonInput): HorizonPalette => {
  const t = horizonTones(input);
  const overcast = ['cloudy', 'rain', 'storm', 'fog', 'snow'].includes(input.weatherCond);
  const night = clamp01((-input.sunAltitude - 4) / 8);
  return {
    skyZenith: oklchToHex(t.skyZenith),
    skyMiddle: oklchToHex(t.skyMiddle),
    skyHorizon: oklchToHex(t.skyHorizon),
    haze: oklchToHex(t.haze),
    landNear: oklchToHex(t.landNear),
    landDeep: oklchToHex(mixOklab(t.landNear, BLACK, 0.3)),
    orbGlow: oklchToHex(t.orbGlow),
    waterTop: oklchToHex(mixOklab(t.skyHorizon, t.landNear, 0.28)),
    waterMid: oklchToHex(mixOklab(t.skyMiddle, t.landNear, 0.4)),
    waterDeep: oklchToHex(mixOklab(t.skyZenith, t.landNear, 0.3)),
    glow: overcast ? 0 : 1 - 0.6 * night,
  };
};

/** CSS gradient for the HTML sky behind the hero SVG (top of the box = zenith). */
export const horizonSkyGradient = (p: HorizonPalette) =>
  `linear-gradient(to bottom, ${p.skyZenith} 0%, ${p.skyMiddle} 42%, ${p.skyHorizon} 75%, ${p.skyHorizon} 100%)`;
