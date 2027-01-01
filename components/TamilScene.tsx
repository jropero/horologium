import React, { useId, useMemo } from 'react';
import { WeatherCondition } from '../types';
import { lerpColor } from '../utils/color';
import { SCENE_X0, SceneLight, fmt } from '../utils/sceneKit';
import { CHANNEL, TEMPLE_Y, generateTamilLandscape } from '../utils/tamilLandscape';
import type { TamilFestival } from '../utils/tamilCultureData';
import { Birds, MonumentShape, SceneDefs, SceneRoot, sceneFlags, sceneUid } from './SceneParts';
import { SceneRainSplashes } from './SceneWeather';
import { Moon, Stars, Sun } from './SceneSky';
import './SceneKit.css';
import './TamilScene.css';

/**
 * Thanjavur about 1010, seen from the north (utils/tamilLandscape.ts): sky bodies,
 * weather, the granite temple, the channel, the paddies and the palms.
 */

interface SkyBody {
  x: number;
  y: number;
}

interface LightInput {
  isDay: boolean;
  sunAltitude: number;
  weatherCond: WeatherCondition;
  aurora: boolean;
}

interface Props extends LightInput {
  seed: number;
  starOpacity: number;
  sun: SkyBody | null;
  moon: (SkyBody & { phase: number; tilt?: number }) | null;
  festive?: TamilFestival['scene'];
  /** The weather layer, drawn between the sky bodies and the landscape. */
  children?: React.ReactNode;
}

interface Palette {
  haze: string;
  rim: string;
  stone: string;
  cloudLight: string;
  cloudShade: string;
  granite: string;
  field: string;
}

type DaySky = 'wet' | 'grey' | 'fog' | 'golden' | 'partly' | 'clear';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const isGolden = (p: LightInput) => p.isDay && p.sunAltitude < 8;

const BY_WEATHER: Partial<Record<WeatherCondition, DaySky>> = {
  rain: 'wet',
  storm: 'wet',
  fog: 'fog',
  cloudy: 'grey',
  snow: 'grey',
};

const daySky = (p: LightInput): DaySky => {
  const covered = BY_WEATHER[p.weatherCond];
  if (covered) return covered;
  if (isGolden(p)) return 'golden';
  return p.weatherCond === 'partly-cloudy' ? 'partly' : 'clear';
};

const OVERCAST: Palette = {
  haze: '#aab4bd',
  rim: '#dde2e4',
  stone: '#b9b4ac',
  cloudLight: '#d3d9de',
  cloudShade: '#96a2ae',
  granite: '#a08a78',
  field: '#6f8a52',
};

const CLEAR: Palette = {
  haze: '#a9d0de',
  rim: '#fff0cf',
  stone: '#d8c6ae',
  cloudLight: '#ffffff',
  cloudShade: '#a9c6d8',
  granite: '#c79a72',
  field: '#6ea644',
};

const DAY: Record<DaySky, Palette> = {
  wet: {
    haze: '#66757f',
    rim: '#a9b8bd',
    stone: '#8e8c88',
    cloudLight: '#c3ccd2',
    cloudShade: '#84929c',
    granite: '#75645a',
    field: '#4f7345',
  },
  grey: OVERCAST,
  fog: OVERCAST,
  golden: {
    haze: '#d9a07c',
    rim: '#ffd79a',
    stone: '#e2b894',
    cloudLight: '#ffe2bd',
    cloudShade: '#b07f8c',
    granite: '#d98f58',
    field: '#8b9a45',
  },
  partly: CLEAR,
  clear: CLEAR,
};

const AURORA: Palette = {
  haze: '#12403b',
  rim: '#5eead4',
  stone: '#4c7d74',
  cloudLight: '#2f6e64',
  cloudShade: '#123c38',
  granite: '#2f4844',
  field: '#1d4a3a',
};

const nightPalette = (sunAltitude: number): Palette => {
  const warmth = clamp01(1 + sunAltitude / 6);
  return {
    haze: lerpColor('#1a2140', '#7a4a63', warmth),
    rim: lerpColor('#93a0d0', '#f5b47c', warmth),
    stone: lerpColor('#4b4d5f', '#9a7460', warmth),
    cloudLight: lerpColor('#3c466c', '#d9967e', warmth),
    cloudShade: lerpColor('#171d36', '#543a58', warmth),
    granite: lerpColor('#3a3648', '#855848', warmth),
    field: lerpColor('#1c2f30', '#4d5636', warmth),
  };
};

const paletteFor = (p: LightInput): Palette => {
  if (p.aurora) return AURORA;
  return p.isDay ? DAY[daySky(p)] : nightPalette(p.sunAltitude);
};

const DAY_GRADIENT: Record<DaySky, string> = {
  wet: 'linear-gradient(to bottom, #28323c 0%, #43515c 50%, #66757f 100%)',
  grey: 'linear-gradient(to bottom, #5a6873 0%, #8b98a1 50%, #c2c9cd 100%)',
  fog: 'linear-gradient(to bottom, #97a3ad 0%, #c9d0d4 55%, #e6e7e4 100%)',
  golden: 'linear-gradient(to bottom, #27497f 0%, #7a6a92 38%, #dd8556 70%, #ffcf80 100%)',
  partly: 'linear-gradient(to bottom, #2673a8 0%, #5ba3c6 45%, #a5d0dc 80%, #dbe9df 100%)',
  clear: 'linear-gradient(to bottom, #1766a6 0%, #3f97c8 42%, #97cfde 80%, #e6eedb 100%)',
};

