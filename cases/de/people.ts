// Germany's population from any 1 January on: our own forecast, and the same calculator with the assumptions of the Federal Statistical Office.
import { bySex, OLDEST, peopleIn, sum, type Ages, type BySex, type History } from "../../blocks/people/history.ts";
import { learn, pastDeathRates, SETTINGS, type Settings } from "../../blocks/people/learn.ts";
import { lifeExpectancy, mothers, project, type PathByYear } from "../../blocks/people/project.ts";
import { projectWithRanges, type Forecast } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { readPeople, table } from "./facts.ts";

export type Options = {
  /** Last 1 January. */
  readonly to?: number;
  readonly settings?: Settings;
  /** To save reading the file again. */
  readonly history?: History;
};

/** The last 1 January with people by age. */
export const newest = (history: History): number => Math.max(...history.people.keys());

/** Uses what was known on 1 January of `knownUntil`; without it the newest count, so this is the forecast of today. Ranges are tested for 20 years only. */
export function forecast(knownUntil?: number, { to, settings = SETTINGS, history = readPeople() }: Options = {}): Forecast {
  const start = knownUntil ?? newest(history);
  return projectWithRanges(history, start, to ?? start + 20, settings);
}

/** Variants 1, 2 and 3 of the 16th coordinated projection of 11 December 2025. They differ in migration only; 2 is the moderate one. */
export type Variant = 1 | 2 | 3;
const ASSUMED = table("people/office-2025.assumptions.csv");
/** The projection starts from the people of 31 December 2024. */
const OFFICE_START = 2025, LAST = 2070;

/** What the office assumes for a year, on straight lines between the years it names, and flat after the last. */
export function assumed(figure: string, of: string, variant: string, year: number): number {
  const points = ASSUMED.filter((r) => r.figure === figure && r.of === of && r.variant === variant).map((r) => [Number(r.year), Number(r.value)] as const);
  const after = points.findIndex(([y]) => y >= year);
  if (!points.length || after === 0 && points[0]![0] > year) throw new Error(`no assumption on ${figure} (${of}, ${variant}) for ${year}`);
  if (after < 1) return points.at(after)![1];
  const [y0, v0] = points[after - 1]!, [y1, v1] = points[after]!;
  return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0);
}

/** The assumptions as a path. Everything that starts from it is a calculation of 2025 or later, never one for an earlier replay. */
export function officePath(history: History, variant: Variant = 2): PathByYear {
  const { births } = learn(history, OFFICE_START).middle, before = OFFICE_START - 1;
  const perWoman = history.births.get(before)! / mothers(history.people.get(before)!.women, history.people.get(OFFICE_START)!.women);
  const fertility = (year: number) => assumed("births per woman", "women", "G2", year);
  const longevity = officeLongevity(history), ages = officeMovers(history);
  return (year) => {
    const net = assumed("net migration", "all", `W${variant}`, year);
    return {
      longevity,
      // Our births per woman count women of 20 to 39 only, so theirs gives the change, not the level.
      births: { ...births, year, perWoman: (perWoman * fertility(year)) / fertility(before) },
      migration: bySex((sex) => ages[sex].map((share) => share * net)),
    };
  };
}

/** The office's people of 2025, or the newest count, moved on with the office's assumptions. */
export function withOfficeAssumptions(variant: Variant = 2, start = OFFICE_START, to = LAST + 1, history = readPeople()): People {
  if (start < OFFICE_START) throw new Error(`the office's assumptions were published in December 2025, not known on 1 January ${start}`);
  return project(peopleIn(history, start), officePath(history, variant), to);
}

/** Death rates of 2024. They fall by one share below 65 and another from 65 on, so that life expectancy in 2070 is that of the office. */
function officeLongevity(history: History) {
  const year = OFFICE_START - 1, rates = pastDeathRates(history, year);
  const fall = bySex((sex) => {
    const in2070 = (young: number, old: number) => rates[sex].map((rate, age) => rate * Math.exp(-(age < 65 ? young : old) * (LAST - year)));
    const goal = (age: number) => assumed(`life expectancy at ${age}`, sex, "L2", LAST);
    const old = solve((share) => lifeExpectancy(in2070(0, share), 65) - goal(65));
    const young = solve((share) => lifeExpectancy(in2070(share, old)) - goal(0));
    return Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age < 65 ? young : old));
  });
  return { year, rates, fall, drift: 0 };
}

/** Net migration by age as in 2019, 2023 and 2024, as the office has it, half men and half women, as in its results. The shares of both add up to 1. */
function officeMovers({ moves }: History): BySex<Ages> {
  return bySex((sex) => {
    const some = [2019, 2023, 2024].map((year) => moves.get(year)![sex]);
    // Babies who come in the year of their birth are already in the babies alive per birth.
    const net = some[0]!.map((_, age) => (age > 0 ? sum(some.map((row) => row[age]!)) : 0)), all = sum(net);
    return net.map((n) => n / all / 2);
  });
}

/** Where a rising function of a yearly share between 0 and 10% crosses zero. */
function solve(rising: (share: number) => number): number {
  let low = 0, high = 0.1;
  if (rising(low) > 0 || rising(high) < 0) throw new Error("no yearly fall between 0 and 10% reaches the life expectancy of the office");
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (rising(middle) < 0) low = middle;
    else high = middle;
  }
  return low;
}

/** Age groups as the office prints them: first age, and the first age no longer in it. */
export const AGE_GROUPS = { all: [0], "0-19": [0, 20], "20-64": [20, 65], "20-66": [20, 67], "65+": [65], "67+": [67], "80+": [80] } as const;
export type AgeGroup = keyof typeof AGE_GROUPS;

/** People of an age group on 31 December, the day the office's tables are for: our 1 January of the year after. */
export function atYearEnd({ from, men, women }: People, year: number, group: AgeGroup): number {
  const [first, end] = AGE_GROUPS[group] as readonly [number, number?], i = year + 1 - from;
  return sum(men[i]!, first, end) + sum(women[i]!, first, end);
}

const printed = new Map(table("people/office-2025.csv").map((r) => [[r.variant, r.year, r.figure, r.of].join(), Number(r.persons)]));
/** A result the office printed: people on 31 December by age group, or births, deaths and net migration of the year by sex. */
export function office(variant: Variant, year: number, figure: "people" | "births" | "deaths" | "migration", of: AgeGroup | "men" | "women"): number {
  const n = printed.get([variant, year, figure, of].join());
  if (n === undefined) throw new Error(`office-2025.csv: no ${figure} ${of} ${year} in variant ${variant}`);
  return n;
}
