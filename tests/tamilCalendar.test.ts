import { describe, it, expect } from 'vite-plus/test';
import {
  CHENNAI,
  dayNumberToDate,
  getHorais,
  getMonthStart,
  getNatchathiram,
  getSankranti,
  getTamilCalendarYear,
  getTamilDate,
  getTamilDateOfDay,
  getTamilTime,
  getTamilYearAnchor,
  getTithi,
} from '../utils/tamilCalendarUtils';
import { TAMIL_YEAR_NAMES } from '../utils/tamilCalendarData';

const DAY_MS = 86400000;
const MIN = 60000;
const BASEL = { lat: 47.5632, lng: 7.5744 };

const iso = (dayNumber: number) => new Date(dayNumber * DAY_MS).toISOString().slice(0, 10);
const at = (s: string, place = CHENNAI) => getTamilDate(new Date(s), place.lat, place.lng);

describe('month starts against published calendars', () => {
  // ishvaram.com, Chennai (read 2027-01-01). [Tamil year, month index, first day]
  const PUBLISHED: [number, number, string][] = [
    [2025, 9, '2026-01-14'],
    [2025, 10, '2026-02-13'],
    [2025, 11, '2026-03-15'],
    [2026, 0, '2026-04-14'],
    [2026, 1, '2026-05-15'],
    [2026, 2, '2026-06-15'],
    [2026, 3, '2026-07-17'],
    [2026, 9, '2027-01-15'], // Thai Pongal 2027, Drik Panchang
    [2027, 0, '2027-04-14'],
    [2027, 1, '2027-05-15'],
    [2027, 2, '2027-06-16'],
    [2027, 3, '2027-07-17'],
    [2027, 4, '2027-08-17'],
    [2027, 5, '2027-09-17'],
  ];
  it.each(PUBLISHED)('year %i month %i starts on %s', (year, month, expected) => {
    expect(iso(getMonthStart(year, month))).toBe(expected);
  });

  // Drik Panchang sankranti moments, IST.
  it.each([
    [2022, 0, '2022-04-14T08:56+05:30'],
    [2026, 9, '2027-01-14T21:14+05:30'],
    [2027, 0, '2027-04-14T15:33+05:30'],
    [2029, 0, '2029-04-14T03:56+05:30'],
  ])('sankranti %i/%i is within 2 min of %s', (year, month, expected) => {
    const diff = getSankranti(year, month).getTime() - new Date(expected).getTime();
    expect(Math.abs(diff)).toBeLessThan(2 * MIN);
  });

  it('applies the sunset rule to the local sunset when asked', () => {
    // 14 Jan 2027, 15:44 UTC: after sunset in Chennai, before it in Basel.
    expect(iso(getMonthStart(2026, 9, BASEL))).toBe('2027-01-14');
  });
});

describe('calendar structure', () => {
  it('has months of 29–32 days and years of 365–366, without gaps, 1850–2150', () => {
    for (let y = 1850; y <= 2150; y++) {
      for (let m = 0; m < 12; m++) {
        const len = getMonthStart(y, m + 1) - getMonthStart(y, m);
        expect(len).toBeGreaterThanOrEqual(29);
        expect(len).toBeLessThanOrEqual(32);
      }
      const yearLen = getMonthStart(y + 1, 0) - getMonthStart(y, 0);
      expect([365, 366]).toContain(yearLen);
      expect(getMonthStart(y, 12)).toBe(getMonthStart(y + 1, 0));
    }
  });

  it('finds every day in exactly one month', () => {
    const first = getMonthStart(2026, 0);
    let previous = getTamilDateOfDay(first - 1);
    for (let n = first; n < first + 800; n++) {
      const pos = getTamilDateOfDay(n);
      if (pos.day === 1) expect(pos.month).toBe((previous.month + 1) % 12);
      else expect(pos).toEqual({ ...previous, day: previous.day + 1 });
      previous = pos;
    }
  });

  it('works for ancient dates', () => {
    for (const year of [-500, 50, 1010]) {
      const d = new Date(0);
      d.setUTCFullYear(year, 6, 1);
      const pos = getTamilDateOfDay(Math.round(d.getTime() / DAY_MS));
      expect(pos.day).toBeGreaterThanOrEqual(1);
      expect(pos.day).toBeLessThanOrEqual(32);
    }
  });

  it('builds the picker year with consecutive device-local noons', () => {
    const days = getTamilCalendarYear(2026).months.flatMap(m => m.days);
    expect(days).toHaveLength(365);
    days.forEach((d, i) => {
      expect(d.gregorian.getHours()).toBe(12);
      expect(d.gregorian.toDateString()).toBe(
        dayNumberToDate(getMonthStart(2026, 0) + i).toDateString(),
      );
    });
    expect(getTamilYearAnchor(new Date(2026, 3, 13, 12))).toBe(2025);
    expect(getTamilYearAnchor(new Date(2026, 3, 14, 12))).toBe(2026);
  });
});

