// The pension account (Pensionskonto, §§ 10 to 12 APG): 1.78% of every year's pay is credited, and the account grows with average pay.
import type { Economy } from "../../../packages/lives/index.ts";
import { firstCredit } from "./first-credit.ts";
import { cents, childBase, inLaw, revaluation, yearlyCeiling } from "./law.ts";
import type { Year } from "./months.ts";

/** The credit of one year (§ 12 (1)). `base` is all pay that counts, `ceiling` the most that can. */
export const credit = (base: number, ceiling: number, rate = inLaw("accountRate", 2005)): number => cents(Math.min(base, ceiling) * rate);

/** Pay of a year up to the ceiling, and on top what the state adds for months with a small child (§ 11). */
export function baseOf({ year, pay, worked, raising }: Year, economy: Economy): number {
  const work = worked === 0 ? 0 : Math.min(pay * economy.averagePay(year), yearlyCeiling(year, economy)) * (worked / 12);
  return work + (raising === 0 ? 0 : raising * childBase(year, economy));
}

/**
 * The account at the end of each year (§ 12 (3)). The balance of the year before is multiplied by the number of the year AFTER this one, and by none in the
 * year in which the pension starts. That number is itself the growth of pay two years back. So at the start the account is one yearly rise behind pay.
 */
export function balances(first: number, credits: readonly number[], opening: number, startYear: number, numberOf: (year: number) => number): number[] {
  let balance = opening;
  return credits.map((earned, i) => {
    const year = first + i;
    balance = cents(earned + cents(balance * (balance === 0 || year === startYear ? 1 : numberOf(year + 1))));
    return balance;
  });
}

/**
 * The account on the day the pension starts, by year. The last entry decides about the pension. Who was insured before 2005 starts with the first credit for
 * 2013; everybody else has had an account from the first year on (§ 15 (1) and (13) APG).
 */
export function accountOf(years: readonly Year[], startYear: number, economy: Economy): ReadonlyMap<number, number> {
  const older = years.some(({ year, worked, raising }) => year < inLaw("accountOnlySince", 2005) && worked + raising > 0);
  const opening = older ? firstCredit(years, economy) : 0, own = older ? years.filter(({ year }) => year >= 2014) : years;
  const first = own[0]?.year ?? 2014;
  const credits = own.map((year) => credit(baseOf(year, economy), yearlyCeiling(year.year, economy)));
  const after = balances(first, credits, opening, startYear, (year) => revaluation(year, economy));
  return new Map([[first - 1, opening] as const, ...after.map((balance, i) => [first + i, balance] as const)]);
}
