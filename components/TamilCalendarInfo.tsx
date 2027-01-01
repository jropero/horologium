import React, { useMemo } from 'react';
import './Tamil.css';
import TamilTermText from './TamilTermText';
import {
  TamilDateInfo,
  dayNumberToDate,
  getNatchathiram,
  getTamilDate,
  getTithi,
} from '../utils/tamilCalendarUtils';
import { TAMIL_WEEKDAYS } from '../utils/tamilCalendarData';
import { VANAKKAM } from '../utils/tamilCultureData';

interface Props {
  currentDate: Date;
  lat: number;
  lng: number;
  timezone: string;
}

const DOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** A band of loops around a row of dots, after the pulli kolam of the threshold. */
const KolamBand: React.FC = () => (
  <svg className="tamil-kolam" viewBox="0 0 180 28" aria-hidden="true">
    {DOTS.map(i => {
      const x = 10 + i * 20;
      return (
        <g key={i}>
          <circle cx={x} cy="14" r="1.6" className="tamil-kolam__dot" />
          <path
            d={`M${x - 10} 14C${x - 5} 1 ${x + 5} 1 ${x + 10} 14C${x + 5} 27 ${x - 5} 27 ${x - 10} 14Z`}
          />
          <path d={`M${x} 2L${x + 6} 14L${x} 26L${x - 6} 14Z`} />
        </g>
      );
    })}
  </svg>
);

const MonthGrid: React.FC<{ info: TamilDateInfo }> = ({ info }) => {
  const firstDay = info.day.dayNumber - info.dayOfMonth + 1;
  const offset = (((info.weekdayIndex - info.dayOfMonth + 1) % 7) + 7) % 7;
  const days = Array.from({ length: info.monthLength }, (_, i) => i + 1);
  return (
    <div className="tamil-month">
      {TAMIL_WEEKDAYS.map(w => (
        <abbr key={w.latin} className="tamil-month__weekday" title={`${w.latin} · ${w.es}`}>
          {w.es.slice(0, 2)}
        </abbr>
      ))}
      {days.map(d => {
        const isToday = d === info.dayOfMonth;
        const gregorian = dayNumberToDate(firstDay + d - 1);
        return (
          <span
            key={d}
            className={`tamil-month__day${isToday ? ' tamil-month__day--today' : ''}`}
            style={d === 1 ? { gridColumnStart: offset + 1 } : undefined}
            aria-current={isToday ? 'date' : undefined}
          >
            {d}
            <small>
              {gregorian.getDate()}
              {(d === 1 || gregorian.getDate() === 1) && (
                <>
                  <br />
                  {gregorian.toLocaleDateString('es', { month: 'short' })}
                </>
              )}
            </small>
          </span>
        );
      })}
    </div>
  );
};

const TamilCalendarInfo: React.FC<Props> = ({ currentDate, lat, lng, timezone }) => {
  const minute = Math.floor(currentDate.getTime() / 60000);
  const { info, star, tithi } = useMemo(() => {
    const now = new Date(minute * 60000);
    return {
      info: getTamilDate(now, lat, lng),
      star: getNatchathiram(now),
      tithi: getTithi(now),
    };
  }, [minute, lat, lng]);

  const until = (end: Date) =>
    `hasta ${end.toLocaleString('es', {
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
    })}`;

  return (
    <section className="tamil-card tamil-calendar" aria-label="Fecha tamil">
      <p className="tamil-greeting">
        <span lang="ta">{VANAKKAM.ta}</span> {VANAKKAM.latin} · {VANAKKAM.es}
      </p>
      <KolamBand />
      <TamilTermText term={info.weekday} className="tamil-calendar__weekday" />
      <h2 className="tamil-calendar__date">
        <span className="tamil-calendar__month" lang="ta">
          {info.month.ta}
        </span>{' '}
        <span className="tamil-calendar__day">{info.dayOfMonth}</span>
      </h2>
      <p className="tamil-calendar__latin">
        {info.month.latin} {info.dayOfMonth} · {info.month.es}
      </p>
      <p className="tamil-calendar__year">
        Año <span lang="ta">{info.yearName.ta}</span> {info.yearName.latin} · Era de
        Tiruvalluvar {info.thiruvalluvarYear}
      </p>
      <KolamBand />

      <dl className="tamil-facts">
        <div>
          <dt>Natchathiram · mansión lunar</dt>
          <dd lang="ta">{star.ta}</dd>
          <dd>{star.latin}</dd>
          <dd className="tamil-note">{until(star.end)}</dd>
        </div>
        <div>
          <dt>Tithi · día lunar</dt>
          <dd lang="ta">{tithi.ta}</dd>
          <dd>{tithi.latin}</dd>
          <dd className="tamil-note">
            {tithi.half.es}, {until(tithi.end)}
          </dd>
        </div>
        <div className="tamil-facts__wide">
          <dt>Estación</dt>
          <dd lang="ta">{info.season.ta}</dd>
          <dd>
            {info.season.latin} · {info.season.es}
          </dd>
        </div>
      </dl>

      <MonthGrid info={info} />
      <p className="tamil-note">
        Arriba, el día tamil; debajo, la fecha gregoriana. El día empieza al amanecer.
      </p>
    </section>
  );
};

export default TamilCalendarInfo;