describe('getTamilDate', () => {
  it('1 January 2027 is Friday, Margazhi 17, Parabhava', () => {
    for (const place of [CHENNAI, BASEL]) {
      const t = at('2027-01-01T11:00Z', place);
      expect(t.month.latin).toBe('Margazhi');
      expect(t.dayOfMonth).toBe(17);
      expect(t.yearName.latin).toBe('Parabhava');
      expect(t.weekday.es).toBe('Viernes');
      expect(t.season.latin).toBe('Munpani');
      expect(t.thiruvalluvarYear).toBe(2057);
    }
  });

  it('keeps the previous day until sunrise', () => {
    expect(at('2027-01-01T05:00+05:30').dayOfMonth).toBe(16);
    expect(at('2027-01-01T07:30+05:30').dayOfMonth).toBe(17);
  });

  it('changes the Thiruvalluvar year on Thai 1', () => {
    expect(at('2027-01-14T12:00+05:30').thiruvalluvarYear).toBe(2057);
    expect(at('2027-01-15T12:00+05:30').thiruvalluvarYear).toBe(2058);
    expect(at('2027-04-20T12:00+05:30').thiruvalluvarYear).toBe(2058);
  });

  it('has 60 distinct year names', () => {
    expect(new Set(TAMIL_YEAR_NAMES.map(n => n[1])).size).toBe(60);
  });
});

describe('hours', () => {
  const noon = new Date('2027-01-01T12:00+05:30');
  const { day } = getTamilDate(noon, CHENNAI.lat, CHENNAI.lng);

  it('counts 60 nazhigai from sunrise', () => {
    const later = (ms: number) => new Date(day.sunrise.getTime() + ms);
    expect(getTamilTime(later(1000), day).nazhigai).toBe(1);
    expect(getTamilTime(later(25 * MIN), day).nazhigai).toBe(2);
    expect(getTamilTime(new Date(day.nextSunrise.getTime() - 1000), day).nazhigai).toBe(60);
  });

  it('names the parts of the day', () => {
    const part = (s: string) => getTamilTime(new Date(s), day).part.latin;
    expect(part('2027-01-01T08:00+05:30')).toBe('Kaalai');
    expect(part('2027-01-01T12:00+05:30')).toBe('Nanpagal');
    expect(part('2027-01-01T17:00+05:30')).toBe('Erpaadu');
    expect(part('2027-01-01T19:00+05:30')).toBe('Maalai');
    expect(part('2027-01-02T00:00+05:30')).toBe('Idaiyaamam');
    expect(part('2027-01-02T05:00+05:30')).toBe('Vaigarai');
  });

  it('puts Rahu kalam in the 4th eighth of a Friday', () => {
    const rahu = getTamilTime(noon, day).kalams.find(k => k.key === 'rahu')!;
    const eighth = (day.sunset.getTime() - day.sunrise.getTime()) / 8;
    expect(rahu.start.getTime()).toBeCloseTo(day.sunrise.getTime() + 3 * eighth, -1);
  });

  it('runs the horais from the weekday ruler, in Chaldean order', () => {
    const horais = getHorais(day);
    expect(horais).toHaveLength(24);
    // Friday: Venus, Mercury, Moon, Saturn, Jupiter, Mars, Sun
    expect(horais.slice(0, 7).map(h => h.ruler)).toEqual([5, 3, 1, 6, 4, 2, 0]);
    expect((horais[23].ruler + 5) % 7).toBe(6); // Saturday opens with Saturn
    horais.slice(1).forEach((h, i) => {
      expect(Math.abs(h.start.getTime() - horais[i].end.getTime())).toBeLessThan(2);
    });
  });
});

describe('moon', () => {
  it('names full and new moon', () => {
    // Full moon 2027-01-22 12:17 UTC; new moon 2027-01-07 20:24 UTC.
    expect(getTithi(new Date('2027-01-22T10:00Z')).latin).toBe('Pournami');
    expect(getTithi(new Date('2027-01-07T18:00Z')).latin).toBe('Amavasai');
  });

  it('the next tithi and natchathiram follow when one ends', () => {
    let t = new Date('2027-01-01T12:00Z');
    for (let i = 0; i < 30; i++) {
      const star = getNatchathiram(t);
      const tithi = getTithi(t);
      expect(star.end.getTime()).toBeGreaterThan(t.getTime());
      expect(tithi.end.getTime()).toBeGreaterThan(t.getTime());
      const next = new Date(star.end.getTime() + MIN);
      expect(getNatchathiram(next).latin).not.toBe(star.latin);
      t = next;
    }
  });

  it('full moon falls on or near Poosam in Thai (Thaipusam)', () => {
    expect(['Punarpoosam', 'Poosam', 'Ayilyam']).toContain(
      getNatchathiram(new Date('2027-01-22T12:00Z')).latin,
    );
  });
});
