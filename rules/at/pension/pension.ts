// When an old-age pension can start, and how high it is on its first day (§§ 4 and 5 APG; bonus and supplement: ASVG).
// Left out: heavy work, partial and invalidity pensions, unemployment, military service, study, voluntary insurance, sharing credits between parents,
// and what is earned beside a pension.
import type { Economy, Pension, WorkingLife } from "../../../packages/lives/index.ts";
import { accountOf } from "./account.ts";
import { cents, earlyWork, inLaw, priced } from "./law.ts";
import { insuredMonths, workedMonths, workedOrRaising, yearsOf, type Year } from "./months.ts";

/** Regular age in months by birth year (§ 4 (1) APG). */
export const regularAge = (birthYear: number): number => inLaw("regularAge", birthYear);

/** The same for women, whose age rises from 60 to 65 for birth dates from 1964 to mid-1968 (§ 16 (6) APG). `birthday`: month and day. */
export const regularAgeOfWomen = (birthYear: number, birthday: "01-01" | "07-01" = "01-01"): number => inLaw("regularAgeWomen", birthYear, birthday);

export type Months = {
  readonly insured: number;
  readonly worked: number;
  /** Months for the pension after 45 years of work: up to 60 months of raising children count as if worked (§ 617 (13) ASVG). */
  readonly longCareer: number;
  /** Age in months at which the least time of insurance was reached. */
  readonly since: number;
};

/**
 * The share of the account that is paid for life if the pension starts at `age`: less for every month before the regular age, more for every month after it.
 * Undefined if the law gives no pension at this age. Of two ways to start early the one with the smaller deduction counts. Waiting is only rewarded once the
 * least time of insurance is reached (§ 5 (4)).
 */
export function startFactor(birthYear: number, age: number, months: Months, regular = regularAge(birthYear)): number | undefined {
  const { insured, worked, longCareer, since } = months;
  if (insured < inLaw("insuredMonths", 2005) || worked < inLaw("workedMonths", 2005)) return undefined;
  if (age >= regular) return 1 + Math.min((age - Math.max(regular, since)) * inLaw("lateAddition", 2024), inLaw("lateAdditionLimit", 2024));
  const early = regular - age;
  if (age >= inLaw("longCareerAge", birthYear) && longCareer >= inLaw("longCareerMonths", birthYear)) return 1 - early * inLaw("longCareerDeduction", 2014);
  if (age >= inLaw("corridorAge", birthYear) && insured >= inLaw("corridorMonths", birthYear)) return 1 - early * inLaw("corridorDeduction", 2014);
  return undefined;
}

/** One of the 14 equal payments of a year (§ 5 (1) APG), rounded before and after the deduction as in the example of the SVS. */
export const payment = (account: number, factor = 1): number => cents(cents(account / inLaw("paymentsAYear", 2005)) * factor);

/** Pensions that started in 2024 and 2025 were raised once (§§ 34, 37 APG), corridor pensions as a rule not. */
function startYearRaise(account: ReadonlyMap<number, number>, startYear: number, factor: number, corridor: boolean): number {
  if (corridor || (startYear !== 2024 && startYear !== 2025)) return 0;
  return payment((account.get(startYear - 2) ?? 0) * inLaw("startYearRaise", startYear), factor);
}

/** For work before the age of 20 (Frühstarterbonus, § 262a). */
export function earlyWorkBonus(early: number, worked: number, amount: number): number {
  if (worked < inLaw("earlyWorkCareer", 2024) || early < inLaw("earlyWorkLeast", 2024)) return 0;
  return cents(Math.min(early, inLaw("earlyWorkMost", 2024)) * amount);
}

/**
 * What lifts a small pension to the level of § 293, and the bonus after 30 or 40 years of work (§ 299a). Both depend on all income of the household.
 * Here the person lives alone and has nothing else.
 */
export function supplements(pension: number, worked: number, year: number, economy: Economy) {
  const limit = (what: string): number => priced(what, year, economy);
  const supplement = cents(Math.max(0, limit("supplementLevel") - pension)), income = pension + supplement;
  const bonus = (level: string, most: string): number => cents(Math.min(Math.max(0, limit(level) - income), limit(most)));
  const long = worked >= inLaw("longBonusMonths", 2024) ? bonus("longBonusLevel", "longBonusMost") : 0;
  return { supplement, bonus: worked >= inLaw("bonusMonths", 2024) ? Math.max(long, bonus("bonusLevel", "bonusMost")) : 0 };
}

/** Age in months at which 180 insured months, 84 of them worked, are complete. Endless if they never are. */
function leastTimeReached(years: readonly Year[], birthYear: number): number {
  let insured = 0, worked = 0;
  for (const year of years) {
    const missing = Math.max(0, inLaw("insuredMonths", 2005) - insured, inLaw("workedMonths", 2005) - worked);
    insured += Math.max(year.worked, year.raising);
    worked += year.worked;
    if (insured >= inLaw("insuredMonths", 2005) && worked >= inLaw("workedMonths", 2005)) return (year.year - birthYear) * 12 + missing;
  }
  return Infinity;
}

/** The pension on its first day. `ageOf` is the regular age by birth year, unless a reform is handed in. */
export function pensionOf(life: WorkingLife, startAge: number, economy: Economy, ageOf = regularAge): Pension {
  const years = yearsOf(life, startAge, economy), regular = ageOf(life.birthYear), startYear = life.birthYear + Math.floor(startAge / 12);
  const worked = workedMonths(years), insured = insuredMonths(years), since = leastTimeReached(years, life.birthYear);
  const longCareer = workedOrRaising(years, inLaw("longCareerChildMonths", life.birthYear));
  const factor = startFactor(life.birthYear, startAge, { insured, worked, longCareer, since }, regular);
  if (startYear < 2024) throw new Error(`${life.name}: pensions that started before 2024 are not covered, this one starts in ${startYear}`);
  if (factor === undefined) throw new Error(`${life.name}: no pension at ${startAge} months of age after ${insured} insured months, ${worked} of them worked`);
  const corridor = startAge < regular && longCareer < inLaw("longCareerMonths", life.birthYear);
  const account = accountOf(years, startYear, economy);
  const early = years.filter(({ year }) => (year - life.birthYear) * 12 < inLaw("earlyWorkUntil", 2024));
  const own = payment(account.get(startYear) ?? account.get(startYear - 1)!, factor) + startYearRaise(account, startYear, factor, corridor);
  const earlyBonus = earlyWorkBonus(workedMonths(early), worked, earlyWork(startYear, economy));
  const { supplement, bonus } = supplements(own + earlyBonus, workedOrRaising(years, inLaw("bonusChildMonths", 2024)), startYear, economy);
  // The country pays 14 times a year. Everybody else counts twelve months, so each part is a year's sum shared out over them.
  const aMonth = (amount: number): number => cents((amount * inLaw("paymentsAYear", 2005)) / 12);
  return { startAge, parts: { account: aMonth(own), earlyWork: aMonth(earlyBonus), supplement: aMonth(supplement), longWorkBonus: aMonth(bonus) } };
}
