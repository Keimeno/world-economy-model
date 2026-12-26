// Months of work and of raising children in each calendar year of a life, up to the day the pension starts.
import type { Economy, WorkingLife } from "../../../packages/lives/index.ts";
import { inLaw, uninsuredUpTo } from "./law.ts";

export type Year = {
  readonly year: number;
  /** Pay as a multiple of average pay, for a whole year. */
  readonly pay: number;
  /** Months of the year before the pension starts. */
  readonly months: number;
  readonly worked: number;
  readonly raising: number;
};

/** Refuses what cannot be a life, before any number comes out of it. */
export function checkLife({ name, birthYear, from, pay, births }: WorkingLife, startAge: number): void {
  const refuse = (why: string): never => {
    throw new Error(`${name}: ${why}`);
  };
  if (!Number.isInteger(birthYear) || birthYear < 1955) refuse(`born ${birthYear}, but the pension account is for people born since 1955 (§ 1 (3) APG)`);
  if (!Number.isInteger(from) || from < 15) refuse(`work from ${from}, but it starts at 15 or later, in whole years`);
  if (!pay.every((multiple) => Number.isFinite(multiple) && multiple >= 0)) refuse("pay has to be zero or more in every year");
  if (!births.every((age) => Number.isFinite(age) && age > 0)) refuse("age at a birth has to be above zero");
  if (!Number.isInteger(startAge) || startAge <= from * 12) refuse(`a pension from ${startAge} months of age on`);
}

/**
 * Months of life with a small child: 48 after the month of the birth, 60 for twins, and never two children at once: the next birth ends the time for the child
 * before (§ 227a (3) ASVG). The order in the list of births does not matter.
 */
export function raisingMonths(births: readonly number[], startAge: number): ReadonlySet<number> {
  const at = births.map((age) => Math.round(age * 12)), all = new Set<number>();
  for (const birth of at) {
    const lasts = inLaw(at.filter((other) => other === birth).length > 1 ? "childMonthsMultiple" : "childMonths", 2005);
    for (let month = birth + 1; month <= birth + lasts && month < startAge; month += 1) all.add(month);
  }
  return all;
}

/** Work counts only with a monthly pay above the limit. The year's pay comes in 14 parts, and the two extra ones do not count for it (§ 49 (2)). */
const isInsured = (pay: number, year: number, economy: Economy): boolean =>
  pay > 0 && (pay * economy.averagePay(year)) / inLaw("paymentsAYear", 2005) > uninsuredUpTo(year, economy);

/** Every year from the first work or child on, the last one only up to the start of the pension. */
export function yearsOf(life: WorkingLife, startAge: number, economy: Economy): Year[] {
  checkLife(life, startAge);
  const raising = raisingMonths(life.births, startAge);
  const first = Math.min(life.from, ...[...raising].map((month) => Math.floor(month / 12)));
  return Array.from({ length: Math.ceil(startAge / 12) - first }, (_, i) => {
    const age = first + i, year = life.birthYear + age, months = Math.min(12, startAge - age * 12), pay = life.pay[age - life.from] ?? 0;
    const small = Array.from({ length: months }, (_, month) => raising.has(age * 12 + month)).filter(Boolean).length;
    return { year, pay, months, worked: isInsured(pay, year, economy) ? months : 0, raising: small };
  });
}

/** Months with work or a small child; one month with both counts once. */
export function insuredMonths(years: readonly Year[]): number {
  return years.reduce((sum, { worked, raising }) => sum + Math.max(worked, raising), 0);
}

export const workedMonths = (years: readonly Year[]): number => years.reduce((sum, { worked }) => sum + worked, 0);

/** Months of work, and up to `most` months of raising children without work as if worked. */
export const workedOrRaising = (years: readonly Year[], most: number): number =>
  workedMonths(years) + Math.min(most, insuredMonths(years) - workedMonths(years));
