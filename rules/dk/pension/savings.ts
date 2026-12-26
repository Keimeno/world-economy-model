// Pensions from savings: ATP, a fixed amount for every employee, and the pension of the collective agreements (arbejdsmarkedspension), a share of pay.
// Both lose 8% levy when paid in, and their return is taxed at 15.3% every year. So the law itself makes these pensions smaller than the contributions suggest.
//
// ATP turns every contribution into a pension at a price that is set anew each year (order no. 1745 of 2025, annexes 1 to 3). Later prices do not exist,
// and those for people born since 1972 hold only until 2041. So here ATP is a savings account like the other one: what the fund earns ends up with its members.
import { type Economy, type WorkingLife } from "../../../packages/lives/index.ts";
import { amountIn, rateIn, rule, type Law } from "./law.ts";

/** A year of work: `share` is the part of the year before the pension starts. */
type Paid = { readonly year: number; readonly share: number; readonly contribution: number };

/** What savings earn in a year after the tax on returns (pensionsafkastbeskatningsloven § 2). */
export const returnAfterTax = (law: Law, year: number, { savingsReturn }: Economy): number => savingsReturn(year) * (1 - rule(law, "taxOnReturns"));

/** What is saved when the pension starts. Contributions come in evenly over their year, so they earn half of it. */
function saved(law: Law, paid: readonly Paid[], start: number, economy: Economy): number {
  let pot = 0;
  const lastYear = Math.ceil(start) - 1;
  for (let year = paid[0]?.year ?? lastYear + 1, i = 0; year <= lastYear; year += 1, i += 1) {
    const part = Math.min(1, start - year), earned = returnAfterTax(law, year, economy) * part;
    pot = pot * (1 + earned) + (paid[i]?.contribution ?? 0) * (1 + earned / 2);
  }
  return pot;
}

/** Years of payments that one unit a year costs today, if they rise with prices and what is still saved goes on earning. */
function paymentsToFund(years: number, realReturn: number): number {
  return Math.abs(realReturn) < 1e-9 ? years : (1 - (1 + realReturn) ** -years) / Math.log(1 + realReturn);
}

/** Yearly pension for life that rises with prices. `kept` is the share left after the costs of turning savings into a pension. */
function perYear(law: Law, pot: number, startYear: number, age: number, economy: Economy, kept: number): number {
  const real = (1 + returnAfterTax(law, startYear, economy)) / (economy.prices(startYear + 1) / economy.prices(startYear)) - 1;
  return (pot * kept) / paymentsToFund(economy.yearsToLive(age, startYear), real);
}

/** Contributions a full year of work brings into each account, after the levy (arbejdsmarkedsbidragsloven § 1 and § 2 (1) no. 4). */
function contributionsOf(law: Law, pay: number, year: number, age: number, economy: Economy): { readonly atp: number; readonly occupational: number } {
  const afterLevy = age < rateIn(law, "levyFromAge", year) ? 1 : 1 - rule(law, "levyOnContributions");
  const inAtp = pay > 0 && age >= rule(law, "atpFromAge") && rateIn(law, "atpContribution", year) > 0;
  const deathCover = !inAtp || rateIn(law, "atpDeathCover", year) === 0 ? 0 : amountIn(law, "atpDeathCover", year, economy);
  const inAgreement = age >= rule(law, "occupationalFromAge");
  return {
    atp: inAtp ? 12 * amountIn(law, "atpContribution", year, economy) * afterLevy - deathCover : 0,
    occupational: inAgreement ? pay * economy.averagePay(year) * rateIn(law, "occupationalContribution", year) * afterLevy : 0,
  };
}

/** Yearly pensions from both accounts, in money of the year in which they start. */
export function savingsPensions(law: Law, life: WorkingLife, startAge: number, economy: Economy, kept: number): { atp: number; occupational: number } {
  const start = life.birthYear + startAge / 12, startYear = Math.floor(start);
  const years = life.pay.map((pay, i) => ({ pay, age: life.from + i, year: life.birthYear + life.from + i })).filter(({ year }) => year < start);
  const pensionFrom = (scheme: "atp" | "occupational"): number => {
    const paid = years.map(({ pay, age, year }) => {
      const share = Math.min(1, start - year);
      return { year, share, contribution: share * contributionsOf(law, pay, year, age, economy)[scheme] };
    });
    return perYear(law, saved(law, paid, start, economy), startYear, startAge / 12, economy, kept);
  };
  return { atp: pensionFrom("atp"), occupational: pensionFrom("occupational") };
}
