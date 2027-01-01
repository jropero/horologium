import React, { useMemo } from 'react';
import './Tamil.css';
import TamilTermText from './TamilTermText';
import { getTamilDay } from '../utils/tamilCalendarUtils';
import { FestivalDate, getUpcomingFestivals } from '../utils/tamilFestivals';
import { getKuralOfDay } from '../utils/tirukkuralData';
import { HOUSEHOLD_TERMS } from '../utils/tamilCultureData';

interface Props {
  currentDate: Date;
  lat: number;
  lng: number;
}

const longDate = (d: Date) =>
  d.toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const countdown = (days: number): string => {
  if (days === 0) return 'Hoy';
  return days === 1 ? 'Mañana' : `Faltan ${days} días`;
};

const Festival: React.FC<{ item: FestivalDate; open: boolean }> = ({ item, open }) => {
  const { festival, date, daysAway, localDate } = item;
  return (
    <details className="tamil-entry" open={open}>
      <summary>
        <TamilTermText term={festival} />
        <span className="tamil-entry__when">
          <strong>{countdown(daysAway)}</strong>
          <span>{longDate(date)}</span>
        </span>
      </summary>
      <p>{festival.description}</p>
      {localDate && (
        <p className="tamil-entry__local">
          Con la puesta de sol de tu ubicación caería el {longDate(localDate)}. Fuera de la
          India hay familias y templos que siguen esa fecha: mejor preguntar.
        </p>
      )}
      {festival.greeting && (
        <p className="tamil-entry__greeting">
          Para felicitar: <span lang="ta">{festival.greeting.ta}</span>{' '}
          <em>{festival.greeting.latin}</em> ({festival.greeting.es})
        </p>
      )}
      <p className="tamil-note">Fuente: {festival.source}</p>
    </details>
  );
};

/** Coming festivals and the words of the household rites. */
const TamilCulture: React.FC<Props> = ({ currentDate, lat, lng }) => {
  const today = getTamilDay(currentDate, lat, lng).dayNumber;
  const festivals = useMemo(
    () => getUpcomingFestivals(today, { lat, lng }, 8),
    [today, lat, lng],
  );
  // Open Thai Pongal rather than its eve when Bhogi comes first.
  const openIndex = festivals.findIndex(f => f.daysAway === 0 || f.festival.greeting);

  const kural = getKuralOfDay(today);

  return (
    <>
      <section className="tamil-card tamil-kural" aria-label="Cita del Tirukkural">
        <h3 className="tamil-heading">
          <span lang="ta">திருக்குறள்</span>
          <small>Tirukkural · cita del día</small>
        </h3>
        <blockquote>
          <p lang="ta">
            {kural.lines[0]}
            <br />
            {kural.lines[1]}
          </p>
          <p>{kural.es}</p>
        </blockquote>
        <p className="tamil-note">
          Kural {kural.number} de 1330, de Tiruvalluvar. Traducción propia.
        </p>
      </section>

      <section className="tamil-card" aria-label="Próximas fiestas">
        <h3 className="tamil-heading">
          <span lang="ta">பண்டிகைகள்</span>
          <small>Próximas fiestas del año tamil</small>
        </h3>
        {festivals.map((f, i) => (
          <Festival key={f.dayNumber} item={f} open={i === openIndex} />
        ))}
        <p className="tamil-note">
          Muchas fiestas siguen a la Luna, por eso cambian de fecha cada año. Algunos templos
          usan otro almanaque y pueden celebrarlas un día antes o después.
        </p>
      </section>

      <section className="tamil-card" aria-label="La puja en casa">
        <h3 className="tamil-heading">
          <span lang="ta">வீட்டு பூஜை</span>
          <small>La puja en casa</small>
        </h3>
        {HOUSEHOLD_TERMS.map(t => (
          <div key={t.latin} className="tamil-entry">
            <TamilTermText term={t} />
            <p>{t.description}</p>
            <p className="tamil-note">Fuente: {t.source}</p>
          </div>
        ))}
      </section>
    </>
  );
};

export default TamilCulture;
