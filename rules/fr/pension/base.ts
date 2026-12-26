// The general scheme (régime général): half of average pay in the best 25 years, for a full number of quarters. Paragraphs are CSS, numbers in law.json.
// Left out: work in other schemes, unemployment, illness, disability, care, years at home with children (AVPF), and pay before 1972.
import type { Economy, WorkingLife } from "../../../packages/lives/index.ts";
import { byMinimumWage, ceiling, firstOf, inLaw, minimumWage, type Law } from "./law.ts";

// The hair of 1e-7 rounds up halves that binary numbers store a little too small.
export const cents = (x: number): number => Math.round(x * 100 + 1e-7) / 100;

export type Year = { readonly year: number; readonly pay: number; readonly months: number };

/** Years with pay before an age in months, in euros of the year. The last one may be cut short. */
export function paidYears(life: WorkingLife, untilMonths: number, { averagePay }: Economy): Year[] {
  return life.pay.flatMap((multiple, i) => {
    const age = life.from + i, year = life.birthYear + age, months = Math.min(12, untilMonths - age * 12);
    return multiple > 0 && months > 0 ? [{ year, months, pay: (multiple * averagePay(year) * months) / 12 }] : [];
  });
}

/** Quarters from work: one for every 150 hours of the minimum wage in the pay of a year, never more than have gone by (R351-9). */
export function workQuarters(law: Law, years: readonly Year[], economy: Economy): number {
  return years.reduce((sum, { year, pay, months }) => {
    const forOne = inLaw(law, "quarterHours", firstOf(year)) * minimumWage(law, year, economy);
    return sum + Math.min(Math.floor(months / 3), Math.floor(pay / forOne + 1e-9));
  }, 0);
}

/** Average of the best years, each up to the ceiling and raised with prices to the year before the pension (R351-29). The year of the start does not count. */
export function averageOfBest(law: Law, years: readonly Year[], start: number, bestYears: number, economy: Economy): number {
  const { prices } = economy;
  const raised = years.filter(({ year }) => year < start).map(({ year, pay }) =>
    (Math.min(pay, ceiling(law, year, economy)) * prices(start - 1)) / prices(year - 1));
  const best = raised.sort((a, b) => b - a).slice(0, bestYears);
  return best.length === 0 ? 0 : cents(best.reduce((sum, pay) => sum + pay, 0) / best.length);
}

/** Quarters short of a full pension: to the full duration or to the age of 67, whichever is less (R351-27). Not yet limited to 20. */
export function missingQuarters(law: Law, age: number, quarters: number, full: number, day: string): number {
  const toAge = Math.ceil((inLaw(law, "fullRateAge", day) - age) / 3);
  return Math.max(0, Math.min(toAge, full - quarters));
}

/** The rate: 50%, less 0.625 points for each missing quarter, at most 20 (R351-27). */
export const rate = (law: Law, missing: number, day: string): number =>
  inLaw(law, "fullRate", day) - inLaw(law, "malus", day) * Math.min(missing, inLaw(law, "malusQuarters", day));

/** Euros a year before minimum and bonus: average pay times rate times the part of the full duration (L351-1). */
export const plainPension = (averagePay: number, share: number, quarters: number, full: number): number =>
  cents(averagePay * share * Math.min(1, quarters / full));

export type Durations = { readonly all: number; readonly paidIn: number; readonly full: number };

/** Least euros a year for a pension at the full rate, before the limit on all pensions together (L351-10). */
export function minimumPension(law: Law, { all, paidIn, full }: Durations, year: number, economy: Economy): number {
  const plain = byMinimumWage(law, "minimumPension", year, economy), higher = byMinimumWage(law, "minimumPensionPaidIn", year, economy);
  const enough = paidIn >= inLaw(law, "minimumPensionQuarters", firstOf(year));
  return cents(plain * Math.min(1, all / full) + (enough ? (higher - plain) * Math.min(1, paidIn / full) : 0));
}

/** Number of the first calendar quarter that begins after the one in which a moment, in months, lies: from there on work earns a bonus (L351-1-2). */
export const quarterAfter = (month: number): number => Math.floor(month / 3) + 1;
