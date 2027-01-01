import React, { useMemo } from 'react';
import './Tamil.css';
import TamilTermText from './TamilTermText';
import { WeatherCondition, WeatherData } from '../types';
import { getTamilDay, getTamilTime } from '../utils/tamilCalendarUtils';
import { KALAM_TERMS } from '../utils/tamilCalendarData';

interface Props {
  modernTime: Date;
  weather: WeatherData | null;
  currentLat: number;
  currentLng: number;
  timezone: string;
}

const C = 120;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

/** Point on the dial: fraction 0 (sunrise) is at the left and time runs clockwise. */
const point = (fraction: number, radius: number): [number, number] => {
  const a = Math.PI + fraction * 2 * Math.PI;
  return [C + radius * Math.cos(a), C + radius * Math.sin(a)];
};

const arc = (from: number, to: number, radius: number): string => {
  const [x1, y1] = point(from, radius);
  const [x2, y2] = point(to, radius);
  const large = to - from > 0.5 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

const CONDITIONS_ES: Record<WeatherCondition, string> = {
  clear: 'Despejado',
  'partly-cloudy': 'Nubes y claros',
  cloudy: 'Nublado',
  rain: 'Lluvia',
  snow: 'Nieve',
  storm: 'Tormenta',
  fog: 'Niebla',
};

const WeatherLine: React.FC<{ weather: WeatherData | null }> = ({ weather }) => {
  if (!weather || weather.isOffline) return null;
  const { condition, temperature } = weather.current;
  return (
    <p className="tamil-note">
      {CONDITIONS_ES[condition]} · {Math.round(temperature)} °C
    </p>
  );
};

const TamilClock: React.FC<Props> = ({
  modernTime,
  weather,
  currentLat,
  currentLng,
  timezone,
}) => {
  const tick = Math.floor(modernTime.getTime() / 15000);
  const { day, time } = useMemo(() => {
    const now = new Date(tick * 15000);
    const d = getTamilDay(now, currentLat, currentLng);
    return { day: d, time: getTamilTime(now, d) };
  }, [tick, currentLat, currentLng]);

  const dayMs = day.nextSunrise.getTime() - day.sunrise.getTime();
  const fractionOf = (d: Date) => (d.getTime() - day.sunrise.getTime()) / dayMs;
  const clock = (d: Date) =>
    d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', timeZone: timezone });
  const [hx, hy] = point(time.dayFraction, 96);
  const activeKalam = time.kalams.find(k => k.active);

  return (
    <section className="tamil-card tamil-clock" aria-label="Hora tamil">
      <svg
        className="tamil-dial"
        viewBox="0 0 240 240"
        role="img"
        aria-label={`Nazhigai ${time.nazhigai} de 60 desde el amanecer`}
      >
        <path d={arc(0, time.sunsetFraction, 96)} className="tamil-dial__day" />
        <path d={arc(time.sunsetFraction, 0.99999, 96)} className="tamil-dial__night" />
        {time.kalams.map(k => (
          <path
            key={k.key}
            d={arc(fractionOf(k.start), fractionOf(k.end), 109)}
            className={`tamil-dial__kalam tamil-dial__kalam--${k.key}`}
          />
        ))}
        {TICKS.map(i => {
          const [x1, y1] = point(i / 60, 86);
          const [x2, y2] = point(i / 60, i % 10 === 0 ? 76 : 82);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tamil-dial__tick" />;
        })}
        <circle
          cx={hx}
          cy={hy}
          r="8"
          className={time.isDay ? 'tamil-dial__sun' : 'tamil-dial__moon'}
        />
        <text x={C} y="92" className="tamil-dial__label" lang="ta">
          நாழிகை
        </text>
        <text x={C} y="138" className="tamil-dial__number">
          {time.nazhigai}
        </text>
        <text x={C} y="160" className="tamil-dial__label">
          nazhigai de 60
        </text>
      </svg>

      <TamilTermText term={time.part} className="tamil-clock__part" />
      {activeKalam && (
        <p className={`tamil-alert tamil-alert--${activeKalam.key}`}>
          {KALAM_TERMS[activeKalam.key].latin} hasta las {clock(activeKalam.end)}
        </p>
      )}
      <p className="tamil-clock__sun">
        Amanecer {clock(day.sunrise)} · Ocaso {clock(day.sunset)}
      </p>
      <WeatherLine weather={weather} />
      <p className="tamil-note">
        El día tiene 60 nazhigai de unos 24 minutos, contados desde el amanecer.
      </p>
    </section>
  );
};

export default TamilClock;