const nightGradient = (p: LightInput): string => {
  if (p.weatherCond === 'fog') return 'linear-gradient(to bottom, #181c2a 0%, #2c3344 100%)';
  if (p.weatherCond !== 'clear' && p.weatherCond !== 'partly-cloudy')
    return 'linear-gradient(to bottom, #0c0e1a 0%, #161a2c 60%, #22263c 100%)';
  const warmth = clamp01(1 + p.sunAltitude / 6);
  const dim = clamp01(1 + p.sunAltitude / 18);
  const stops = [
    lerpColor('#050816', '#24285e', Math.max(warmth, dim * 0.5)),
    lerpColor('#0c1230', '#5a3a80', Math.max(warmth * 0.9, dim * 0.4)),
    lerpColor('#181d46', '#cc5f5e', warmth),
    lerpColor('#232a52', '#ffae5c', warmth),
  ];
  return `linear-gradient(to bottom, ${stops[0]} 0%, ${stops[1]} 40%, ${stops[2]} 72%, ${stops[3]} 100%)`;
};

/** Sky behind the SVG (an HTML layer, so that it can change gradually). */
export const tamilSkyGradient = (p: LightInput): string =>
  p.isDay ? DAY_GRADIENT[daySky(p)] : nightGradient(p);

const at = (b: SkyBody) => `translate(${fmt(b.x)}, ${fmt(b.y)})`;

const TamilScene: React.FC<Props> = props => {
  const { seed, isDay, starOpacity, weatherCond, aurora, sun, moon, festive, children } = props;
  const uid = sceneUid(useId(), 'ts');
  const land = useMemo(() => generateTamilLandscape(seed), [seed]);
  const { granite, field, ...palette } = paletteFor(props);
  const light: SceneLight = {
    ...palette,
    golden: !aurora && isGolden(props),
    lit: aurora || !isDay,
  };
  const { snow, fogStyle, veil, birds, splashes } = sceneFlags(isDay, aurora, weatherCond);
  const shape = (m: (typeof land.temple)[number]) => (
    <MonumentShape key={m.id} m={m} lit={light.lit} uid={uid} />
  );

  return (
    <SceneRoot
      light={light}
      weatherCond={weatherCond}
      vars={{ '--granite': granite, '--field': field }}
    >
      <SceneDefs uid={uid} />
      <defs>
        <clipPath id={`${uid}-water`}>
          <path d={land.channel} />
        </clipPath>
      </defs>

      <Stars uid={uid} opacity={starOpacity} />
      {moon && (
        <g transform={at(moon)} style={veil}>
          <Moon uid={uid} phase={moon.phase} tilt={moon.tilt} />
        </g>
      )}
      {sun && (
        <g transform={at(sun)} style={veil}>
          <Sun uid={uid} golden={light.golden} />
        </g>
      )}

      {children}
      {birds && <Birds y={62} />}

      <g style={fogStyle}>
        <path d={land.farTrees} className="ts-far-trees" />
        <g className="ts-granite">
          {land.temple.map(m => (
            <g key={m.id} className={m.kind === 'finial' ? 'ts-gold' : undefined}>
              {shape(m)}
            </g>
          ))}
          {shape(land.cloister)}
        </g>
      </g>

      <g style={fogStyle}>
        <path d={land.court} className="ts-court" />
        <path d={land.channel} className="ts-water" />
        <g clipPath={`url(#${uid}-water)`}>
          <g
            className="ts-reflection"
            transform={`matrix(1 0 0 -0.32 0 ${fmt(CHANNEL.top + TEMPLE_Y * 0.32)})`}
          >
            {land.temple.map(m => (
              <path key={m.id} d={m.body} />
            ))}
          </g>
          <path d={land.shimmer} className="ts-shimmer" />
        </g>
        <path d={land.tufts} className="sk-tufts" />
        <path d={land.fields} className="ts-field" />
        {aurora && (
          <ellipse cx="150" cy="186" rx="190" ry="9" fill={`url(#${uid}-aurora-glow)`} />
        )}
        <path d={land.rice} className="ts-rice" />
        <path d={land.bunds} className="ts-bunds" />
        {isDay && <path d={land.egrets} className="ts-egrets" />}
        {snow && (
          <rect
            x={SCENE_X0}
            y={TEMPLE_Y + 2}
            width="380"
            height="3.4"
            fill="#f0f4f8"
            opacity="0.85"
          />
        )}
        {splashes && <SceneRainSplashes />}
        {festive === 'lamps' && (
          <g className="ts-lamps">
            {land.lamps.map(l => (
              <g key={l.x} transform={at(l)} style={{ animationDelay: `-${fmt(l.delay)}s` }}>
                <circle r="5" fill={`url(#${uid}-torch)`} />
                <path d="M-1.7 0Q0 1.8 1.7 0Z" className="ts-lamp-bowl" />
                <path d="M0 -2.6Q1 -0.8 0 0Q-1 -0.8 0 -2.6Z" className="ts-flame" />
              </g>
            ))}
          </g>
        )}
        {festive === 'pongal' && (
          <g>
            <path d={land.sugarCane} className="ts-cane" />
            <g className="ts-pot">
              <MonumentShape m={land.pot} lit uid={uid} />
            </g>
          </g>
        )}
        {land.palms.map(m => (
          <g key={m.id} className="ts-palm">
            {shape(m)}
          </g>
        ))}
      </g>
    </SceneRoot>
  );
};

export default TamilScene;
