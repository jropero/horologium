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

const SWAG = 76;
const SWAGS = [0, 1, 2, 3];
const LEAVES = [1, 2, 3, 4, 5, 6, 7];
const KNOTS = [0, 1, 2, 3, 4];
const PETALS = [0, 45, 90, 135, 180, 225, 270, 315];

/** The garland of mango leaves and marigolds hung over the door to welcome guests. */
const Thoranam: React.FC = () => (
  <svg className="tamil-thoranam" viewBox="0 0 320 50" aria-hidden="true">
    {SWAGS.map(i => {
      const x0 = 8 + i * SWAG;
      return (
        <g key={i}>
          {LEAVES.map(j => {
            const t = j / 8;
            // On the curve of the cord, which hangs 14 units at its middle.
            const y = 9 + 56 * t * (1 - t);
            return (
              <g
                key={j}
                transform={`translate(${x0 + t * SWAG} ${y}) rotate(${(0.5 - t) * 24})`}
              >
                <path
                  d="M0 0C4.6 5 4 14 0 21C-4 14 -4.6 5 0 0Z"
                  className={`tamil-thoranam__leaf${j % 2 ? '' : ' tamil-thoranam__leaf--dark'}`}
                />
                <path d="M0 2V17" className="tamil-thoranam__vein" />
              </g>
            );
          })}
          <path
            d={`M${x0} 9Q${x0 + SWAG / 2} 37 ${x0 + SWAG} 9`}
            className="tamil-thoranam__cord"
          />
        </g>
      );
    })}
    {KNOTS.map(i => (
      <g key={i} transform={`translate(${8 + i * SWAG} 9)`}>
        {PETALS.map(a => (
          <circle
            key={a}
            cy="-4.4"
            r="2.6"
            transform={`rotate(${a})`}
            className="tamil-thoranam__petal"
          />
        ))}
        <circle r="3.6" className="tamil-thoranam__heart" />
      </g>
    ))}
  </svg>
);

/** An oil lamp between two lines. */
const LampDivider: React.FC = () => (
  <svg className="tamil-lamp" viewBox="0 0 320 40" aria-hidden="true">
    <path d="M24 29H128M192 29H296" className="tamil-lamp__line" />
    {[134, 186].map(x => (
      <circle key={x} cx={x} cy="29" r="2.4" className="tamil-lamp__bead" />
    ))}
    <circle cx="160" cy="14" r="13" className="tamil-lamp__glow" />
    <path d="M160 4C165 11 165 15 160 20C155 15 155 11 160 4Z" className="tamil-lamp__flame" />
    <path d="M143 21Q160 25 177 21Q174 33 160 33Q146 33 143 21Z" className="tamil-lamp__bowl" />
    <path d="M152 36H168" className="tamil-lamp__line" />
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
      <Thoranam />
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

      <LampDivider />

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
