// Turns the figures of one place (data/facts/people/<place>.json) into single ages 0 to 100, one entry per year.
import type { People } from "./types.ts";

export type BySex<T> = { readonly men: T; readonly women: T };
/** One number for each age from 0 to 100; 100 means 100 and older. */
export type Ages = Float64Array;

export const OLDEST = 100;
export const bySex = <T>(make: (sex: "men" | "women") => T): BySex<T> => ({ men: make("men"), women: make("women") });
export const sum = (row: ArrayLike<number>, from = 0, to = row.length): number => {
  let total = 0;
  for (let i = from; i < to; i += 1) total += row[i]!;
  return total;
};

/** Rows by year. A row starts at age 0 and its last number is the open group: a row of 86 numbers ends with "85 and older". */
type Rows = BySex<Readonly<Record<string, readonly number[]>>>;

/** A file as data/facts/people/fetch.py writes it. */
export type PlaceFile = {
  readonly place: string;
  readonly breaks: readonly number[];
  readonly population: Rows;
  readonly deaths: Rows;
  readonly births: Readonly<Record<string, number>>;
  readonly totals: { readonly deaths: Readonly<Record<string, number>> };
  readonly immigration?: Rows;
  readonly emigration?: Rows;
};

export type History = {
  readonly place: string;
  /** People on 1 January. */
  readonly people: ReadonlyMap<number, BySex<Ages>>;
  /** Deaths during the year, by age at death. */
  readonly deaths: ReadonlyMap<number, BySex<Ages>>;
  readonly births: ReadonlyMap<number, number>;
  /** Registered arrivals minus departures during the year, by the age reached in it. Most places have none. */
  readonly moves: ReadonlyMap<number, BySex<Ages>>;
  /** First years of a new way of counting, mostly after a census. */
  readonly breaks: ReadonlySet<number>;
};

export function readHistory(file: PlaceFile): History {
  const deaths = new Map<number, BySex<Ages>>(), people = new Map<number, BySex<Ages>>(), moves = new Map<number, BySex<Ages>>();
  for (const year of years(file.deaths)) {
    const rows = bySex((sex) => file.deaths[sex][year]!), known = sum(rows.men) + sum(rows.women);
    if (rows.men.length <= 90 || rows.women.length <= 90) continue;
    // Some deaths have no age. They are spread over all ages.
    const all = (file.totals.deaths[year] ?? known) / known;
    deaths.set(year, bySex((sex) => spreadFlow(rows[sex]).map((n) => n * all)));
  }
  for (const year of years(file.population)) {
    const before = deaths.get(year - 1), rows = bySex((sex) => file.population[sex][year]!);
    const full = bySex((sex) => (rows[sex].length > OLDEST ? Float64Array.from(rows[sex]) : before && spreadPeople(rows[sex], before[sex])));
    if (full.men && full.women) people.set(year, { men: full.men, women: full.women });
  }
  const { immigration, emigration } = file;
  if (immigration && emigration) for (const year of years(immigration).filter((y) => emigration.men[y])) {
    moves.set(year, bySex((sex) => {
      const out = spreadFlow(emigration[sex][year]!);
      return spreadFlow(immigration[sex][year]!).map((n, age) => n - out[age]!);
    }));
  }
  const births = new Map(Object.entries(file.births).map(([year, n]) => [Number(year), n]));
  return { place: file.place, people, deaths, births, moves, breaks: new Set(file.breaks) };
}

/** The population of these years in the form that passes between blocks. */
export function peopleIn(history: History, from: number, to = from): People {
  const rows = Array.from({ length: to - from + 1 }, (_, i) => {
    const row = history.people.get(from + i);
    if (!row) throw new Error(`${history.place}: no people by age on 1 January ${from + i}`);
    return row;
  });
  return { place: history.place, from, men: rows.map((r) => r.men), women: rows.map((r) => r.women) };
}

const years = (rows: Rows): number[] => Object.keys(rows.men).map(Number).sort((a, b) => a - b);

/** Deaths or moves of an open group from 90 on: they go on thinning out from age to age as they do in the five ages before. */
function spreadFlow(row: readonly number[]): Ages {
  const open = row.length - 1, out = new Float64Array(OLDEST + 1), kept = Math.min(0.9, ((row[open - 1]! + 1) / (row[open - 6]! + 1)) ** 0.2);
  let left = row[open]!;
  for (let age = 0; age <= OLDEST; age += 1) {
    out[age] = age < open ? row[age]! : age === OLDEST ? left : left * (1 - kept);
    if (age >= open) left -= out[age]!;
  }
  return out;
}

/** People of an open group: deaths of the year before divided by a death rate that goes on rising with age as it does below the group. */
function spreadPeople(row: readonly number[], deathsBefore: Ages): Ages | undefined {
  const open = row.length - 1;
  if (open < 80) return undefined;
  const rate = (from: number, to: number) => sum(deathsBefore, from, to) / sum(row, from, to);
  const rise = Math.log(rate(open - 5, open) / rate(open - 15, open - 10)) / 10;
  const weight = (age: number) => (deathsBefore[age]! + 1e-9) / Math.exp(rise * (age - open));
  let all = 0;
  for (let age = open; age <= OLDEST; age += 1) all += weight(age);
  return Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age < open ? row[age]! : (row[open]! * weight(age)) / all));
}
