// tamilCalendarUtils.ts — Tamil solar calendar (Thirukkanitha / Drik reckoning).
//
// - A month starts when the Sun enters a sidereal sign (Lahiri ayanamsa). If that
//   happens before sunset the month's first day is that day, otherwise the next one.
// - Month starts use the sunset of Chennai, so dates agree with printed calendars.
//   `getMonthStart` also accepts another place (see the Pongal note in the UI).
// - The Tamil day runs from sunrise to sunrise at the user's location.

import { EclipticGeoMoon, SearchMoonPhase, SearchSunLongitude } from 'astronomy-engine';
import { getMoonPhase, getSunTimes } from './solar';
import {
  AMAVASAI,
  KALAM_PARTS,
  KalamKey,
  NATCHATHIRAMS,
  POURNAMI,
  TAMIL_DAY_PARTS,
  TAMIL_MONTHS,
  TAMIL_SEASONS,
  TAMIL_WEEKDAYS,
  TAMIL_YEAR_NAMES,
  THEIPIRAI,
  TITHIS,
  TamilMonth,
  TamilTerm,
  VALARPIRAI,
} from './tamilCalendarData';
import type { CivilCalendarMonth, CivilCalendarYear } from '../types/civilCalendar';

const DAY_MS = 86400000;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
export const CHENNAI = { lat: 13.0827, lng: 80.2707 };

const mod = (n: number, m: number): number => ((n % m) + m) % m;

// ── Day numbers ───────────────────────────────────────────────────────────────
// A "day number" is a calendar date as days since 1970-01-01, free of timezones.

/** Calendar date of an instant at a longitude, by mean local solar time. */
const solarDayNumber = (ms: number, lng: number): number =>
  Math.floor((ms + lng * 240000) / DAY_MS);

