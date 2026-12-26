// The basic pension (AOW): the same for everybody, 2% for each of the 50 years before the pension age spent in the country. Pay and contributions do not count.
import life from "./life-at-65.json" with { type: "json" };
import { ALL_KNOWN, amountIn, cents, fixed, publishedUntil, valueOn, type KnownOn, type Pay } from "./law.ts";

/** Somebody living alone, or each partner of a couple. */
export type Household = "single" | "couple";

/** The age is published until this year; for later years the formula of the law is used on the forecast of today. */
const LAST_FIXED = publishedUntil("pension_age");

/** Life expectancy on the 65th birthday. The office publishes it for people who turn 65 or 66 during the year, so it lies between (off by 0.015 years). */
export function lifeAt65(year: number): number {
  const row = Math.min(year - life.from, life.at65.length - 1); // the forecast ends in 2070 and stays there
  const at65 = life.at65[row], at66 = life.at66[row];
  if (at65 === undefined || at66 === undefined) throw new Error(`no life expectancy for ${year}`);
  return (at65 + at66) / 2;
}

/** Next pension age in years, from the one of the year before and life expectancy at 65 (art. 7a (2)). The hair of 1e-9 is for sums that are exact on paper. */
export function nextAge(before: number, lifeExpectancy: number): number {
  const step = fixed("age_step");
  const rise = fixed("age_share_of_life") * (lifeExpectancy - fixed("age_life_base")) - (before - fixed("age_base"));
  return rise + 1e-9 >= step ? before + step : before;
}

/** Pension age in months for people who reach it in a year. */
export function pensionAgeIn(year: number): number {
  let age = valueOn("pension_age", `${Math.min(year, LAST_FIXED)}-01-01`) / 12;
  for (let y = LAST_FIXED + 1; y <= year; y += 1) age = nextAge(age, lifeAt65(y));
  return age * 12;
}

/** Pension age in months for people born on 1 January of a year: the first year in which they are old enough. */
export function pensionAgeOf(birthYear: number): number {
  let year = birthYear + 65;
  while (birthYear * 12 + pensionAgeIn(year) >= (year + 1) * 12) year += 1;
  return pensionAgeIn(year);
}

/** What is left of the full pension after years without insurance (art. 13 (1)). */
export const shareOfFull = (insuredYears: number): number => Math.min(1, Math.max(0, insuredYears * fixed("basic_share_per_year")));

/**
 * Basic pension a month for a start in the given month (1 to 12), before tax, with the holiday pay that is earned every month and paid out in May.
 * Published amounts are those of the day; later ones follow average pay.
 */
export function basicPension(household: Household, year: number, month: number, insuredYears: number, pay: Pay, knownOn: KnownOn = ALL_KNOWN): number {
  const amount = (what: string): number =>
    year <= publishedUntil(what, knownOn) ? valueOn(what, `${year}-${String(month).padStart(2, "0")}-01`, knownOn) : amountIn(what, year, pay, knownOn);
  return cents((amount(`basic_${household}`) + amount(`basic_${household}_holiday`)) * shareOfFull(insuredYears));
}
