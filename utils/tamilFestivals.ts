import { SearchMoonPhase } from 'astronomy-engine';
import {
  CHENNAI,
  dayNumberToDate,
  getMonthStart,
  getNatchathiramIndex,
  getSankranti,
  getTamilDateOfDay,
} from './tamilCalendarUtils';
import { TAMIL_MONTHS, TamilMonth } from './tamilCalendarData';
import { getMoonPhase, getSunTimes } from './solar';
import { DecidingHour, FestivalRule, TAMIL_FESTIVALS, TamilFestival } from './tamilCultureData';

const DAY_MS = 86400000;
/** The oil bath and the temple visits before dawn: an hour and a half before sunrise. */
const PREDAWN_MS = 90 * 60000;

export interface FestivalDate {
  festival: TamilFestival;
  dayNumber: number;
  /** Device-local noon of the festival's date. */
  date: Date;
  daysAway: number;
  /** Date by the local sunset instead of Chennai's, when it differs. */
  localDate?: Date;
}

interface Place {
  lat: number;
  lng: number;
}

type HourOfDay = (dayNumber: number, hour: DecidingHour) => number;

/** The instant of a calendar day that decides, at a place. */
const hoursAt =
  (place: Place): HourOfDay =>
  (dayNumber, hour) => {
    const { sunrise, sunset } = getSunTimes(dayNumberToDate(dayNumber), place.lat, place.lng);
    const rise = sunrise.getTime();
    const set = sunset.getTime();
    return {
      predawn: rise - PREDAWN_MS,
      sunrise: rise,
      noon: (rise + set) / 2,
      sunset: set,
      midnight: (set + rise + DAY_MS) / 2,
    }[hour];
  };

/** First day whose deciding hour comes after `start`. */
const firstDayFrom = (start: number, hour: DecidingHour, hourOfDay: HourOfDay): number => {
  let day = Math.floor(start / DAY_MS) - 1;
  while (hourOfDay(day, hour) < start) day += 1;
  return day;
};

const nextPhase = (degrees: number, from: Date): Date => {
  const found = SearchMoonPhase(degrees, from, 35);
  return found ? found.date : from;
};

const HOUR_MS = 3600000;

type StarRule = FestivalRule & { kind: 'star' };

const isStar = (ms: number, star: number): boolean =>
  getNatchathiramIndex(new Date(ms)) === star;

/** The star of the sunrise rules the day; one that misses both sunrises rules the day it fills. */
const rulesBySunrise = (day: number, star: number, hourOfDay: HourOfDay): boolean => {
  const sunrise = hourOfDay(day, 'sunrise');
  const next = hourOfDay(day + 1, 'sunrise');
  if (isStar(next, star)) return false;
  return isStar(sunrise, star) || isStar(sunrise + 12 * HOUR_MS, star);
};

/** The eve, when it already had the star by day and the full moon ends before sunrise. */
const beforeFullMoonEnds = (day: number, star: number, hourOfDay: HourOfDay): number => {
  const over = getMoonPhase(new Date(hourOfDay(day, 'sunrise'))) > 0.5;
  return over && isStar(hourOfDay(day - 1, 'sunset'), star) ? day - 1 : day;
};

/** The first sunset with the star, among the days around the one it rules. */
const bySunset = (day: number, star: number, hourOfDay: HourOfDay): number =>
  [day - 1, day].find(d => isStar(hourOfDay(d, 'sunset'), star)) ?? day;

const starDay = (year: number, rule: StarRule, hourOfDay: HourOfDay): number | null => {
  const first = getMonthStart(year, rule.month);
  // The star may come round twice in a month; the second time is the festival.
  let day = getMonthStart(year, rule.month + 1) - 1;
  while (day >= first && !rulesBySunrise(day, rule.star, hourOfDay)) day -= 1;
  if (day < first) return null;
  if (rule.atSunset) return bySunset(day, rule.star, hourOfDay);
  return rule.fullMoon ? beforeFullMoonEnds(day, rule.star, hourOfDay) : day;
};

