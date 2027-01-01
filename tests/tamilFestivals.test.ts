import { describe, it, expect } from 'vite-plus/test';
import { CHENNAI, getTamilDay } from '../utils/tamilCalendarUtils';
import { TAMIL_FESTIVALS } from '../utils/tamilCultureData';
import {
  getFestivalDay,
  getFestiveScene,
  getTamilYearMonths,
  getUpcomingFestivals,
} from '../utils/tamilFestivals';

const DAY_MS = 86400000;
// Drik Panchang's lists are computed for New Delhi.
const DELHI = { lat: 28.6139, lng: 77.209 };
const BASEL = { lat: 47.5632, lng: 7.5744 };
const upcoming = (s: string, place = BASEL, count = 6) =>
  getUpcomingFestivals(getTamilDay(new Date(s), place.lat, place.lng).dayNumber, place, count);
const ymd = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const dayOf = (s: string) => Date.parse(s) / DAY_MS;

/** All dates of a festival that fall in a Gregorian year. */
const datesIn = (latin: string, gregorianYear: number): string[] => {
  const { rule } = TAMIL_FESTIVALS.find(f => f.latin === latin)!;
  return [gregorianYear - 1, gregorianYear]
    .map(y => getFestivalDay(rule, y, DELHI))
    .filter(d => d !== null)
    .map(d => new Date(d * DAY_MS).toISOString().slice(0, 10))
    .filter(s => s.startsWith(String(gregorianYear)));
};

// Drik Panchang, Tamil festival lists (New Delhi), read 2027-01-01.
type Published = Record<string, string[]>;
const FITTED: Published = {
  Thaipusam: ['2025-02-11', '2026-02-01', '2027-01-22', '2028-02-09'],
  'Maha Shivaratri': ['2025-02-26', '2026-02-15', '2027-03-06', '2028-02-23'],
  'Panguni Uthiram': ['2025-04-11', '2026-04-01', '2027-03-22', '2028-04-08'],
  'Vaikasi Visakam': ['2025-06-09', '2026-05-30', '2027-05-20', '2028-06-05'],
  'Vinayagar Chathurthi': ['2025-08-27', '2026-09-14', '2027-09-04', '2028-08-23'],
  'Ayudha Poojai': ['2025-10-01', '2026-10-20', '2027-10-09', '2028-09-27'],
  Deepavali: ['2025-10-20', '2026-11-08', '2027-10-28', '2028-10-17'],
  Soorasamharam: ['2025-10-27', '2026-11-15', '2027-11-04', '2028-10-23'],
  'Karthigai Deepam': ['2025-12-04', '2026-11-24', '2027-12-12', '2028-12-01'],
  Thiruvathirai: ['2025-01-13', '2026-01-03', '2026-12-24', '2028-01-11', '2028-12-31'],
  'Vaikunta Ekadasi': ['2025-01-10', '2025-12-31', '2026-12-20', '2028-01-08', '2028-12-27'],
};
// Years not used for the first rules. The star rule was later corrected with them.
const INDEPENDENT: Published = {
  Thaipusam: ['2024-01-25', '2029-01-30', '2030-01-19'],
  'Maha Shivaratri': ['2024-03-08', '2029-02-11', '2030-03-02'],
  'Panguni Uthiram': ['2024-03-25', '2029-03-29', '2030-03-19'],
  'Vaikasi Visakam': ['2024-05-23', '2029-05-27', '2030-06-13'],
  'Vinayagar Chathurthi': ['2024-09-07', '2029-09-11', '2030-09-01'],
  'Ayudha Poojai': ['2024-10-12', '2029-10-15', '2030-10-05'],
  Deepavali: ['2024-10-31', '2029-11-05', '2030-10-26'],
  Soorasamharam: ['2024-11-07', '2029-11-11', '2030-10-31'],
  'Karthigai Deepam': ['2024-12-13', '2029-11-20', '2030-12-08'],
  Thiruvathirai: ['2029-12-22'],
  'Vaikunta Ekadasi': ['2030-01-15'],
};
// Also used to correct the star rule.
const STARS_MORE: Published = {
  Thaipusam: ['2022-01-18', '2023-02-05', '2031-02-06', '2032-01-27'],
  'Panguni Uthiram': ['2022-03-18', '2023-04-05', '2031-04-06', '2032-03-26'],
  'Vaikasi Visakam': ['2022-06-12', '2023-06-03', '2031-06-04', '2032-05-24'],
  'Karthigai Deepam': ['2022-12-06', '2023-11-26', '2031-11-28', '2032-12-14'],
  Thiruvathirai: ['2023-01-06', '2023-12-27', '2031-01-08', '2031-12-29', '2032-12-18'],
};
const cases = (table: Published) =>
  Object.entries(table).flatMap(([name, dates]) => dates.map(d => [name, d] as const));

