import React, { useMemo } from 'react';
import './Tamil.css';
import { getHorais, getTamilDay, getTamilTime } from '../utils/tamilCalendarUtils';
import {
  KALAM_TERMS,
  KalamKey,
  TAMIL_RULERS_ES,
  TAMIL_WEEKDAYS,
} from '../utils/tamilCalendarData';

interface Props {
  currentDate: Date;
  lat: number;
  lng: number;
  timezone: string;
}

const KALAM_NOTES: Record<KalamKey, string> = {
  rahu: 'Se evita empezar algo nuevo.',
  yama: 'También se considera desfavorable.',
  kuligai: 'Lo que se hace entonces se repite: bueno para ahorrar, malo para un funeral.',
};

const TamilHours: React.FC<Props> = ({ currentDate, lat, lng, timezone }) => {
  const minute = Math.floor(currentDate.getTime() / 60000);
  const { kalams, horais } = useMemo(() => {
    const now = new Date(minute * 60000);
    const day = getTamilDay(now, lat, lng);
    const all = getHorais(day);
    const next = getHorais(getTamilDay(new Date(day.nextSunrise.getTime() + 60000), lat, lng));
    const index = Math.max(
      0,
      all.findIndex(h => now < h.end),
    );
    return {
      kalams: getTamilTime(now, day).kalams,
      horais: [...all, ...next].slice(index, index + 4),
    };
  }, [minute, lat, lng]);

  const clock = (d: Date) =>
    d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', timeZone: timezone });

  return (
    <section className="tamil-card tamil-hours" aria-label="Periodos y horas del día">
      <h3 className="tamil-heading">
        <span lang="ta">இன்றைய காலங்கள்</span>
        <small>Periodos del día</small>
      </h3>
      <ul className="tamil-list">
        {kalams.map(k => (
          <li key={k.key} className={k.active ? 'tamil-list__current' : undefined}>
            <span className={`tamil-swatch tamil-swatch--${k.key}`} aria-hidden="true" />
            <span className="tamil-list__body">
              <span lang="ta">{KALAM_TERMS[k.key].ta}</span>
              <span>{KALAM_TERMS[k.key].latin}</span>
              <span className="tamil-note">{KALAM_NOTES[k.key]}</span>
            </span>
            <time className="tamil-list__time">
              {clock(k.start)}–{clock(k.end)}
            </time>
          </li>
        ))}
      </ul>

      <h3 className="tamil-heading">
        <span lang="ta">ஹோரை</span>
        <small>Horai, las horas de los astros</small>
      </h3>
      <ol className="tamil-list">
        {horais.map((h, i) => (
          <li
            key={h.start.getTime()}
            className={i === 0 ? 'tamil-list__current' : undefined}
            aria-current={i === 0 ? 'time' : undefined}
          >
            <span className="tamil-list__body">
              <span lang="ta">{TAMIL_WEEKDAYS[h.ruler].ta}</span>
              <span>
                {TAMIL_WEEKDAYS[h.ruler].latin} · {TAMIL_RULERS_ES[h.ruler]}
              </span>
            </span>
            <time className="tamil-list__time">
              {clock(h.start)}–{clock(h.end)}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default TamilHours;
