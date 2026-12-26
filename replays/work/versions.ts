// Part A of RULES.md: 26 versions of the rule for the share at work, put back to past years in 34 other countries, and three kinds of range.
import { existsSync } from "node:fs";
import type { People } from "../../blocks/people/types.ts";
import { ratesByBirthYear, type BirthYearSettings } from "../../blocks/work/by-birth-year.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { bySex, GROUPS, workHistory, type Employees, type WorkHistory } from "../../blocks/work/history.ts";
import { rates, SETTINGS, yearlySwing, type Shares } from "../../blocks/work/rates.ts";
import { between } from "../../blocks/work/replay.ts";
import { FACTS, readPeople, table } from "../../cases/de/facts.ts";
import { label } from "../../cases/de/work.ts";
import { average, intervalScore, rangeOf, type Range } from "../../packages/runner/index.ts";

type Kind = { readonly kind: "stays" | "by age" } | { readonly kind: "by birth year"; readonly settings: BirthYearSettings };
export type Version = { readonly name: string } & Kind;
export const STAYS: Version = { name: "stays", kind: "stays" }, BY_AGE: Version = { name: "by age", kind: "by age" };

const YES_NO = [true, false], KEPT = [1, 0.75, 0.5];
const byBirthYear = [false, true].flatMap((both) => [5, 10].flatMap((stepYears) => YES_NO.flatMap((withoutCycle) => KEPT.map((kept): Version => ({
  name: `${both ? "both" : "by birth year"}, ${stepYears} years, cycle ${withoutCycle ? "out" : "in"}, ${kept * 100}% kept`,
  kind: "by birth year", settings: { stepYears, withoutCycle, kept, both },
})))));
export const VERSIONS: readonly Version[] = [STAYS, BY_AGE, ...byBirthYear];

export const OPEN_UNTIL = 2014, LOCKED_UNTIL = 2025;
/** The years ahead that decide, and those that are only shown. */
export const DECIDING = [5, 10] as const, SHOWN = [1, 3] as const;
/** Known years that a start needs before it. */
const NEEDED = 10;
/** The later columns of the same table. Nobody loaded them before the choice was committed. */
const LATER = "de-work/abroad-2015-2025.csv";

export type Place = { readonly code: string; readonly people: People; readonly employees: Employees; readonly history: WorkHistory };

/** Employees of 34 other countries up to `until`, with their people. The survey has no usable count from 65 on, so there it is 0. */
export function places(until: number): Place[] {
  const cells = new Map<string, number>(), codes = new Set<string>();
  const read = (file: string) => {
    for (const { place, sex, age, ...years } of table(file)) {
      codes.add(place!);
      for (const [year, value] of Object.entries(years)) if (value && Number(year) <= until) cells.set([place, sex, age, year].join(), 1000 * Number(value));
    }
  };
  read("de-work/abroad.csv");
  if (until > OPEN_UNTIL) {
    if (!existsSync(new URL(LATER, FACTS))) throw new Error(`${LATER} is not there: the locked years were not loaded`);
    read(LATER);
  }
  return [...codes].sort().map((code) => {
    const known = readPeople(code).people, last = Math.min(until, Math.max(...known.keys())), from = Math.min(...known.keys());
    const seen: Employees = new Map(Array.from({ length: last - 1982 }, (_, i) => 1983 + i).filter((year) => known.has(year))
      .map((year) => [year, bySex((sex) => GROUPS.map((group) => cells.get([code, sex, label(group), year].join()) ?? 0))] as const)
      .filter(([, row]) => [...row.men, ...row.women].filter((n) => n > 0).length === 2 * (GROUPS.length - 1)));
    const all = Array.from({ length: last + 1 - from }, (_, i) => known.get(from + i));
    const people: People = { place: code, from, men: all.map((r) => r?.men as Float64Array), women: all.map((r) => r?.women as Float64Array) };
    return { code, people, employees: seen, history: workHistory(people, seen) };
  });
}

/** Everybody counts the same abroad: there is no pay by age for these countries, and no law on the retirement age. */
const SAME = bySex(() => new Float64Array(101).fill(1));
const AT_65 = () => 65 * 12;

function ruleOf(version: Version, history: WorkHistory, start: number): (year: number) => Shares {
  if (version.kind === "by birth year") return ratesByBirthYear(history, start, AT_65, version.settings);
  const { middle } = rates(history, start, AT_65), today = middle(start);
  return version.kind === "by age" ? middle : () => today;
}

export type Case = {
  readonly place: string;
  readonly start: number;
  readonly ahead: number;
  /** Growth of the number of employees since the start: what came, and what each version said, in the order of the versions. */
  readonly came: number;
  readonly said: readonly number[];
  /** The 80% range of "by age", as a factor on the middle; and the usual surprise after so many years in this country, in logs. */
  readonly swing: { readonly low: number; readonly high: number; readonly size: number };
};

