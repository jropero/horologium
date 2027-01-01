import React, { useMemo } from 'react';
import { Body } from 'astronomy-engine';
import { WeatherData } from '../types';
import {
  getMoonLimbTilt,
  getMoonPhase,
  getMoonPosition,
  getPlanetPosition,
  getSunAltitude,
} from '../utils/solar';
import { getTamilDay } from '../utils/tamilCalendarUtils';
import { getFestiveScene } from '../utils/tamilFestivals';
import { RAIN_INTENSITY, generateWeatherParticles } from '../utils/weatherParticles';
import TamilScene, { tamilSkyGradient } from './TamilScene';
import SceneWeather from './SceneWeather';
import WeatherSvgEffects from './WeatherSvgEffects';

interface Props {
  currentDate: Date;
  weather?: WeatherData | null;
  lat: number;
  lng: number;
}

/** The scene looks south: east (azimuth 90°) is at the left, west at the right. */
const toFrame = (pos: { altitude: number; azimuth: number }) => ({
  x: Math.max(-12, Math.min(312, 150 + ((pos.azimuth - 180) / 90) * 150)),
  y: Math.max(20, 156 - pos.altitude * 1.6),
});

const skyOf = (now: Date, lat: number, lng: number) => {
  const { dayNumber, sunrise, sunset } = getTamilDay(now, lat, lng);
  const sunPos = getPlanetPosition(Body.Sun, now, lat, lng);
  const moonPos = getMoonPosition(now, lat, lng);
  const sunAltitude = getSunAltitude(now, lat, lng);
  return {
    dayNumber,
    isDay: now >= sunrise && now < sunset,
    sunAltitude,
    sun: sunPos.altitude >= -1 ? toFrame(sunPos) : null,
    moon:
      moonPos.altitude >= -1
        ? {
            ...toFrame(moonPos),
            phase: getMoonPhase(now),
            tilt: getMoonLimbTilt(now, lat, lng).tiltDeg,
          }
        : null,
    starOpacity: sunAltitude > 0 ? 0 : Math.min(1, -sunAltitude / 6),
  };
};

/** The weather as the scene needs it; clear while it isn't known. */
const weatherOf = (weather?: WeatherData | null) => ({
  condition: weather?.current.condition ?? ('clear' as const),
  windGusts: weather?.current.windGusts ?? 0,
  rainIntensity: RAIN_INTENSITY[weather?.current.code ?? 63] ?? 0.45,
  aurora: Boolean(weather?.isOffline || weather?.aurora),
});

const AURORA_SKY = {
  day: 'linear-gradient(to bottom, #12302d 0%, #1d4a43 55%, #173b36 100%)',
  night: 'linear-gradient(to bottom, #030807 0%, #07110f 65%, #0a1a17 100%)',
};

/** Hero of the Tamil page: Thanjavur under the real sky and weather of the moment. */
const TamilHero: React.FC<Props> = ({ currentDate, weather, lat, lng }) => {
  const sky = useMemo(() => skyOf(currentDate, lat, lng), [currentDate, lat, lng]);
  const festive = useMemo(() => getFestiveScene(sky.dayNumber), [sky.dayNumber]);
  const { condition, windGusts, rainIntensity, aurora } = weatherOf(weather);
  const weatherParticles = useMemo(
    () => generateWeatherParticles(rainIntensity),
    [rainIntensity],
  );
  const { dayNumber, ...body } = sky;
  const light = {
    isDay: sky.isDay,
    sunAltitude: sky.sunAltitude,
    weatherCond: condition,
    aurora,
  };
  const effects = { condition, weatherParticles, rainIntensity, windGusts };

  return (
    <div
      className="tamil-hero"
      role="img"
      aria-label="Thanjavur hacia el año 1010: el gran templo de Shiva visto desde los arrozales del norte"
    >
      <div className="tamil-hero__sky" style={{ background: tamilSkyGradient(light) }} />
      <div
        className="tamil-hero__aurora"
        style={{
          background: AURORA_SKY[sky.isDay ? 'day' : 'night'],
          opacity: aurora ? 1 : 0,
        }}
      />
      <svg
        className="tamil-hero__svg"
        viewBox="0 0 300 200"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <TamilScene
          seed={dayNumber}
          {...body}
          weatherCond={condition}
          aurora={aurora}
          festive={festive}
        >
          <WeatherSvgEffects
            {...effects}
            fogGradientId="fog-ground-tamil"
            offline={aurora}
            auroraLayers={weather?.auroraLayers}
            effects={<SceneWeather {...effects} />}
          />
          {condition === 'storm' && (
            <rect
              x="-40"
              width="380"
              height="200"
              fill="#ffffff"
              opacity="0"
              className="anim-lightning"
            />
          )}
        </TamilScene>
      </svg>
    </div>
  );
};

export default TamilHero;
