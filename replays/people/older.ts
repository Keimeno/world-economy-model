// Why Germany has had fewer older people than forecast, and whether one of 18 versions does better in all countries. Rules and results: OLDER.md.
//   node replays/people/older.ts causes | open | check       check runs only after the choice of the open part stands in OLDER.md
import { readdirSync, readFileSync } from "node:fs";
import { average, hit, skill, type Skill } from "../../packages/runner/index.ts";
import { bySex, OLDEST, peopleIn, readHistory, sum, type Ages, type BySex, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { learn, pastDeathRates, pathAt, SETTINGS, type Position } from "../../blocks/people/learn.ts";
import { deathRates, project, survivors, type Path, type PathByYear } from "../../blocks/people/project.ts";
import type { Range } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { AHEAD, counted, simpleRule } from "./replay.ts";

/**
 * First 1 January on or after each census day. Typed by hand from the lists of the United States Census Bureau (rounds up to 2000) and the United Nations
 * (from 1990 on), addresses in OLDER.md. Censuses before 1965 are left out but for Iceland, so what one around 1970 corrected is not worked
 * out. Slovakia before 1991: the censuses of Czechoslovakia, listed under the Czech Republic. Germany before 1990: the West.
 */
export const CENSUSES: Readonly<Record<string, readonly number[]>> = {
  AT: [1972, 1982, 1992, 2002, 2012, 2022], AZ: [1971, 1980, 1990, 2000, 2010, 2020], BE: [1971, 1982, 1992, 2002, 2011, 2021],
  BG: [1966, 1976, 1986, 1993, 2002, 2012, 2022], CH: [1971, 1981, 1991, 2001, 2011, 2022], CY: [1977, 1993, 2002, 2012, 2022],
  CZ: [1971, 1981, 1992, 2002, 2012, 2022], DE: [1971, 1988, 2012, 2023], DK: [1971, 1977, 1981, 1991, 2001, 2011, 2021],
  EE: [1971, 1980, 1990, 2001, 2012, 2022], EL: [1972, 1982, 1992, 2002, 2012, 2022], ES: [1971, 1982, 1992, 2002, 2012, 2021],
  FI: [1971, 1976, 1981, 1986, 1991, 1996, 2001, 2011, 2021], FR: [1969, 1976, 1983, 1991, 2000, 2006, 2011, 2016],
  FX: [1969, 1976, 1983, 1991, 2000, 2006, 2011, 2016], GE: [1971, 1980, 1990, 2003, 2015, 2025], HR: [1972, 1982, 1992, 2002, 2012, 2022],
  HU: [1970, 1980, 1990, 2002, 2012, 2023], IE: [1967, 1972, 1980, 1982, 1987, 1992, 1997, 2003, 2007, 2012, 2017, 2023], IS: [1961, 2012, 2021],
  IT: [1972, 1982, 1992, 2002, 2012, 2021], LI: [1971, 1981, 1991, 2001, 2011, 2016, 2022], LT: [1971, 1980, 1990, 2002, 2012, 2021],
  LU: [1971, 1982, 1992, 2002, 2012, 2021], LV: [1971, 1980, 1990, 2001, 2012, 2021], MD: [1971, 1980, 1990, 2005, 2015, 2025],
  ME: [1972, 1982, 1992, 2004, 2012, 2024], MK: [1972, 1982, 1992, 1995, 2003, 2022], MT: [1968, 1986, 1996, 2006, 2012, 2022],
  NL: [1972, 1991, 2001, 2011, 2021], NO: [1971, 1981, 1991, 2002, 2012, 2021], PL: [1971, 1979, 1989, 2003, 2012, 2022],
  PT: [1971, 1982, 1992, 2002, 2012, 2022], RO: [1967, 1978, 1993, 2003, 2012, 2022], RS: [1972, 1982, 1992, 2003, 2012, 2023],
  SE: [1971, 1976, 1981, 1986, 1991, 2012, 2022], SI: [1972, 1982, 1992, 2003, 2011, 2015, 2018, 2021], SK: [1971, 1981, 1992, 2002, 2012, 2022],
  TR: [1971, 1976, 1981, 1986, 1991, 2001, 2012, 2022], UK: [1972, 1982, 1992, 2002, 2012, 2022],
};

export type Version = { readonly years: number; readonly kept: number; readonly drift: boolean };
export const IN_USE: Version = { years: SETTINGS.fallYears, kept: 1, drift: false };
/** Nearest to the version in use first: of two equal ones the first is taken. */
export const VERSIONS: readonly Version[] =
  [false, true].flatMap((drift) => [20, 15, 10].flatMap((years) => [1, 0.98, 0.96].map((kept) => ({ years, kept, drift }))));
export const nameOf = ({ years, kept, drift }: Version): string =>
  `${years} years, ${kept === 1 ? "kept whole" : `keeps ${kept}`}, ${drift ? "with" : "no"} drift`;

export type Part = { readonly starts: readonly number[]; readonly outcome: (year: number) => boolean };
export const OPEN: Part = { starts: [1980, 1985, 1990, 1995, 2000], outcome: (year) => year <= 2014 };
export const CHECK: Part = { starts: [2005, 2010, 2015, 2020], outcome: (year) => year >= 2015 };
export const NAMES = ["65 to 84", "85 and older"] as const;
const FROM = [65, 85, OLDEST + 1] as const;

const mean = (list: readonly number[]): number => sum(list) / list.length;
const both = (row: BySex<ArrayLike<number>>, from: number, to: number): number => sum(row.men, from, to) + sum(row.women, from, to);

const folder = new URL("../../data/facts/people/", import.meta.url);
export const files = readdirSync(folder).filter((name) => name.endsWith(".json"))
  .map((name): PlaceFile => JSON.parse(readFileSync(new URL(name, folder), "utf8")));

// ---- the drift of the count ----

/** Years of the censuses as they show in the figures: a break marked up to two years away shows better where the new count begins. */
export function censusYears({ place, breaks }: Pick<History, "place" | "breaks">): number[] {
  return (CENSUSES[place] ?? []).map((year) =>
    [...breaks].filter((b) => Math.abs(b - year) <= 2).sort((a, b) => Math.abs(a - year) - Math.abs(b - year))[0] ?? year);
}

/** 45 to 64 become the older people of the next twenty years. */
const DRIFTING = [[45, 65], [65, 85], [85, OLDEST + 1]] as const, MIDDLES = [55, 75, 90] as const;

/** Counted on 1 January against those expected from the count a year before and the deaths since, in logs, by group. */
function surprise({ people, deaths }: History, year: number): number[] {
  const before = people.get(year - 1)!, after = people.get(year)!, died = deaths.get(year - 1)!;
  const expected = bySex((sex) => aged(before[sex], died[sex]));
  return DRIFTING.map(([from, to]) => Math.log(both(after, from, to) / both(expected, from, to)));
}

/** Everybody a year older, without the dead of the year. Half of those who die at an age reached it in this year. */
function aged(before: Ages, died: Ages): Ages {
  const next = Float64Array.from(before, (_, age) => (age === 0 ? 0 : before[age - 1]! - (died[age - 1]! + died[age]!) / 2));
  next[OLDEST]! += before[OLDEST]! - died[OLDEST]! / 2;
  return next;
}

export type Correction = { readonly census: number; readonly years: number; readonly by: readonly number[] };

/** What each census known at the start corrected, beyond the usual change of a year, with the years since the census before it. */
export function corrections(history: History, start: number): Correction[] {
  const { people, deaths, breaks } = history, censuses = censusYears(history);
  const has = (year: number) => people.has(year - 1) && people.has(year) && deaths.has(year - 1);
  return censuses.flatMap((census, i) => {
    const last = censuses[i - 1];
    if (last === undefined || census > start || !has(census)) return [];
    const usual = [...people.keys()].filter((year) => year < census && has(year) && !breaks.has(year) && !censuses.includes(year))
      .sort((a, b) => b - a).slice(0, 10);
    if (usual.length < 5) return [];
    const before = usual.map((year) => surprise(history, year));
    return [{ census, years: census - last, by: surprise(history, census).map((n, group) => n - mean(before.map((row) => row[group]!))) }];
  });
}

/** By how much the count gets too high every year, by age, in logs. */
export function driftOf(history: History, start: number): (age: number) => number {
  const known = corrections(history, start), years = sum(known.map((c) => c.years));
  const [young, old, oldest] = DRIFTING.map((_, group) => (years ? -sum(known.map((c) => c.by[group]!)) / years : 0)) as [number, number, number];
  const line = (age: number, from: number, to: number, a: number, b: number) => a + (b - a) * Math.min(1, Math.max(0, (age - from) / (to - from)));
  return (age) => (age < MIDDLES[1] ? line(age, MIDDLES[0], MIDDLES[1], young, old) : line(age, MIDDLES[1], MIDDLES[2], old, oldest));
}

// ---- the forecast ----

export type Forecast = { readonly middle: People; readonly range: (group: number, ahead: number) => Range };

/** As projectWithRanges() in blocks/people/ranges.ts, for any version. Uses nothing after 1 January of `start` but the days of later censuses. */
export function forecast(history: History, start: number, to: number, version: Version): Forecast {
  const outlook = learn(history, start, { ...SETTINGS, fallYears: version.years }), now = peopleIn(history, start);
  const next = version.drift ? nextCensuses(history, start, to) : [];
  const at = (position: Position) => run(now, fading(pathAt(outlook, position), version.kept), next, to);
  const middle = at({});
  let alone: People[] | undefined;
  const range = (group: number, ahead: number): Range => {
    alone ??= (["longevity", "births", "migration"] as const).flatMap((driver) => [at({ [driver]: -1 }), at({ [driver]: 1 })]);
    const count = (people: People) => inGroup(people, ahead, group), m = count(middle), steps = alone.map((people) => Math.log(count(people) / m));
    return { low: m * Math.exp(-Math.hypot(...steps.filter((x) => x < 0))), middle: m, high: m * Math.exp(Math.hypot(...steps.filter((x) => x > 0))) };
  };
  return { middle, range };
}

export const inGroup = ({ men, women }: People, i: number, group: number): number => both({ men: men[i]!, women: women[i]! }, FROM[group]!, FROM[group + 1]!);

/** The yearly fall of death rates keeps this share of itself every year, from the first year after the last known one on. */
export function fading(path: Path, kept: number): PathByYear {
  if (kept === 1) return () => path;
  const { year: known, fall } = path.longevity;
  return (year) => {
    const ahead = year - known, share = mean(Array.from({ length: ahead }, (_, i) => kept ** (i + 1)));
    return { ...path, longevity: { ...path.longevity, fall: bySex((sex) => fall[sex].map((f) => f * share)) } };
  };
}

type Census = { readonly year: number; readonly tooHigh: (age: number) => number };

function nextCensuses(history: History, start: number, to: number): Census[] {
  const drift = driftOf(history, start), years = censusYears(history);
  return years.flatMap((year, i) => (year > start && year <= to ? [{ year, tooHigh: (age: number) => drift(age) * (year - years[i - 1]!) }] : []));
}

/** Moves people on. At a census they are corrected, and from then on the same deaths fall on fewer people. */
function run(now: People, path: PathByYear, censuses: readonly Census[], to: number): People {
  let people = now, rates: (age: number) => number = () => 1;
  const men = [now.men.at(-1)!], women = [now.women.at(-1)!];
  for (const { year, tooHigh } of [...censuses, { year: to, tooHigh: () => 0 }]) {
    const higher = rates, some = project(people, (y) => withRates(path(y), higher), year);
    men.push(...some.men.slice(1));
    women.push(...some.women.slice(1));
    const corrected = (row: Ages) => row.map((n, age) => n * Math.exp(-tooHigh(age)));
    if (some.men.length > 1) for (const rows of [men, women]) rows.push(corrected(rows.pop()!));
    people = { place: now.place, from: year, men: [men.at(-1)!], women: [women.at(-1)!] };
    rates = (age) => higher(age) * Math.exp(tooHigh(age));
  }
  return { place: now.place, from: now.from, men, women };
}

const withRates = (path: Path, times: (age: number) => number): Path =>
  ({ ...path, longevity: { ...path.longevity, rates: bySex((sex) => path.longevity.rates[sex].map((rate, age) => rate * times(age))) } });

// ---- cases and scores ----

/** One number for 65 to 84 and one for 85 and older. */
type Two = readonly number[];
export type Case = { readonly place: string; readonly start: number; readonly ahead: number; readonly came: Two; readonly simple: Two };
const two = (row: readonly number[]): Two => [sum(row, 65, 85), sum(row, 85)];

const canLearn = (history: History, start: number): boolean => history.people.has(start) &&
  [...history.deaths.keys()].filter((y) => y < start && history.people.has(y) && history.people.has(y + 1) && !history.breaks.has(y + 1)).length >= 10;

const histories = new Map(files.map((file) => [file.place, readHistory(file)]));
export const historyOf = (place: string): History => histories.get(place)!;

/** The same cases for all versions. France comes with and without its overseas areas and counts once. */
export function casesOf({ starts, outcome }: Part): Case[] {
  const all = files.flatMap((file) => starts.filter((start) => canLearn(historyOf(file.place), start)).flatMap((start) =>
    AHEAD.filter((ahead) => outcome(start + ahead)).flatMap((ahead) => {
      const came = counted(file, start + ahead), simple = simpleRule(file, start, ahead);
      return came && simple ? [{ place: file.place, start, ahead, came: two(came), simple: simple.slice(2) }] : [];
    })));
  return all.filter((c) => c.place !== "FX" || !all.some((other) => other.place === "FR" && other.start === c.start));
}

export type Row = Case & { readonly middle: Two; readonly ranges?: readonly Range[] };

export function forecastAll(cases: readonly Case[], version: Version, ranges = false): Row[] {
  return [...Map.groupBy(cases, (c) => `${c.place} ${c.start}`).values()].flatMap((some) => {
    const { place, start } = some[0]!, made = forecast(historyOf(place), start, start + Math.max(...some.map((c) => c.ahead)), version);
    return some.map((c) => ({ ...c, middle: NAMES.map((_, group) => inGroup(made.middle, c.ahead, group)),
      ...(ranges ? { ranges: NAMES.map((_, group) => made.range(group, c.ahead)) } : {}) }));
  });
}

const missOf = (c: Case, forecast: Two, group: number): number => Math.abs(forecast[group]! / c.came[group]! - 1);
const perStart = (rows: readonly Case[], of: (c: Case, i: number) => number): number => average(rows.map(of), rows.map((c) => c.start));

export type Score = { readonly groups: Two; readonly all: number };
/** Average miss of each group, every starting year counting once, and the average of both: the number that decides. */
export function score(rows: readonly Row[]): Score {
  const groups = NAMES.map((_, group) => perStart(rows, (_, i) => missOf(rows[i]!, rows[i]!.middle, group)));
  return { groups, all: mean(groups) };
}

export type Trial = { readonly version: Version; readonly rows: readonly Row[]; readonly score: Score };
export const trials = (cases: readonly Case[]): Trial[] =>
  VERSIONS.map((version) => ({ version, rows: forecastAll(cases, version) })).map((t) => ({ ...t, score: score(t.rows) }));

export const trialOf = (all: readonly Trial[], version: Version): Trial => all.find((t) => nameOf(t.version) === nameOf(version))!;

/** Lowest score. Equal to a thousandth of a point: the first in the list, which is nearer to the version in use. */
export function choose(all: readonly Trial[]): Trial {
  const lowest = Math.min(...all.map((t) => t.score.all));
  return all.find((t) => t.score.all < lowest + 0.00001)!;
}

/** How much better than the version in use, with the uncertainty that few starting years leave. */
export function against(own: readonly Row[], inUse: readonly Row[]): Skill {
  const both = (rows: readonly Row[]) => rows.map((c) => mean(NAMES.map((_, group) => missOf(c, c.middle, group))));
  return skill(both(own), both(inUse), own.map((c) => c.start));
}

// ---- the causes in Germany ----

export type Cause = { readonly start: number; readonly to: number; readonly group: number; readonly forecast: number; readonly came: number;
  readonly count: number; readonly thinner: number; readonly deaths: number; readonly migration: number };

/**
 * Splits forecast minus count into four parts that add up to the whole. `count`: people whom censuses took out, as far as they would still be alive.
 * `thinner`: after a census the same deaths fall on fewer people, so death rates are higher without anybody dying more. `deaths`: the other surprises of death
 * rates. `migration`: the same for moves.
 */
export function causes(history: History, start: number, to: number): Cause[] {
  const path = learn(history, start).middle, now = peopleIn(history, start), came = peopleIn(history, to), uncorrected = withoutCensuses(history, start, to);
  const ways = (real: History) => {
    const years = new Map(Array.from({ length: to - start }, (_, i) => [start + i, whatHappened(real, start + i)] as const));
    return [[false, false], [true, false], [false, true], [true, true]].map(([deaths, migration]) => project(now, (year) => ({
      ...path,
      longevity: { year, rates: deaths ? years.get(year)!.rates : deathRates(path, year), fall: bySex(() => new Float64Array(OLDEST + 1)), drift: 0 },
      migration: migration ? years.get(year)!.moved : path.migration,
    }), to));
  };
  const seen = ways(history), old = ways(uncorrected);
  return NAMES.map((_, group) => {
    const n = (people: People) => inGroup(people, people.men.length - 1, group);
    const [none, deaths, migration, all] = old.map(n) as [number, number, number, number];
    const count = n(seen[3]!) - n(came);
    return { start, to, group, forecast: none, came: n(came), count, thinner: all - n(came) - count,
      deaths: (none - deaths + migration - all) / 2, migration: (none - migration + deaths - all) / 2 };
  });
}

/** The count as it would have gone on if no census after `start` had corrected it: with all deaths and moves, but without the jump. */
export function withoutCensuses(history: History, start: number, to: number): History {
  const { people, deaths, moves, breaks } = history, old = new Map(people);
  for (let year = start; year < to; year += 1) {
    const died = deaths.get(year)!, next = (rows: ReadonlyMap<number, BySex<Ages>>) => bySex((sex) => aged(rows.get(year)![sex], died[sex]));
    const real = people.get(year + 1)!, expected = next(people);
    const moved = breaks.has(year + 1) ? moves.get(year) : bySex((sex) => real[sex].map((n, age) => n - expected[sex][age]!));
    if (!moved) throw new Error(`${history.place}: no registered moves in ${year}`);
    const without = next(old);
    old.set(year + 1, bySex((sex) => Float64Array.from(real[sex], (n, age) => (age === 0 ? n : Math.max(0, without[sex][age]! + moved[sex][age]!)))));
  }
  return { ...history, people: old, breaks: new Set([...breaks].filter((year) => year <= start)) };
}

/** Death rates and migration of one year. Across a break the new count says nothing about them: there the old count, the deaths and the registered moves do. */
function whatHappened(history: History, year: number): { rates: BySex<Ages>; moved: BySex<Ages> } {
  const { people, deaths, moves, breaks } = history, before = people.get(year)!;
  if (breaks.has(year + 1)) {
    const died = deaths.get(year)!, moved = moves.get(year);
    if (!moved) throw new Error(`${history.place}: no registered moves in ${year}`);
    const after = bySex((sex) => aged(before[sex], died[sex]).map((n, age) => n + moved[sex][age]!));
    const lived = (sex: "men" | "women", age: number) => (before[sex][age]! + (age === 0 ? before : after)[sex][age]!) / 2;
    return { rates: bySex((sex) => died[sex].map((n, age) => n / Math.max(0.5, lived(sex, age)))), moved };
  }
  const rates = pastDeathRates(history, year), after = people.get(year + 1)!;
  const expected = bySex((sex) => survivors(before[sex], rates[sex]));
  return { rates, moved: bySex((sex) => after[sex].map((n, age) => n - expected[sex][age]!)) };
}

export const germanCauses = (): Cause[] => CHECK.starts.flatMap((start) =>
  AHEAD.map((ahead) => start + ahead).filter((to) => to <= 2025).flatMap((to) => causes(historyOf("DE"), start, to)));

// ---- tables for OLDER.md ----

const percent = (n: number, digits = 2): string => `${(100 * n).toFixed(digits)}%`;
const signed = (n: number, digits = 1): string => `${n < 0 ? "-" : "+"}${Math.abs(100 * n).toFixed(digits)}%`;
export const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
const germany = <T extends Case>(rows: readonly T[]): T[] => rows.filter((c) => c.place === "DE");

export function causeTable(list: readonly Cause[]): string {
  const head = ["From", "For", "Age", "Forecast, thousands", "Counted", "Whole miss", "Census, people", "Census, death rates",
    "Death rates fell slower", "Migration"];
  return table(head, list.map((c) => {
    const share = (n: number) => signed(n / c.came), thousands = (n: number) => String(Math.round(n / 1000));
    const parts = [c.forecast - c.came, c.count, c.thinner, c.deaths, c.migration].map(share);
    return [c.start, c.to, NAMES[c.group]!, thousands(c.forecast), thousands(c.came), ...parts];
  }));
}

/** Average share of each cause where the outcome lies in the check, every start counting once. The last row of each group stops before Covid. */
export function shareTable(list: readonly Cause[]): string {
  const spans = [["2015 to 2025", 2025], ["2015 and 2020", 2020]] as const;
  const head = ["Age", "Outcomes", "Whole miss", "Census, people", "Census, death rates", "Death rates fell slower", "Migration"];
  return table(head, NAMES.flatMap((name, group) =>
    spans.map(([years, last]) => {
      const some = list.filter((c) => c.group === group && c.to >= 2015 && c.to <= last);
      const share = (of: (c: Cause) => number) => signed(average(some.map((c) => of(c) / c.came), some.map((c) => c.start)));
      const parts = (["count", "thinner", "deaths", "migration"] as const).map((cause) => share((c) => c[cause]));
      return [name, years, share((c) => c.forecast - c.came), ...parts];
    })));
}

export function versionTable(all: readonly Trial[]): string {
  return table(["Version", ...NAMES, "Average", ...NAMES.map((n) => `Germany, ${n}`), "Germany, average"], all.map(({ version, rows, score: s }) => {
    const de = score(germany(rows));
    return [nameOf(version), ...s.groups.map((n) => percent(n)), percent(s.all, 3), ...de.groups.map((n) => percent(n)), percent(de.all)];
  }));
}

/** The simple rule of replay.ts on the same cases, for scale. */
export const simpleScore = (cases: readonly Case[]): Score => score(cases.map((c) => ({ ...c, middle: c.simple })));

export function rangeTable(part: string, cases: readonly Case[], versions: readonly Version[]): string {
  const held = (rows: readonly Row[], group: number) => perStart(rows, (_, i) => hit(rows[i]!.ranges![group]!, rows[i]!.came[group]!));
  const width = (rows: readonly Row[], group: number) =>
    perStart(rows, (_, i) => (rows[i]!.ranges![group]!.high - rows[i]!.ranges![group]!.low) / rows[i]!.came[group]!);
  return table(["Part", "Version", "Places", "Cases", ...NAMES.flatMap((n) => [`${n}: held`, "width"])], versions.flatMap((version) => {
    const all = forecastAll(cases, version, true);
    return ([["all", all], ["Germany", germany(all)]] as const).map(([name, rows]) =>
      [part, nameOf(version), name, rows.length, ...NAMES.flatMap((_, group) => [percent(held(rows, group), 0), percent(width(rows, group), 1)])]);
  }));
}

/** How fast death rates fell: learned at the start, and what came up to the last year before Covid, on the count without a census after the start. */
export function fallTable(history: History, starts: readonly number[], last = 2019): string {
  const bands = [[65, 85, 5], [85, 95, 1]] as const;
  return table(["Start", "65 to 84: learned", "came", "85 to 94: learned", "came"], starts.map((start) => {
    const { fall } = learn(history, start).middle.longevity, old = withoutCensuses(history, start, last + 1), years = [2, 1, 0];
    return [start, ...bands.flatMap(([from, to, step]) => {
      const learned = mean([fall.men, fall.women].flatMap((row) => Array.from({ length: to - from }, (_, i) => row[from + i]!)));
      const now = years.map((y) => last - y), then = years.map((y) => start - 1 - y), rate = (some: readonly number[]) => deathRate(old, some, from, to, step);
      return [percent(learned, 1), percent((rate(then) - rate(now)) / (last + 1 - start), 1)];
    })];
  }));
}

/** In logs, men and women and every step of age counting the same. */
function deathRate({ people, deaths }: History, years: readonly number[], from: number, to: number, step: number): number {
  const ages = Array.from({ length: (to - from) / step }, (_, i) => from + i * step);
  return mean((["men", "women"] as const).flatMap((sex) => ages.map((age) => {
    const lived = sum(years.map((y) => (sum(people.get(y)![sex], age, age + step) + sum(people.get(y + 1)![sex], age, age + step)) / 2));
    return Math.log(sum(years.map((y) => sum(deaths.get(y)![sex], age, age + step))) / lived);
  })));
}

/** Average miss by the year of the outcome: shows whether a gain comes from one shock. */
export function outcomeTable(cases: readonly Case[], versions: readonly Version[]): string {
  const rows = versions.map((version) => forecastAll(cases, version)), years = [...new Set(cases.map((c) => c.start + c.ahead))].sort((a, b) => a - b);
  return table(["Outcome", "Cases", ...versions.flatMap((v) => NAMES.map((n) => `${nameOf(v)}: ${n}`))], years.map((year) => {
    const some = rows.map((all) => all.filter((c) => c.start + c.ahead === year));
    return [year, some[0]!.length, ...some.flatMap((of) => score(of).groups.map((n) => percent(n)))];
  }));
}

/** Germany from the newest count on. No test: nobody knows what will come. */
export function futureTable(history: History, start: number, versions: readonly Version[]): string {
  const made = versions.map((version) => forecast(history, start, start + AHEAD.at(-1)!, version)), millions = (n: number) => (n / 1e6).toFixed(2);
  const cell = ({ low, middle, high }: Range) => `${millions(middle)} (${millions(low)} to ${millions(high)})`;
  return table(["1 January", ...versions.flatMap((v) => NAMES.map((n) => `${nameOf(v)}: ${n}`))], AHEAD.map((ahead) =>
    [start + ahead, ...made.flatMap(({ range }) => NAMES.map((_, group) => cell(range(group, ahead))))]));
}

export function driftTable(places: readonly string[], start: number): string {
  return table(["Country", "First 1 January after the census", "Years since the one before", "45 to 64", "65 to 84", "85 and older"], places.flatMap((place) =>
    corrections(historyOf(place), start).map((c) => [place, c.census, c.years, ...c.by.map((n) => signed(Math.exp(n) - 1))])));
}

/** The choice as written in OLDER.md. */
export const written = (page: string): Version | undefined => VERSIONS.find((v) => page.includes(`**Chosen on the open part: ${nameOf(v)}.**`));

function main(what: string | undefined): void {
  const page = readFileSync(new URL("OLDER.md", import.meta.url), "utf8");
  if (what === "causes") {
    const all = germanCauses(), fall = fallTable(historyOf("DE"), [1995, ...CHECK.starts.slice(0, 3)]);
    return console.log([shareTable(all), causeTable(all), fall, driftTable(["DE"], 2026)].join("\n\n"));
  }
  if (what !== "open" && what !== "check") throw new Error("say causes, open or check");
  const chosen = written(page);
  if (what === "check" && !chosen) throw new Error("first the choice of the open part has to stand in OLDER.md");
  const cases = casesOf(what === "open" ? OPEN : CHECK), all = trials(cases), best = choose(all), shown = chosen ?? best.version;
  const { better, standardError } = against(trialOf(all, shown).rows, trialOf(all, IN_USE).rows);
  const simple = simpleScore(cases), shownBoth = nameOf(shown) === nameOf(IN_USE) ? [IN_USE] : [IN_USE, shown];
  console.log(`${cases.length} cases, ${new Set(cases.map((c) => c.place)).size} places\n\n${versionTable(all)}\n`);
  console.log(`simple rule ${simple.groups.map((n) => percent(n)).join(", ")}, average ${percent(simple.all, 3)}`);
  console.log(`lowest: ${nameOf(best.version)}`);
  console.log(`${nameOf(shown)} against the one in use: ${percent(better)} better, `
    + `standard error ${percent(standardError)}\n`);
  console.log(`${rangeTable(what, cases, shownBoth)}\n\n${outcomeTable(cases, shownBoth)}`);
  if (what === "check") console.log(`\n${futureTable(historyOf("DE"), 2026, shownBoth)}`);
}

if (import.meta.main) main(process.argv[2]);