/** Every country and start with ten known years before it and an outcome from `first` to `last`. */
export function casesOf(all: readonly Place[], versions: readonly Version[], first: number, last: number, horizons: readonly number[] = DECIDING): Case[] {
  return all.flatMap(({ code, people, employees, history }) => {
    const known = [...history.shares.keys()], has = (from: number, to: number) => span(from, to).every((year) => history.shares.has(year));
    const total = (year: number) => sum([...employees.get(year)!.men, ...employees.get(year)!.women]);
    return known.filter((start) => has(start - NEEDED, start)).flatMap((start) => {
      const ends = horizons.map((ahead) => start + ahead).filter((year) => year >= first && year <= last && history.shares.has(year));
      if (ends.length === 0) return [];
      const rules = versions.map((version) => ruleOf(version, history, start)), { middle, at } = rates(history, start, AT_65);
      const swing = yearlySwing(history, known.filter((year) => year <= start)), now = between(people, start, Math.max(...ends));
      const growth = (rule: (year: number) => Shares, ahead: number) => contributors({ ...now, men: pick(now.men, ahead), women: pick(now.women, ahead) },
        (year) => rule(year === start ? start : start + ahead), SAME)[1]!;
      return ends.map((year): Case => {
        const ahead = year - start, central = growth(middle, ahead);
        return {
          place: code, start, ahead, came: total(year) / total(start), said: rules.map((rule) => growth(rule, ahead)),
          swing: { low: growth(at(-1), ahead) / central, high: growth(at(1), ahead) / central, size: swing.size * Math.sqrt(ahead) },
        };
      });
    });
  });
}

/** First year and the one that is asked for: nothing in between is needed. */
const pick = (rows: readonly Float64Array[], ahead: number): Float64Array[] => [rows[0]!, rows[ahead]!];

/** Average miss of a version as a share of what came: within an outcome year all countries count the same, and every outcome year counts once. */
export const missOf = (cases: readonly Case[], version: number): number =>
  average(cases.map((c) => Math.abs(c.said[version]! / c.came - 1)), cases.map((c) => c.start + c.ahead));

/** The number by which the rule is chosen: the miss after 5 and after 10 years, each divided by that of "stays", averaged. */
export const scoreOf = (cases: readonly Case[], version: number, stays: number): number =>
  sum(DECIDING.map((ahead) => {
    const some = cases.filter((c) => c.ahead === ahead);
    return missOf(some, version) / missOf(some, stays);
  })) / DECIDING.length;

export const RANGES = ["yearly swings of men of 25 to 54", "past misses of the rule elsewhere", "the same misses in swings of the own country"] as const;
/** Fewer past misses than this do not show the tails (packages/runner/ranges.ts). */
const ENOUGH = 9;

/**
 * The three 80% ranges of one case, as growth since the start. `past` may hold any cases: only those of other countries with an outcome known at the start
 * count. Too few misses after 10 years: those after 5 stand in and grow with the root of time.
 */
export function rangesOf(c: Case, version: number, past: readonly Case[]): (Range | undefined)[] {
  const middle = c.said[version]!, known = past.filter((p) => p.place !== c.place && p.start + p.ahead <= c.start);
  const range = (low: number, high: number): Range => ({ low: middle * Math.min(1, low), middle, high: middle * Math.max(1, high) });
  const swings = range(c.swing.low, c.swing.high), ahead = [c.ahead, ...DECIDING].find((years) => known.filter((p) => p.ahead === years).length >= ENOUGH);
  if (ahead === undefined || ahead > c.ahead) return [swings, undefined, undefined];
  const seen = known.filter((p) => p.ahead === ahead), grown = Math.sqrt(c.ahead / ahead), off = seen.map((p) => Math.log(p.came / p.said[version]!) * grown);
  // The swing of a case already grows with the root of its years.
  const plain = rangeOf(off), scaled = rangeOf(off.map((x, i) => x / (seen[i]!.swing.size * grown)));
  return [
    swings,
    range(Math.exp(plain.low), Math.exp(plain.high)),
    range(Math.exp(scaled.low * c.swing.size), Math.exp(scaled.high * c.swing.size)),
  ];
}

export type RangeRow = { readonly cases: number; readonly score: readonly number[]; readonly held: readonly number[]; readonly width: readonly number[] };

/** Score, share of cases inside, and width of the three ranges, on the cases in which all three exist. Shares of what came. */
export function rangeRow(cases: readonly Case[], version: number, past: readonly Case[]): RangeRow {
  const some = cases.map((c) => ({ c, ranges: rangesOf(c, version, past) })).filter(({ ranges }) => ranges.every((r) => r !== undefined));
  const years = some.map(({ c }) => c.start + c.ahead);
  const of = (measure: (range: Range, came: number) => number) =>
    RANGES.map((_, kind) => average(some.map(({ c, ranges }) => measure(ranges[kind]!, c.came)), years));
  return {
    cases: some.length,
    score: of((range, came) => intervalScore(range, came) / came),
    held: of((range, came) => (came >= range.low && came <= range.high ? 1 : 0)),
    width: of((range, came) => (range.high - range.low) / came),
  };
}

const span = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);