describe('lunar festivals against published dates', () => {
  it.each(cases(FITTED))('%s %s', (name, date) => {
    expect(datesIn(name, Number(date.slice(0, 4)))).toContain(date);
  });
  it.each(cases(INDEPENDENT))('%s %s (independent year)', (name, date) => {
    expect(datesIn(name, Number(date.slice(0, 4)))).toContain(date);
  });
  it.each(cases(STARS_MORE))('%s %s (more years)', (name, date) => {
    expect(datesIn(name, Number(date.slice(0, 4)))).toContain(date);
  });
});

describe('getFestivalDay', () => {
  it('gives every festival one date a year, every fifth year 1950–2100; only Vaikunta Ekadasi may be missing', () => {
    for (let y = 1950; y <= 2100; y += 5) {
      for (const f of TAMIL_FESTIVALS) {
        const day = getFestivalDay(f.rule, y);
        if (f.latin !== 'Vaikunta Ekadasi') expect([y, f.latin, day]).not.toContain(null);
      }
    }
  });
});

describe('getUpcomingFestivals', () => {
  it('lists the coming festivals in order, from 1 January 2027', () => {
    expect(
      upcoming('2027-01-01T12:00Z', BASEL, 8).map(f => [f.festival.latin, ymd(f.date)]),
    ).toEqual([
      ['Bhogi', '2027-1-14'],
      ['Thai Pongal', '2027-1-15'],
      ['Mattu Pongal', '2027-1-16'],
      ['Kaanum Pongal', '2027-1-17'],
      ['Thaipusam', '2027-1-22'],
      ['Maha Shivaratri', '2027-3-6'],
      ['Panguni Uthiram', '2027-3-22'],
      ['Puthandu', '2027-4-14'],
    ]);
  });

  it('notes that the local sunset gives another date for Pongal in Basel', () => {
    const pongal = (place: typeof BASEL) =>
      upcoming('2027-01-01T12:00Z', place).find(f => f.festival.latin === 'Thai Pongal')!;
    expect(ymd(pongal(BASEL).localDate!)).toBe('2027-1-14');
    expect(pongal(CHENNAI).localDate).toBeUndefined();
  });

  it('matches the published Aadi Perukku 2026 (3 August)', () => {
    const f = upcoming('2026-07-20T12:00Z')[0];
    expect([f.festival.latin, ymd(f.date)]).toEqual(['Aadi Perukku', '2026-8-3']);
  });

  it('includes the festival of the day itself', () => {
    const [first] = upcoming('2027-01-15T12:00Z');
    expect([first.festival.latin, first.daysAway]).toEqual(['Thai Pongal', 0]);
  });
});

describe('getTamilYearMonths', () => {
  it('covers the year without gaps and keeps every festival', () => {
    for (const year of [2024, 2026, 2027]) {
      const months = getTamilYearMonths(year);
      const days = months.reduce((n, m) => n + m.length, 0);
      expect(months).toHaveLength(12);
      expect([365, 366]).toContain(days);
      months.slice(1).forEach((m, i) => {
        expect(m.start).toBe(months[i].start + months[i].length);
      });
      const placed = months.flatMap(m => m.festivals).length;
      const dated = TAMIL_FESTIVALS.filter(f => getFestivalDay(f.rule, year) !== null).length;
      expect(placed).toBe(dated);
    }
  });

  it('puts Bhogi in Margazhi and Pongal in Thai', () => {
    const names = (i: number) =>
      getTamilYearMonths(2026)[i].festivals.map(f => f.festival.latin);
    expect(names(8)).toContain('Bhogi');
    expect(names(9)).toEqual(['Thai Pongal', 'Mattu Pongal', 'Kaanum Pongal', 'Thaipusam']);
  });
});

describe('getFestiveScene', () => {
  it('lights lamps, boils the Pongal pot, or does nothing', () => {
    expect(getFestiveScene(dayOf('2026-11-24'))).toBe('lamps');
    expect(getFestiveScene(dayOf('2027-01-15'))).toBe('pongal');
    expect(getFestiveScene(dayOf('2027-01-01'))).toBeUndefined();
  });
});
