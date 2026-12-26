// The people of XX, a country that does not exist, made by a formula of its own from invented numbers (invented.json). They come in the form in which the
// blocks get the figures of a real country, and `later` tells how the formula goes on, so that a forecast can be held against it.
import type { BySex, History } from "../../blocks/people/history.ts";
import { GROUPS, agesOf, midYear, type Employees, type NearPension } from "../../blocks/work/history.ts";
import type { InsuredPay, PaySurvey } from "../../blocks/work/contributors.ts";
import type { People } from "../../blocks/people/types.ts";
import invented from "./invented.json" with { type: "json" };

export type Sex = "men" | "women";
const { people: made, work, pay } = invented, OLDEST = 100;
const both = <T>(make: (sex: Sex) => T): BySex<T> => ({ men: make("men"), women: make("women") });
const ages = (n: (age: number) => number): Float64Array => Float64Array.from({ length: OLDEST + 1 }, (_, age) => n(age));

/** Deaths per person and year: rising by the same share with every year of age, falling by the same share every year. */
export function deathRate(sex: Sex, age: number, year: number): number {
  const { always, newborn, at60, rise, fall } = made.death;
  return (always + at60[sex] * Math.exp(rise * (age - 60)) + (age === 0 ? newborn : 0)) * Math.exp(-fall * (year - made.first));
}

/** Everybody on the first 1 January: births have grown until then, with a wave of large birth years. */
function atFirst(sex: Sex): Float64Array {
  const { height, peakAge, years } = made.wave;
  let alive = 1;
  return ages((age) => {
    if (age > 0) alive *= Math.exp(-deathRate(sex, age - 1, made.first));
    const born = made.birthsAtFirst * Math.exp(-made.birthsGrowth * age) * (1 + height * Math.cos((2 * Math.PI * (age - peakAge)) / years));
    return born * alive * (sex === "men" ? made.boys : 1 - made.boys);
  });
}

const bell = ages((age) => (age === 0 ? 0 : Math.exp(-(((age - made.migration.age) / made.migration.width) ** 2) / 2)));
const moving = bell.map((x) => (x * made.migration.net) / 2 / bell.reduce((sum, y) => sum + y, 0));

type Year = { readonly people: BySex<Float64Array>; readonly deaths: BySex<Float64Array>; readonly births: number };

/** One year: the deaths fall half before the birthday and half after it. */
function next(people: BySex<Float64Array>, year: number): Year {
  const deaths = both(() => ages(() => 0)), after = both((sex) => {
    const row = ages(() => 0);
    people[sex].forEach((n, age) => {
      const older = Math.min(OLDEST, age + 1), rate = (deathRate(sex, age, year) + deathRate(sex, older, year)) / 2, dead = n * (1 - Math.exp(-rate));
      deaths[sex][age]! += dead / 2;
      deaths[sex][older]! += dead / 2;
      row[older]! += n - dead;
    });
    return row.map((n, age) => n + moving[age]!);
  });
  const mothers = (row: Float64Array) => row.slice(20, 40).reduce((sum, n) => sum + n, 0) / 20;
  const births = (made.birthsPerWoman * (mothers(people.women) + mothers(after.women))) / 2;
  after.men[0] = births * made.aliveAtYearEnd * made.boys;
  after.women[0] = births * made.aliveAtYearEnd * (1 - made.boys);
  return { people: after, deaths, births };
}

function run(to: number): History {
  const people = new Map([[made.first, both(atFirst)]]), deaths = new Map<number, BySex<Float64Array>>(), births = new Map<number, number>();
  for (let year = made.first; year < to; year += 1) {
    const step = next(people.get(year)!, year);
    people.set(year + 1, step.people);
    deaths.set(year, step.deaths);
    births.set(year, step.births);
  }
  return { place: "XX", people, deaths, births, moves: new Map(), breaks: new Set() };
}

/** What the statistics office of XX would have counted until 1 January 2026. */
export const LAST_COUNT = made.last;
export const history: History = run(LAST_COUNT);

/** How the same formula goes on. No forecast may see it. */
export function later(to: number): People {
  const all = [...run(to).people].filter(([year]) => year >= LAST_COUNT).map(([, row]) => row);
  return { place: "XX", from: LAST_COUNT, men: all.map((r) => r.men), women: all.map((r) => r.women) };
}

/** Share of an age at work in the middle of a year. Work ends around the regular age of the birth year, and the two move together. */
export function atWork(sex: Sex, age: number, year: number, regularAge: (birthYear: number) => number): number {
  if (age < 15 || age >= work.end) return 0;
  const most = work.most[sex] + (sex === "women" ? work.womenRise * (year - work.last) : 0), grown = Math.min(1, (age - 14) / (work.growsUntil - 14));
  const limit = (regularAge(year - age) + regularAge(year - age - 1)) / 24, { perYear, halfBefore } = work.leaving;
  return (most * grown) / (1 + Math.exp(perYear * (age - limit + halfBefore)));
}

/** Pay a year of an age and sex, in XXX of the year of the survey. */
const earns = (sex: Sex, age: number, averagePay: number): number =>
  averagePay * pay[sex] * (pay.young + (1 - pay.young) * Math.min(1, (age - 15) / (pay.fullAge - 15)));

export type Counted = { readonly employees: Employees; readonly near: NearPension; readonly survey: PaySurvey; readonly insured: InsuredPay };

/** What offices count of work: employees by age group, those of 63, 64 and 65, and the pay of the last year. */
export function countWork(regularAge: (birthYear: number) => number, averagePay: number): Counted {
  const at = (sex: Sex, age: number, year: number) => midYear(history.people.get(year)![sex])[age]! * atWork(sex, age, year, regularAge);
  const years = Array.from({ length: work.last - work.first + 1 }, (_, i) => work.first + i);
  const inGroup = (sex: Sex, group: number, of: (age: number) => number) => agesOf(group).reduce((sum, age) => sum + at(sex, age, work.last) * of(age), 0);
  const payOf = (sex: Sex, groups: readonly number[]) => {
    const sum = (of: (age: number) => number) => groups.reduce((total, group) => total + inGroup(sex, group, of), 0);
    return sum((age) => earns(sex, age, averagePay)) / sum(() => 1);
  };
  const groups = GROUPS.map((_, i) => i), between = (from: number, to: number) => groups.filter((i) => GROUPS[i]! >= from && GROUPS[i]! < to);
  return {
    employees: new Map(years.map((year) => [year, both((sex) => groups.map((g) => agesOf(g).reduce((sum, age) => sum + at(sex, age, year), 0)))])),
    near: new Map(years.map((year) => [year, both((sex) => [63, 64, 65].map((age) => at(sex, age, year)))])),
    survey: both((sex) => ({ employees: groups.map((g) => inGroup(sex, g, () => 1)), pay: groups.map((g) => payOf(sex, [g])) })),
    insured: both((sex) => ({ younger: payOf(sex, between(20, 55)), older: payOf(sex, between(55, 65)) })),
  };
}
