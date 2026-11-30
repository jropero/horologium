import React, { useId, useMemo } from 'react';
import { WeatherCondition } from '../types';
import { lerpColor } from '../utils/color';
import {
  GROUND_TOP,
  SCENE_X0,
  SCENE_X1,
  generateRomanLandscape,
} from '../utils/romanLandscape';
import { SceneLight } from '../utils/sceneKit';
import { generateRomanHorizon } from '../utils/romanHorizon';
import { HorizonPalette } from '../utils/romanHorizonPalette';
import SceneSky from './SceneSky';
import SceneInstrument from './SceneInstrument';
import { SceneRainSplashes } from './SceneWeather';
import './RomanScene.css';
import { Birds, MonumentShape, SceneDefs, SceneRoot, sceneFlags, sceneUid } from './SceneParts';

/**
 * Everything inside the 300×200 SVG of the Roman hero (Rome only). Built from
 * the shared scene kit (utils/sceneKit.ts, components/Scene*.tsx,
 * SceneKit.css); only the palette (`sceneLight`) and the composition are Roman.
 *
 * Layers, back to front: glow of the sun / moon → stars → hour arc → sun /
 * moon → weather (`children`) → horizon backdrop (six hazy ridges, treeline,
 * lake with reflection; utils/romanHorizon.ts) → aqueduct → monuments →
 * ground → plinth with gnomon or clepsydra → foreground trees.
 *
 * The horizon and the HTML sky behind the SVG share one palette
 * (`horizonPalette`, set by RomanClock), passed here as `horizon` and set as
 * the `--rh-*` CSS variables; its haze also becomes the scene's `--haze`.
 *
 * Light. The landscape is drawn in three colours set as CSS variables on the
 * root: `--haze` (the air: far layers take its colour, near ones stay close to
 * `--ink`), `--rim` (edge light and engraved detail) and `--stone` (the
 * plinth). They follow the time of day, the weather and the aurora. At night
 * (`scene--lit`) windows, doors and arcades glow from inside.
 */