/** The last new moon of the solar month: with two, the first opens the leap month. */
const newMoonIn = (year: number, month: number): Date => {
  const end = getSankranti(year, month + 1);
  const moon = nextPhase(0, getSankranti(year, month));
  const second = nextPhase(0, new Date(moon.getTime() + DAY_MS));
  return second < end ? second : moon;
};

const lunationDay = (
  year: number,
  rule: FestivalRule & { kind: 'lunation' },
  hourOfDay: HourOfDay,
): number => {
  const newMoon = newMoonIn(year, rule.month);
  const start = nextPhase(rule.tithi * 12, newMoon).getTime();
  return firstDayFrom(start, rule.hour, hourOfDay);
};

const tithiDay = (
  year: number,
  rule: FestivalRule & { kind: 'tithi' },
  hourOfDay: HourOfDay,
): number | null => {
  const start = nextPhase(rule.tithi * 12, getSankranti(year, rule.month));
  if (start >= getSankranti(year, rule.month + 1)) return null;
  return firstDayFrom(start.getTime(), rule.hour, hourOfDay);
};

/**
 * Day number of a festival in the Tamil year that begins in April of `year`, or null
 * when that year has none. `place` gives the sunrise and sunset that decide.
 */
export const getFestivalDay = (
  rule: FestivalRule,
  year: number,
  place: Place = CHENNAI,
): number | null => {
  switch (rule.kind) {
    case 'solar':
      return getMonthStart(year, rule.month, place) + rule.day - 1;
    case 'star':
      return starDay(year, rule, hoursAt(place));
    case 'lunation':
      return lunationDay(year, rule, hoursAt(place));
    case 'tithi':
      return tithiDay(year, rule, hoursAt(place));
  }
};

interface YearEntry {
  festival: TamilFestival;
  dayNumber: number;
  year: number;
}

const _yearCache = new Map<number, YearEntry[]>();

const festivalsOfYear = (year: number): YearEntry[] => {
  const hit = _yearCache.get(year);
  if (hit) return hit;
  const list = TAMIL_FESTIVALS.flatMap(festival => {
    const dayNumber = getFestivalDay(festival.rule, year);
    return dayNumber === null ? [] : [{ festival, dayNumber, year }];
  });
  if (_yearCache.size > 20) _yearCache.clear();
  _yearCache.set(year, list);
  return list;
};

export interface TamilYearMonth {
  /** 0 = Chithirai. */
  index: number;
  month: TamilMonth;
  /** Day number of the month's first day. */
  start: number;
  length: number;
  festivals: { festival: TamilFestival; dayNumber: number }[];
}

/** The Tamil year that begins in April of `year`: its months with their festivals. */
export const getTamilYearMonths = (year: number): TamilYearMonth[] => {
  const festivals = festivalsOfYear(year).toSorted((a, b) => a.dayNumber - b.dayNumber);
  return TAMIL_MONTHS.map((month, index) => {
    const start = getMonthStart(year, index);
    const end = getMonthStart(year, index + 1);
    return {
      index,
      month,
      start,
      length: end - start,
      festivals: festivals.filter(f => f.dayNumber >= start && f.dayNumber < end),
    };
  });
};

const localDateOf = (entry: YearEntry, place: Place): Date | undefined => {
  if (!entry.festival.sankranti) return undefined;
  const local = getFestivalDay(entry.festival.rule, entry.year, place);
  return local === null || local === entry.dayNumber ? undefined : dayNumberToDate(local);
};

/** The next `count` festivals, today's included. */
export const getUpcomingFestivals = (
  today: number,
  place: Place,
  count: number,
): FestivalDate[] => {
  const { year } = getTamilDateOfDay(today);
  return [year, year + 1]
    .flatMap(festivalsOfYear)
    .filter(e => e.dayNumber >= today)
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .slice(0, count)
    .map(e => ({
      festival: e.festival,
      dayNumber: e.dayNumber,
      date: dayNumberToDate(e.dayNumber),
      daysAway: e.dayNumber - today,
      localDate: localDateOf(e, place),
    }));
};

/** What the hero scene celebrates on a day, if anything. */
export const getFestiveScene = (today: number): TamilFestival['scene'] =>
  festivalsOfYear(getTamilDateOfDay(today).year).find(
    e => e.dayNumber === today && e.festival.scene,
  )?.festival.scene;