/** Device-local noon of a calendar date (what getSunTimes and the pickers expect). */
export const dayNumberToDate = (dayNumber: number): Date => {
  const utc = new Date(dayNumber * DAY_MS);
  const d = new Date(2000, 0, 1, 12);
  // setFullYear, not the constructor: the latter maps years 0–99 to 19xx.
  d.setFullYear(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
  return d;
};

const dateToDayNumber = (date: Date): number => {
  const d = new Date(0);
  d.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round(d.getTime() / DAY_MS);
};

const sunTimesOfDay = (dayNumber: number, lat: number, lng: number) =>
  getSunTimes(dayNumberToDate(dayNumber), lat, lng);

// ── Sidereal longitudes ───────────────────────────────────────────────────────

/**
 * Lahiri (Chitrapaksha) ayanamsa in degrees, as Drik Panchang applies it: general
 * precession in longitude (IAU 1976) and no nutation. The J2000 constant is fitted to
 * four sankranti moments Drik publishes (2022–2029), which it reproduces within a
 * minute; it is about 20″ (8 min of Sun) above the usual textbook value, 23.8571°.
 */
export const getLahiriAyanamsa = (date: Date): number => {
  const t = (date.getTime() - J2000_MS) / (36525 * DAY_MS);
  return 23.8629 + (5029.0966 * t + 1.11113 * t * t) / 3600;
};

const siderealMoon = (date: Date): number =>
  mod(EclipticGeoMoon(date).lon - getLahiriAyanamsa(date), 360);

// ── Months ────────────────────────────────────────────────────────────────────

const SIDEREAL_YEAR_MS = 365.25636 * DAY_MS;
// Sun entering sidereal Aries in 2026; only a starting point for the search.
const CHITHIRAI_2026_MS = Date.UTC(2026, 3, 14, 4);

const approxSankranti = (year: number, month: number): number =>
  CHITHIRAI_2026_MS + (year - 2026 + month / 12) * SIDEREAL_YEAR_MS;

const _sankrantiCache = new Map<string, Date>();
const CACHE_MAX = 240;

const remember = <T>(cache: Map<string, T>, key: string, compute: () => T): T => {
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const value = compute();
  if (cache.size >= CACHE_MAX) cache.clear();
  cache.set(key, value);
  return value;
};

/**
 * Instant at which the Sun enters the sign of `month` (0 = Chithirai) in the Tamil
 * year that begins in April of `year`. `month` may run past 11 into the next year.
 */
export const getSankranti = (year: number, month: number): Date =>
  remember(_sankrantiCache, `${year}:${month}`, () => {
    const approx = new Date(approxSankranti(year, month));
    const target = mod(month * 30 + getLahiriAyanamsa(approx), 360);
    const found = SearchSunLongitude(target, new Date(approx.getTime() - 8 * DAY_MS), 16);
    return found ? found.date : approx;
  });

const _monthStartCache = new Map<string, number>();

/** Day number of the first day of a month, by the sunset rule at the given place. */
export const getMonthStart = (year: number, month: number, place = CHENNAI): number =>
  remember(_monthStartCache, `${year}:${month}:${place.lat},${place.lng}`, () => {
    const entry = getSankranti(year, month).getTime();
    const day = solarDayNumber(entry, place.lng);
    const { sunset } = sunTimesOfDay(day, place.lat, place.lng);
    return entry < sunset.getTime() ? day : day + 1;
  });

interface MonthPosition {
  year: number;
  month: number;
  day: number;
}

/** Tamil year, month and day of a calendar date. */
export const getTamilDateOfDay = (dayNumber: number): MonthPosition => {
  const elapsed = (dayNumber * DAY_MS - CHITHIRAI_2026_MS) / SIDEREAL_YEAR_MS;
  const months = Math.floor(elapsed * 12) + 1;
  let year = 2026 + Math.floor(months / 12);
  let month = mod(months, 12);
  // The estimate is at most a few days late: step back to the month that contains the day.
  while (getMonthStart(year, month) > dayNumber) {
    month -= 1;
    if (month < 0) {
      month = 11;
      year -= 1;
    }
  }
  return { year, month, day: dayNumber - getMonthStart(year, month) + 1 };
};

const monthLength = (year: number, month: number): number =>
  getMonthStart(year, month + 1) - getMonthStart(year, month);

// ── Day ───────────────────────────────────────────────────────────────────────

export interface TamilDay {
  dayNumber: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
}

/** The sunrise-to-sunrise day that contains `now` at the observer's location. */
export const getTamilDay = (now: Date, lat: number, lng: number): TamilDay => {
  let dayNumber = solarDayNumber(now.getTime(), lng);
  let times = sunTimesOfDay(dayNumber, lat, lng);
  if (now < times.sunrise) {
    dayNumber -= 1;
    times = sunTimesOfDay(dayNumber, lat, lng);
  }
  return { dayNumber, ...times, nextSunrise: sunTimesOfDay(dayNumber + 1, lat, lng).sunrise };
};

/** 0 = Sunday. Day number 0 (1970-01-01) was a Thursday. */
const weekdayOf = (dayNumber: number): number => mod(dayNumber + 4, 7);

// ── Moon: natchathiram and tithi ──────────────────────────────────────────────

export interface MoonSpan {
  ta: string;
  latin: string;
  es?: string;
  end: Date;
}

const NATCHATHIRAM_DEG = 360 / 27;

/** Index (0–26) of the lunar mansion the Moon occupies. */
export const getNatchathiramIndex = (now: Date): number =>
  Math.floor(siderealMoon(now) / NATCHATHIRAM_DEG);

/** The lunar mansion the Moon occupies, and when it leaves it. */
export const getNatchathiram = (now: Date): MoonSpan => {
  const index = getNatchathiramIndex(now);
  // The Moon crosses a mansion in under 30 h; bisect the moment it is no longer in it.
  let lo = now.getTime();
  let hi = lo + 30 * 3600000;
  while (hi - lo > 30000) {
    const mid = (lo + hi) / 2;
    if (getNatchathiramIndex(new Date(mid)) === index) lo = mid;
    else hi = mid;
  }
  return { ...NATCHATHIRAMS[index], end: new Date(hi) };
};

export interface TithiSpan extends MoonSpan {
  half: TamilTerm;
}

const tithiName = (index: number) => {
  if (index === 14) return POURNAMI;
  if (index === 29) return AMAVASAI;
  return TITHIS[index % 15];
};

/** The lunar day (1/30 of the synodic month), its fortnight, and when it ends. */
export const getTithi = (now: Date): TithiSpan => {
  const index = Math.floor(getMoonPhase(now) * 30) % 30;
  const end = SearchMoonPhase(((index + 1) * 12) % 360, now, 2);
  return {
    ...tithiName(index),
    half: index < 15 ? VALARPIRAI : THEIPIRAI,
    end: end ? end.date : now,
  };
};

// ── Hours ─────────────────────────────────────────────────────────────────────

export interface KalamSlot {
  key: KalamKey;
  start: Date;
  end: Date;
  active: boolean;
}

const kalamSlots = (day: TamilDay, now: Date): KalamSlot[] => {
  const eighth = (day.sunset.getTime() - day.sunrise.getTime()) / 8;
  return (Object.keys(KALAM_PARTS) as KalamKey[])
    .map(key => {
      const part = KALAM_PARTS[key][weekdayOf(day.dayNumber)];
      const start = new Date(day.sunrise.getTime() + (part - 1) * eighth);
      const end = new Date(start.getTime() + eighth);
      return { key, start, end, active: now >= start && now < end };
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
};

export interface HoraiSlot {
  /** Index into TAMIL_WEEKDAYS / TAMIL_RULERS_ES. */
  ruler: number;
  isDay: boolean;
  start: Date;
  end: Date;
}

/**
 * The 24 planetary hours (horai) from sunrise: 12 in the daylight, 12 in the night.
 * The first belongs to the weekday's ruler; each next one to the ruler of the weekday
 * five places on, which is the Chaldean order (Sun, Venus, Mercury, Moon, Saturn…).
 */
export const getHorais = (day: TamilDay): HoraiSlot[] => {
  const first = weekdayOf(day.dayNumber);
  return Array.from({ length: 24 }, (_, i) => {
    const isDay = i < 12;
    const from = (isDay ? day.sunrise : day.sunset).getTime();
    const to = (isDay ? day.sunset : day.nextSunrise).getTime();
    const length = (to - from) / 12;
    const start = from + (i % 12) * length;
    return {
      ruler: (first + i * 5) % 7,
      isDay,
      start: new Date(start),
      end: new Date(start + length),
    };
  });
};

// ── Everything for "now" ──────────────────────────────────────────────────────

export interface TamilDateInfo {
  day: TamilDay;
  /** Gregorian year in which the Tamil year began (April). */
  year: number;
  yearName: { ta: string; latin: string };
  thiruvalluvarYear: number;
  monthIndex: number;
  month: TamilMonth;
  monthLength: number;
  dayOfMonth: number;
  season: TamilTerm;
  /** 0 = Sunday. */
  weekdayIndex: number;
  weekday: TamilTerm;
}

const yearNameOf = (year: number) => {
  const [ta, latin] = TAMIL_YEAR_NAMES[mod(year - 1987, 60)];
  return { ta, latin };
};

/** The Thiruvalluvar year (CE + 31) changes on Thai 1, month index 9. */
const thiruvalluvarYearOf = (year: number, month: number): number =>
  year + 31 + (month >= 9 ? 1 : 0);

export const getTamilDate = (now: Date, lat: number, lng: number): TamilDateInfo => {
  const day = getTamilDay(now, lat, lng);
  const pos = getTamilDateOfDay(day.dayNumber);
  const month = TAMIL_MONTHS[pos.month];
  const weekdayIndex = weekdayOf(day.dayNumber);
  return {
    day,
    year: pos.year,
    yearName: yearNameOf(pos.year),
    thiruvalluvarYear: thiruvalluvarYearOf(pos.year, pos.month),
    monthIndex: pos.month,
    month,
    monthLength: monthLength(pos.year, pos.month),
    dayOfMonth: pos.day,
    season: TAMIL_SEASONS[month.season],
    weekdayIndex,
    weekday: TAMIL_WEEKDAYS[weekdayIndex],
  };
};

export interface TamilTime {
  /** 1–60, counted from sunrise. */
  nazhigai: number;
  /** 0–59 sixtieths of the current nazhigai. */
  vinadi: number;
  /** Fraction of the sunrise-to-sunrise day elapsed, 0–1. */
  dayFraction: number;
  /** Fraction of the day at which the Sun sets. */
  sunsetFraction: number;
  isDay: boolean;
  part: TamilTerm;
  kalams: KalamSlot[];
}

const clamp01 = (v: number): number => Math.min(0.999999, Math.max(0, v));

/**
 * The day is cut into 60 nazhigai from sunrise to sunrise (24 min each, give or take
 * seconds). The day parts are thirds of the daylight and of the night: the printed
 * 6–10–14–18 h table, stretched to the real day so it also holds far from the equator.
 */
export const getTamilTime = (now: Date, day: TamilDay): TamilTime => {
  const rise = day.sunrise.getTime();
  const set = day.sunset.getTime();
  const next = day.nextSunrise.getTime();
  const isDay = now.getTime() < set;
  const dayFraction = clamp01((now.getTime() - rise) / (next - rise));
  const nazhigais = dayFraction * 60;
  const half = isDay
    ? (now.getTime() - rise) / (set - rise)
    : (now.getTime() - set) / (next - set);
  return {
    nazhigai: Math.floor(nazhigais) + 1,
    vinadi: Math.floor((nazhigais % 1) * 60),
    dayFraction,
    sunsetFraction: (set - rise) / (next - rise),
    isDay,
    part: TAMIL_DAY_PARTS[Math.floor(clamp01(half) * 3) + (isDay ? 0 : 3)],
    kalams: kalamSlots(day, now),
  };
};

// ── Date picker ───────────────────────────────────────────────────────────────

/** Year that anchors the date picker for a device-local calendar date. */
export const getTamilYearAnchor = (date: Date): number =>
  getTamilDateOfDay(dateToDayNumber(date)).year;

/** The whole Tamil year that begins in April of `year`. */
export const getTamilCalendarYear = (year: number): CivilCalendarYear => {
  const name = yearNameOf(year);
  const months: CivilCalendarMonth[] = TAMIL_MONTHS.map((m, i) => {
    const start = getMonthStart(year, i);
    return {
      key: `tamil-${i}`,
      name: m.ta,
      latin: m.latin,
      translation: m.es,
      kind: 'regular',
      days: Array.from({ length: monthLength(year, i) }, (_, d) => ({
        day: d + 1,
        gregorian: dayNumberToDate(start + d),
      })),
    };
  });
  return {
    anchorGregYear: year,
    yearLabel: `${name.latin} · ${year}–${year + 1}`,
    yearSubtitle: name.ta,
    months,
  };
};
