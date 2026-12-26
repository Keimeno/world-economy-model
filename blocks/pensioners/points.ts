// The volume of all pensions in points, year by year, from people, a profile of who gets how much, and the retirement ages of the law.
import type { PensionLaw } from "../../rules/de/pension/types.ts";
import type { Ages, BySex } from "../people/history.ts";
import type { People } from "../people/types.ts";

/** As in the block people: the last age means 100 and older. */
const OLDEST = 100;
const bySex = <T>(make: (sex: "men" | "women") => T): BySex<T> => ({ men: make("men"), women: make("women") });

/** How the points of one birth year start: shares of the whole, together 1. */
export type Starts = {
  /** At the earliest age, with deductions. */
  readonly early: number;
  /** Spread evenly from the earliest to the regular age. */
  readonly between: number;
  /** As soon as 45 years are enough. */
  readonly after45Years: number;
  /** At the regular age. Disability pensions turn into old-age pensions then. */
  readonly regular: number;
};

/** Who gets how much, as far as it was known at the end of `year`. Points are per living person, men and women apart. */
export type Profile = {
  readonly year: number;
  /** Old-age points of one person once everybody who gets a pension has one. */
  readonly old: BySex<{
    /** First birth year of `byBirthYear`. Earlier ones are taken as equal to it. */
    readonly from: number;
    readonly byBirthYear: readonly number[];
    /** Yearly growth for birth years after the last. */
    readonly growth: number;
    readonly starts: Starts;
  }>;
  /** Points by the age reached in the year; disability pensions end at the regular age. */
  readonly disability: BySex<Ages>;
  readonly widowed: BySex<Ages>;
  /** Yearly change of the two at the same age. */
  readonly trend: { readonly disability: BySex<number>; readonly widowed: BySex<number> };
};

export type AgesInLaw = Pick<PensionLaw, "earliestAge" | "retirementAge" | "longInsuredAge" | "extraVolume">;
/** Without the volume that laws add. */
export type StartRules = Omit<AgesInLaw, "extraVolume">;

/**
 * Where start ages and points per person lie in their ranges: 0 = middle, -1 = low, 1 = high (the 10% and 90% points). High means more points: earlier
 * starts, and more points for those who have not retired yet.
 */
export type Position = { readonly startAge?: number; readonly pointsPerPerson?: number };

/** Points of one living person in a year, by the age reached in it: as an old-age and as a disability pension. */
export type Paid = (sex: "men" | "women", age: number, year: number) => { readonly old: number; readonly disabled: number };

/** Distance from the middle to the 10% and 90% points. Where they come from: README.md. */
export const SPREAD = {
  /** Months by which people start earlier or later than the pattern of the profile, ten years on. Grows with the root of time and then stays. */
  startMonths: 6,
  /** Growth of points from one birth year to the next. */
  growth: 0.01,
};

/**
 * Volume of the yearly average as an index, 1 in the first year of `people`. Each year needs the people of 1 January before and after it, so there is one
 * number less than rows. `knownUntil`: the last year whose figures and laws may be used; an older profile is carried forward, a younger one is refused.
 * `paid` is an option that stands in for profile and position: later.ts makes one in which whoever works longer retires later.
 */
export function points(people: People, profile: Profile, law: AgesInLaw, knownUntil: number, position: Position = {}, paid?: Paid): number[] {
  if (profile.year > knownUntil) throw new Error(`the profile knows ${profile.year}, only ${knownUntil} is allowed`);
  let byLaw = 1;
  const volumes = Array.from({ length: people.men.length - 1 }, (_, i) => {
    const year = people.from + i;
    if (i > 0) byLaw *= 1 + law.extraVolume(year);
    return byLaw * volume(people, year, profile, law, Math.max(0, year - knownUntil), position, paid);
  });
  return volumes.map((v) => v / volumes[0]!);
}

function volume(people: People, year: number, profile: Profile, law: AgesInLaw, ahead: number, position: Position, paid?: Paid): number {
  const { startAge = 0, pointsPerPerson = 0 } = position;
  const later = -startAge * SPREAD.startMonths * Math.sqrt(Math.min(1, ahead / 10)), since = year - profile.year;
  let all = 0;
  for (const sex of ["men", "women"] as const) {
    const old = profile.old[sex], persons = yearAverage(people, year)[sex];
    const disability = (1 + profile.trend.disability[sex]) ** since, widowed = (1 + profile.trend.widowed[sex]) ** since;
    persons.forEach((n, age) => {
      if (paid) {
        const { old: ofOld, disabled } = paid(sex, age, year);
        all += n * (ofOld + disabled + profile.widowed[sex][age]! * widowed);
        return;
      }
      const born = year - age, regular = law.retirementAge(born);
      const ofOld = oldAgePoints(old, born, pointsPerPerson * SPREAD.growth) * startedShare(old.starts, age, startAges(sex, born, law), later);
      const disabled = profile.disability[sex][age]! * disability * (1 - reached(age, regular));
      all += n * (ofOld + disabled + profile.widowed[sex][age]! * widowed);
    });
  }
  return all;
}

/** People by the age they reach in the year, average of the year. The last group is 100 and older. */
export function yearAverage(people: People, year: number): BySex<Ages> {
  const i = year - people.from;
  return bySex((sex) => {
    const before = people[sex][i], after = people[sex][i + 1];
    if (!before || !after) throw new Error(`${year} needs the people of 1 January ${year} and ${year + 1}`);
    const alive = after.map((n, age) => (age === 0 ? n : (n + before[age - 1]!) / 2));
    alive[OLDEST]! += before[OLDEST]! / 2;
    return alive;
  });
}

/** Old-age points of one person of a birth year once everybody who gets a pension has one. */
export function oldAgePoints({ from, byBirthYear, growth }: Profile["old"]["men"], born: number, extraGrowth = 0): number {
  const last = from + byBirthYear.length - 1;
  return byBirthYear[Math.min(Math.max(born, from), last) - from]! * (1 + growth + extraGrowth) ** Math.max(0, born - last);
}

/** Ages in months at which the four kinds of start are possible. */
export type StartAges = { readonly earliest: number; readonly after45Years: number; readonly regular: number };

export function startAges(sex: "men" | "women", born: number, law: StartRules): StartAges {
  const regular = law.retirementAge(born);
  return { earliest: law.earliestAge(sex, born), after45Years: Math.min(law.longInsuredAge(born), regular), regular };
}

/** Share of a birth year that is past an age (in months) in the middle of the year in which it turns `age`: birthdays are spread over the year. */
export const reached = (age: number, months: number): number => Math.min(1, Math.max(0, age + 0.5 - months / 12));

/** Share of a birth year's points that are paid in the middle of the year in which it turns `age`. */
export function startedShare(starts: Starts, age: number, ages: StartAges, later = 0): number {
  const at = (months: number) => reached(age, months + later);
  // Four birthdays stand for the whole year.
  const months = [-4.5, -1.5, 1.5, 4.5].map((m) => age * 12 + m - later - ages.earliest);
  // If both ages are the same, everybody starts on that day.
  const width = ages.regular - ages.earliest, started = (m: number) => (width > 0 ? Math.min(1, Math.max(0, m / width)) : Number(m >= 0));
  const spread = months.reduce((sum, m) => sum + started(m), 0) / months.length;
  return starts.early * at(ages.earliest) + starts.between * spread + starts.after45Years * at(ages.after45Years) + starts.regular * at(ages.regular);
}
