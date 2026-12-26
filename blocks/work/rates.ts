// Which share of people of each age and sex will pay contributions. Nothing after `knownUntil` is used.
import { agesOf, bySex, groupOf, GROUPS, NO_WORK_FROM, type BySex, type WorkHistory } from "./history.ts";

/** Chosen on 34 other countries with outcomes up to 2014 (README.md). */
export const SETTINGS = {
  /** A trend is learned from this many years. */
  trendYears: 10,
  /** Each year the trend is this much of the year before. */
  trendKept: 0.95,
};
export type Settings = typeof SETTINGS;

/** Share of employees by age in the middle of a year. */
export type Shares = BySex<Float64Array>;
export type Outlook = {
  readonly middle: (year: number) => Shares;
  /** Another way it can go: 0 = middle, -1 = low, 1 = high (the 10% and 90% points). */
  readonly at: (position: number) => (year: number) => Shares;
};

export const PRIME = GROUPS.map((_, group) => group).filter((group) => GROUPS[group]! >= 25 && GROUPS[group]! < 55);
const OLDER = GROUPS.indexOf(55), NEAR_PENSION = 60, TO_10_PERCENT = 1.2816;
export const logit = (share: number): number => Math.log(share / (1 - share));
export const share = (x: number): number => 1 / (1 + Math.exp(-x));
export const inside = (x: number): number => Math.min(0.97, Math.max(1e-4, x));
const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / list.length;

/** What the starting year knows about ages: the shares by single age, and how the way out of work moves with the law. */
export type Ages = {
  readonly years: readonly number[];
  readonly start: number;
  readonly today: Shares;
  /** From 60 on the whole curve of leaving work moves with the regular age; below it stays. */
  readonly moved: (sex: "men" | "women", age: number, year: number) => number;
};

/** `retirementAge` is the regular age in months by year of birth, in the law known at `knownUntil`. */
export function agesAt(history: WorkHistory, knownUntil: number, retirementAge: (birthYear: number) => number): Ages {
  const years = [...history.shares.keys()].filter((year) => year <= knownUntil).sort((a, b) => a - b), start = years.at(-1);
  if (start === undefined) throw new Error(`no year of work known until ${knownUntil}`);
  /** People born in the middle between two calendar years, as those who are `age` in the middle of a year. */
  const limit = (year: number, age: number) => (retirementAge(year - age) + retirementAge(year - age - 1)) / 24;
  const today = byAge(history, start, limit);
  const moved: Ages["moved"] = (sex, age, year) =>
    age < NEAR_PENSION ? today[sex][age]! : between(today[sex], age - (limit(year, age) - limit(start, age)));
  return { years, start, today, moved };
}

/** What the rising age alone does to a group from one year to another, in log odds. It must not count as a trend and then come again from the law. */
export function byLawAlone(moved: Ages["moved"], sex: "men" | "women", group: number, from: number, to: number): number {
  if (GROUPS[group]! < NEAR_PENSION) return 0;
  const level = (year: number) => logit(inside(mean(agesOf(group).map((age) => moved(sex, age, year)))));
  return level(to) - level(from);
}

export function rates(history: WorkHistory, knownUntil: number, retirementAge: (birthYear: number) => number, settings: Settings = SETTINGS): Outlook {
  const { years, start, moved } = agesAt(history, knownUntil, retirementAge), first = years.find((year) => year >= knownUntil - settings.trendYears);
  if (first === undefined || first === start) throw new Error(`no two years of work known until ${knownUntil}`);
  const now = history.shares.get(start)!, then = history.shares.get(first)!;

  // Men of 25 to 54 mostly work already: their share moves with the economy, which nobody knows ahead.
  const cycle = mean(PRIME.map((group) => logit(inside(now.men[group]!)) - logit(inside(then.men[group]!))));
  const trend = bySex((sex) => GROUPS.map((_, group) => {
    const seen = logit(inside(now[sex][group]!)) - logit(inside(then[sex][group]!));
    if (group >= OLDER) return (seen - byLawAlone(moved, sex, group, first, start)) / (start - first);
    return sex === "women" && PRIME.includes(group) ? (seen - cycle) / (start - first) : 0;
  }));

  const swing = yearlySwing(history, years), at = (position: number) => (year: number): Shares => {
    const ahead = year - start;
    if (ahead < 0) throw new Error(`${year} is before the last known year ${start}`);
    const faded = (settings.trendKept * (1 - settings.trendKept ** ahead)) / (1 - settings.trendKept);
    const surprise = position * TO_10_PERCENT * swing.size * Math.sqrt(ahead + ahead ** 2 / swing.years);
    return bySex((sex) => Float64Array.from({ length: 101 }, (_, age) => {
      if (age < 15 || age >= NO_WORK_FROM) return 0;
      const base = moved(sex, age, year);
      return ahead === 0 ? base : share(logit(inside(base)) + trend[sex][groupOf(age)]! * faded + surprise);
    }));
  };
  return { middle: at(0), at };
}

/** Shares by single age in the starting year. From 60 on they follow the latest known curve by single age, moved to the regular age of the start. */
function byAge(history: WorkHistory, start: number, limit: (year: number, age: number) => number): BySex<Float64Array> {
  const last = Math.max(...[...history.exits.keys()].filter((year) => year <= start)), curve = history.exits.get(last), then = history.shares.get(last);
  return bySex((sex) => {
    const seen = Float64Array.from({ length: NO_WORK_FROM }, (_, age) => (age < NEAR_PENSION ? then?.[sex][OLDER] : curve?.[sex][age - NEAR_PENSION]) ?? 0);
    const later = seen.map((_, age) => (age < NEAR_PENSION ? 0 : between(seen, age - (limit(start, age) - limit(last, age)))));
    return Float64Array.from({ length: 101 }, (_, age) => {
      if (age < 15 || age >= NO_WORK_FROM) return 0;
      const group = groupOf(age), whole = history.shares.get(start)![sex][group]!, ages = agesOf(group);
      if (age < NEAR_PENSION || !curve || !then) return whole;
      const grown = mean(ages.map((a) => later[a]!)) / mean(ages.map((a) => seen[a]!));
      return inside((later[age]! * whole) / (then[sex][group]! * grown));
    });
  });
}

function between(row: Float64Array, age: number): number {
  const below = Math.floor(age), part = age - below;
  return part ? row[below]! * (1 - part) + row[below + 1]! * part : row[below]!;
}

/** How much the share of men aged 25 to 54 has moved from year to year. The more years are known, the less the average change itself can be off. */
export function yearlySwing({ shares }: WorkHistory, years: readonly number[]): { size: number; years: number } {
  const level = (year: number) => mean(PRIME.map((group) => logit(inside(shares.get(year)!.men[group]!))));
  const steps = years.slice(1).map((year, i) => (level(year) - level(years[i]!)) / Math.sqrt(year - years[i]!));
  return { size: Math.sqrt(mean(steps.map((step) => step ** 2))), years: steps.length };
}
