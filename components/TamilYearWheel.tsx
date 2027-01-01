import React, { useMemo } from 'react';
import './Tamil.css';
import { dayNumberToDate, getTamilDate } from '../utils/tamilCalendarUtils';
import { TAMIL_SEASONS } from '../utils/tamilCalendarData';
import { TamilYearMonth, getTamilYearMonths } from '../utils/tamilFestivals';

interface Props {
  currentDate: Date;
  lat: number;
  lng: number;
}

const C = 180;
const OUTER = 164;
const INNER = 64;
const LABEL_R = 114;
const DOT_R = 171;

/** Point at a fraction of the year: 0 (1 Chithirai) is at the top, clockwise. */
const point = (fraction: number, r: number): [number, number] => {
  const a = (fraction - 0.25) * 2 * Math.PI;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

const at = (fraction: number, r: number) =>
  point(fraction, r)
    .map(n => n.toFixed(2))
    .join(' ');

const sector = (from: number, to: number) =>
  `M${at(from, OUTER)}A${OUTER} ${OUTER} 0 0 1 ${at(to, OUTER)}` +
  `L${at(to, INNER)}A${INNER} ${INNER} 0 0 0 ${at(from, INNER)}Z`;

/** Labels run along the radius; those on the left half are turned to stay readable. */
const labelTransform = (fraction: number) => {
  const [x, y] = point(fraction, LABEL_R);
  const angle = fraction * 360 - 90 + (fraction > 0.5 ? 180 : 0);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`;
};

const shortDate = (dayNumber: number) =>
  dayNumberToDate(dayNumber).toLocaleDateString('es', { day: 'numeric', month: 'short' });

const MonthRow: React.FC<{ item: TamilYearMonth; now: boolean }> = ({ item, now }) => (
  <div
    className={`tamil-year__month${now ? ' tamil-year__month--now' : ''}`}
    aria-current={now ? 'date' : undefined}
  >
    <p>
      <span lang="ta">{item.month.ta}</span>
      <strong>{item.month.latin}</strong>
      {now && <em>ahora</em>}
      <span className="tamil-year__dates">
        {shortDate(item.start)} – {shortDate(item.start + item.length - 1)}
      </span>
    </p>
    {item.festivals.length > 0 && (
      <ul>
        {item.festivals.map(({ festival, dayNumber }) => (
          <li key={festival.latin}>
            <span>{shortDate(dayNumber)}</span>
            <span>
              {festival.latin} · <em>{festival.es}</em>
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

/** The Tamil year at a glance: months, seasons, festivals and today. */
const TamilYearWheel: React.FC<Props> = ({ currentDate, lat, lng }) => {
  const info = getTamilDate(currentDate, lat, lng);
  const today = info.day.dayNumber;
  const months = useMemo(() => getTamilYearMonths(info.year), [info.year]);

  const first = months[0].start;
  const last = months[11];
  const yearLength = last.start + last.length - first;
  const fractionOf = (dayNumber: number) => (dayNumber - first) / yearLength;
  const isNow = (m: TamilYearMonth) => m.index === info.monthIndex;
  // Middle of the day, like the festival dots.
  const now = fractionOf(today + 0.5);
  const arrow = `M${at(now, INNER + 1)}L${at(now - 0.022, INNER - 12)}L${at(now + 0.022, INNER - 12)}Z`;

  return (
    <section className="tamil-card tamil-year" aria-label="El año tamil">
      <h3 className="tamil-heading">
        <span lang="ta">ஆண்டு</span>
        <small>
          El año tamil {info.yearName.latin}, {info.year}–{info.year + 1}
        </small>
      </h3>
      <svg
        className="tamil-wheel"
        viewBox="0 0 360 360"
        role="img"
        aria-label={`Rueda del año: hoy es ${info.dayOfMonth} de ${info.month.latin}`}
      >
        {months.map(m => {
          const from = fractionOf(m.start);
          const to = fractionOf(m.start + m.length);
          return (
            <g
              key={m.month.latin}
              className={`tamil-season--${m.month.season}${isNow(m) ? ' tamil-wheel__month--now' : ''}`}
            >
              <path d={sector(from, to)} className="tamil-wheel__sector" />
              <text transform={labelTransform((from + to) / 2)} className="tamil-wheel__label">
                {m.month.latin}
              </text>
            </g>
          );
        })}
        {months
          .flatMap(m => m.festivals)
          .map(({ festival, dayNumber }) => {
            const [cx, cy] = point(fractionOf(dayNumber + 0.5), DOT_R);
            return (
              <circle
                key={festival.latin}
                cx={cx}
                cy={cy}
                r="5"
                className="tamil-wheel__festival"
              />
            );
          })}
        <path d={arrow} className="tamil-wheel__today" />
        <text x={C} y={C - 22} className="tamil-wheel__center">
          Hoy
        </text>
        <text x={C} y={C + 11} className="tamil-wheel__center tamil-wheel__center--day">
          {info.dayOfMonth}
        </text>
        <text x={C} y={C + 36} className="tamil-wheel__center">
          {info.month.latin}
        </text>
      </svg>
      <p className="tamil-note">
        El año empieza arriba, en abril, y avanza como un reloj. Cada color es una estación; los
        puntos rojos son fiestas y la flecha señala el día de hoy.
      </p>

      <details className="tamil-entry">
        <summary>Ver los meses y sus fiestas</summary>
        {TAMIL_SEASONS.map((season, i) => (
          <div key={season.latin} className={`tamil-year__season tamil-season--${i}`}>
            <h4>
              <span lang="ta">{season.ta}</span> {season.latin} <em>{season.es}</em>
            </h4>
            {months
              .filter(m => m.month.season === i)
              .map(m => (
                <MonthRow key={m.month.latin} item={m} now={isNow(m)} />
              ))}
          </div>
        ))}
      </details>
    </section>
  );
};

export default TamilYearWheel;
