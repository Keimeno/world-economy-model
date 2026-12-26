// XX, a country that does not exist, 40 years ahead: people, contributors, pensioners and what the flat pension costs, by the same blocks as a real country.
import { pathAt, type Position } from "../../blocks/people/learn.ts";
import { project } from "../../blocks/people/project.ts";
import type { People } from "../../blocks/people/types.ts";
import { points, reached, yearAverage, type AgesInLaw, type Profile } from "../../blocks/pensioners/points.ts";
import { contributors, relativePay } from "../../blocks/work/contributors.ts";
import { midYear, workHistory, type WorkHistory } from "../../blocks/work/history.ts";
import { rates, type Shares } from "../../blocks/work/rates.ts";
import type { Economy } from "../../packages/lives/index.ts";
import type { Model } from "../../packages/runner/index.ts";
import { alwaysThere, amount, LAW, regularAges, residenceShare, type Law } from "../../rules/xx/pension/pension.ts";
import { economy, now, people as learned, yearsToLive } from "./country.ts";
import { countWork, history, LAST_COUNT } from "./population.ts";

export const START = LAST_COUNT, END = START + 40;
/** The last year with figures about work and pensions. */
const KNOWN = START - 1;

export type Way = Position & { readonly work?: number };
export type Outlook = {
  readonly people: People;
  readonly regularAge: (birthYear: number) => number;
  /** Shares at work by age, and what they are weighted with. */
  readonly atWork: (year: number) => Shares;
  /** Indexes, 1 in 2026. */
  readonly contributors: readonly number[];
  readonly pensioners: readonly number[];
  /** Flat pensions as a share of all insured pay. */
  readonly cost: readonly number[];
};

/** Share of the full flat pension for somebody of a birth year who starts at the regular age, by the law of that year. */
function flatShare(law: Law, regularAge: (birthYear: number) => number, born: number): number {
  const age = regularAge(born), year = born + Math.floor(age / 12);
  return residenceShare(law, alwaysThere(law, age, year), year);
}

/** Everybody gets the flat pension at the regular age, nobody earlier and nobody for disability or as a widow. */
function profileOf(law: Law, regularAge: (birthYear: number) => number): Profile {
  const from = KNOWN - 105, nobody = new Float64Array(101), none = { men: nobody, women: nobody }, still = { men: 0, women: 0 };
  const byBirthYear = Array.from({ length: END - from + 1 }, (_, i) => flatShare(law, regularAge, from + i));
  const old = { from, byBirthYear, growth: 0, starts: { early: 0, between: 0, after45Years: 0, regular: 1 } };
  return { year: KNOWN, old: { men: old, women: old }, disability: none, widowed: none, trend: { disability: still, widowed: still } };
}

const agesIn = (retirementAge: (birthYear: number) => number): AgesInLaw =>
  ({ retirementAge, earliestAge: (_, born) => retirementAge(born), longInsuredAge: retirementAge, extraVolume: () => 0 });

/** What was counted does not change with a question about later years, so it follows the law of today and the middle path. */
const usualAges = regularAges(LAW, yearsToLive());
/** Whoever was near the pension by then had a regular age that was set, whatever the path. */
const count = (times: number) => countWork(usualAges, economy(yearsToLive(), times).averagePay(KNOWN));
const counts = new Map<number, { readonly seen: WorkHistory; readonly pay: ReturnType<typeof relativePay> }>();
function workOf(times: number) {
  const known = counts.get(times);
  if (known) return known;
  const { employees, near, survey, insured } = count(times), years = [...history.people.keys()].filter((year) => year >= 2005);
  const rows = years.map((year) => history.people.get(year)!);
  const counted: People = { place: "XX", from: years[0]!, men: rows.map((r) => r.men), women: rows.map((r) => r.women) };
  const result = { seen: workHistory(counted, employees, near), pay: relativePay(survey, insured) };
  counts.set(times, result);
  return result;
}

/** `way`: where life expectancy, births, migration and work lie in their ranges, 0 = middle. `times`: all money in another unit. */
export function outlook(law: Law = LAW, { work = 0, ...position }: Way = {}, times = 1): Outlook {
  const money: Economy = economy(yearsToLive(position), times), regularAge = regularAges(law, money.yearsToLive);
  const people = project(now, pathAt(learned, position), END + 1), { seen, pay } = workOf(times);
  const atWork = rates(seen, KNOWN, regularAge).at(work), profile = profileOf(law, regularAge);
  const paying = contributors(people, atWork, pay).slice(0, -1), pensioners = points(people, profile, agesIn(regularAge), KNOWN);
  /** The blocks give growth only. The level of the first year is counted here: full flat pensions, and average pay times people weighted by pay. */
  const first = atWork(START), all = yearAverage(people, START), sum = (row: Float64Array) => row.reduce((a, b) => a + b, 0);
  const firstPay = sum(midYear(people.men[0]!).map((n, age) => n * first.men[age]! * pay.men[age]!))
    + sum(midYear(people.women[0]!).map((n, age) => n * first.women[age]! * pay.women[age]!));
  const firstPensions = sum(all.men.map((n, age) => (n + all.women[age]!) * reached(age, regularAge(START - age)) * flatShare(law, regularAge, START - age)));
  const cost = pensioners.map((volume, i) => {
    const year = START + i, flat = 12 * amount(law, "flat_full", year, money);
    return (firstPensions * volume * flat) / (firstPay * paying[i]! * money.averagePay(year));
  });
  return { people, regularAge, atWork, contributors: paying, pensioners, cost };
}

/** For the runner: the law is the setting, everything else is drawn. */
export const model: Model<Law> = (law, draw) => {
  const way = { longevity: draw("longevity"), births: draw("births"), migration: draw("migration"), work: draw("work") };
  const { contributors, pensioners, cost } = outlook(law, way);
  return { contributors: contributors.at(-1)!, pensioners: pensioners.at(-1)!, cost: cost.at(-1)! };
};

const ends = { low: -1, middle: 0, high: 1 };
export const UNCERTAIN = { longevity: ends, births: ends, migration: ends, work: ends };
/** An invented guess at what moves together: a rich country has longer lives, more people coming and more work. */
export const THEMES = { "rich country": { longevity: 1, migration: 1, work: 1 } } as const;