interface Props {
  /** Seed of the day's city (see `generateRomanLandscape`). */
  seed: number;
  isDay: boolean;
  /** 0–1 through the twelve hours of the current day or night. */
  progress: number;
  /** Degrees; drives the twilight colours. */
  sunAltitude: number;
  moonPhase: number;
  /** Bright-limb tilt (`getMoonLimbTilt`): the moon's lit side faces the real direction. */
  moonTilt?: number;
  starOpacity: number;
  weatherCond: WeatherCondition;
  aurora: boolean;
  /** Palette of the sky and the horizon backdrop (`horizonPalette`). */
  horizon: HorizonPalette;
  /** The weather layer, drawn between the sky bodies and the landscape. */
  children?: React.ReactNode;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Partly cloudy: the sky is pale grey-blue (RomanClock), cream streaks would vanish. */
const paleSkyWind = (cond: Props['weatherCond']) =>
  cond === 'partly-cloudy' ? '#475569' : undefined;

const sceneLight = (p: Props): SceneLight => {
  const golden = p.isDay && (p.progress < 0.15 || p.progress > 0.85);
  if (p.aurora)
    return {
      haze: '#12403b',
      rim: '#5eead4',
      stone: '#4c7d74',
      cloudLight: '#2f6e64',
      cloudShade: '#123c38',
      golden: false,
      lit: true,
    };
  if (!p.isDay) {
    // 1 at sunset / sunrise, 0 once the sun is 6° down.
    const warmth = clamp01(1 + p.sunAltitude / 6);
    return {
      haze: lerpColor('#151c36', '#6b4636', warmth),
      rim: lerpColor('#7c8bbd', '#f0a35e', warmth),
      stone: lerpColor('#474d63', '#9a7a66', warmth),
      cloudLight: lerpColor('#3d4868', '#c98a6a', warmth),
      cloudShade: lerpColor('#1a2138', '#4a3550', warmth),
      golden: false,
      lit: true,
    };
  }
  if (p.weatherCond === 'rain' || p.weatherCond === 'storm')
    return {
      haze: '#5f6f82',
      rim: '#9aa8b8',
      stone: '#8e949c',
      cloudLight: '#cbd5e1',
      cloudShade: '#94a3b8',
      golden,
      lit: false,
    };
  if (p.weatherCond === 'cloudy' || p.weatherCond === 'fog' || p.weatherCond === 'snow')
    return {
      haze: '#aab6c4',
      rim: '#d5dbe3',
      stone: '#b9b9b4',
      cloudLight: '#cbd5e1',
      cloudShade: '#94a3b8',
      wind: '#475569',
      golden,
      lit: false,
    };
  if (golden)
    return {
      haze: '#d99a7c',
      rim: '#ffc38a',
      stone: '#e2bfa0',
      cloudLight: '#ffe0c2',
      cloudShade: '#b9737f',
      golden,
      lit: false,
    };
  return {
    haze: '#9db8d3',
    rim: 'var(--gold-dim)',
    stone: '#d6cdb6',
    cloudLight: '#ffffff',
    cloudShade: '#a9b9cd',
    wind: paleSkyWind(p.weatherCond),
    golden,
    lit: false,
  };
};

/** Ridge tone at a depth (0 far … 1 near): the farther, the more it takes the haze. */
const ridgeTone = (depth: number) =>
  `color-mix(in oklab, var(--rh-haze) ${Math.round((1 - depth) * 84)}%, var(--rh-land-near))`;

const horizonVars = (p: HorizonPalette, haze: string) =>
  ({
    '--rh-haze': haze,
    '--rh-land-near': p.landNear,
    '--rh-land-deep': p.landDeep,
    '--rh-orb': p.orbGlow,
    '--rh-water-top': p.waterTop,
    '--rh-water-mid': p.waterMid,
    '--rh-water-deep': p.waterDeep,
    '--rh-sky-horizon': p.skyHorizon,
  }) as React.CSSProperties;

const HorizonDefs: React.FC<{ uid: string; glow: number; waterline: number | null }> = ({
  uid,
  glow,
  waterline,
}) => (
  <defs>
    {Array.from({ length: 6 }, (_, i) => {
      const tone = ridgeTone(i / 5);
      return (
        <linearGradient key={i} id={`${uid}-rh-ridge${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: tone }} />
          <stop
            offset="100%"
            style={{ stopColor: `color-mix(in oklab, ${tone}, var(--rh-haze) 55%)` }}
          />
        </linearGradient>
      );
    })}
    <radialGradient id={`${uid}-rh-glow`}>
      <stop offset="0%" style={{ stopColor: 'var(--rh-orb)' }} stopOpacity={0.55 * glow} />
      <stop offset="22%" style={{ stopColor: 'var(--rh-orb)' }} stopOpacity={0.16 * glow} />
      <stop offset="100%" style={{ stopColor: 'var(--rh-orb)' }} stopOpacity="0" />
    </radialGradient>
    {waterline !== null && (
      <>
        <linearGradient id={`${uid}-rh-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--rh-water-top)' }} />
          <stop offset="45%" style={{ stopColor: 'var(--rh-water-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--rh-water-deep)' }} />
        </linearGradient>
        <clipPath id={`${uid}-rh-lake`}>
          <rect x={SCENE_X0} y={waterline} width="380" height={206 - waterline} />
        </clipPath>
        <linearGradient id={`${uid}-rh-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}-rh-reflect`} maskUnits="userSpaceOnUse">
          <rect
            x={SCENE_X0}
            y={waterline}
            width="380"
            height="26"
            fill={`url(#${uid}-rh-fade)`}
          />
        </mask>
        <pattern
          id={`${uid}-rh-ripples`}
          width="8"
          height="1.5"
          patternUnits="userSpaceOnUse"
          y={waterline}
        >
          <rect y="0.6" width="8" height="0.18" className="rh-ripple" />
        </pattern>
        <pattern
          id={`${uid}-rh-dash`}
          width="4"
          height="1.1"
          patternUnits="userSpaceOnUse"
          y={waterline}
        >
          <rect width="4" height="0.35" fill="#fff" />
        </pattern>
        <mask id={`${uid}-rh-glitter`} maskUnits="userSpaceOnUse">
          <rect
            x={SCENE_X0}
            y={waterline}
            width="380"
            height="40"
            fill={`url(#${uid}-rh-dash)`}
          />
        </mask>
      </>
    )}
  </defs>
);

/** Lake under the ridges: water, the nearest ridges mirrored, ripples and the path of light. */
const HorizonLake: React.FC<{
  uid: string;
  waterline: number;
  ridges: string[];
  frozen: boolean;
  glitterX: number | null;
}> = ({ uid, waterline, ridges, frozen, glitterX }) => (
  <g>
    <rect
      x={SCENE_X0}
      y={waterline}
      width="380"
      height={206 - waterline}
      fill={frozen ? undefined : `url(#${uid}-rh-water)`}
      className={frozen ? 'rh-ice' : undefined}
    />
    <g clipPath={`url(#${uid}-rh-lake)`} mask={`url(#${uid}-rh-reflect)`}>
      <g transform={`translate(0 ${2 * waterline}) scale(1 -1)`}>
        {ridges.map((d, i) => (
          <path key={i} d={d} fill={`url(#${uid}-rh-ridge${i + 3})`} />
        ))}
      </g>
    </g>
    {!frozen && (
      <>
        <rect
          x={SCENE_X0}
          y={waterline}
          width="380"
          height={206 - waterline}
          fill={`url(#${uid}-rh-ripples)`}
        />
        {glitterX !== null && (
          <ellipse
            cx={glitterX}
            cy={waterline}
            rx="5"
            ry="16"
            mask={`url(#${uid}-rh-glitter)`}
            className="rh-glitter"
          />
        )}
      </>
    )}
    <line x1={SCENE_X0} y1={waterline} x2="340" y2={waterline} className="rh-shore" />
  </g>
);

const RomanScene: React.FC<Props> = props => {
  const {
    seed,
    isDay,
    progress,
    moonPhase,
    moonTilt,
    starOpacity,
    weatherCond,
    aurora,
    horizon,
    children,
  } = props;
  const uid = sceneUid(useId(), 'rs');
  const land = useMemo(() => generateRomanLandscape(seed), [seed]);
  const hz = useMemo(() => generateRomanHorizon(seed), [seed]);
  const baseLight = sceneLight(props);
  // The monuments stand in the same air as the ridges (the aurora keeps its own).
  const light = aurora ? baseLight : { ...baseLight, haze: horizon.haze };
  const { snow, fogStyle, veil, birds, splashes } = sceneFlags(isDay, aurora, weatherCond);
  const vars = horizonVars(horizon, light.haze);
  // The sun or moon on its path (same half circle as SceneSky).
  const angle = Math.PI - progress * Math.PI;
  const body = { x: 150 + 120 * Math.cos(angle), y: 180 - 120 * Math.sin(angle) };
  const glow = aurora ? 0 : horizon.glow;

  return (
    <SceneRoot light={light} weatherCond={weatherCond}>
      {/* The --rh-* variables wrap everything: the gradients in <defs> resolve them here. */}
      <g style={vars}>
        <SceneDefs uid={uid} />
        <HorizonDefs uid={uid} glow={glow} waterline={hz.waterline} />

        {glow > 0 && (
          <circle
            cx={body.x}
            cy={body.y}
            r="95"
            fill={`url(#${uid}-rh-glow)`}
            className="rh-glow"
          />
        )}

        <SceneSky
          uid={uid}
          isDay={isDay}
          progress={progress}
          moonPhase={moonPhase}
          moonTilt={moonTilt}
          starOpacity={starOpacity}
          golden={light.golden}
          veil={veil}
        />

        {children}

        {birds && <Birds />}

        <g style={fogStyle} className="rh">
          {hz.ridges.map((r, i) => (
            <React.Fragment key={r.depth}>
              <path d={r.d} fill={`url(#${uid}-rh-ridge${i})`} />
              {i === hz.treeRidge && hz.trees && <path d={hz.trees} className="rh-trees" />}
            </React.Fragment>
          ))}
          {hz.waterline !== null && (
            <HorizonLake
              uid={uid}
              waterline={hz.waterline}
              ridges={hz.ridges.slice(-3).map(r => r.d)}
              frozen={snow}
              glitterX={glow > 0 && body.y < hz.waterline ? body.x : null}
            />
          )}
        </g>

        <g style={fogStyle}>
          <path d={land.aqueduct} className="sk-aqueduct" />
          <path d={land.aqueductDetail} className="sk-detail" />
          {land.monuments.map(m => (
            <MonumentShape key={m.id} m={m} lit={light.lit} uid={uid} />
          ))}
        </g>

        <g style={fogStyle}>
          {/* Down to 206: on some phone sizes the hero shows slightly below y 200. */}
          <path d={`${GROUND_TOP} V 206 H ${SCENE_X0} Z`} fill={`url(#${uid}-ground)`} />
          {aurora && (
            <ellipse cx="150" cy="182" rx="190" ry="9" fill={`url(#${uid}-aurora-glow)`} />
          )}
          <path d={GROUND_TOP} className="sk-ground-rim" />
          <path d={land.tufts} className="sk-tufts" />
          {snow && (
            <path
              d={`M ${SCENE_X0} 180 L 0 180 Q 50 173 100 180 T 200 178 T 300 180 L ${SCENE_X1} 180 V 175 L 300 175 Q 250 172 200 175 T 100 177 T 0 175 L ${SCENE_X0} 175 Z`}
              fill="#f0f4f8"
              opacity="0.9"
            />
          )}
          {splashes && <SceneRainSplashes />}
          <SceneInstrument uid={uid} isDay={isDay} progress={progress} />
          {land.foreground.map(m => (
            <path key={m.id} d={m.body} className="sk-foreground" />
          ))}
        </g>
      </g>
    </SceneRoot>
  );
};

export default RomanScene;
