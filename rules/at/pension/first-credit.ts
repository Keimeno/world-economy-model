// What everybody had earned before 2014, put into the account in one sum on 1 January 2014 (Kontoerstgutschrift, § 15 APG).
// Worked out here is the first amount of the law (Ausgangsbetrag). The law keeps it within 3.5% of a second one by the older laws (Vergleichsbetrag,
// § 15 (4) to (7)): that would need the laws of 2003 and 2004 and is left out, so the credit can be off by a few per cent either way.
import type { Economy } from "../../../packages/lives/index.ts";
import { cents, inLaw, yearlyCeiling } from "./law.ts";
import type { Year } from "./months.ts";

const DAY = 2014;
/** The law rounds this one up. The hair keeps a full cent from becoming the next one. */
const centsUp = (x: number): number => Math.ceil(x * 100 - 1e-7) / 100;

/** What makes old pay comparable: the factor of annex 7, higher by 1.3 times the price rise of 2013. Pay of 2013 itself stays as it is. */
function oldPayFactor(year: number): number {
  if (year === DAY - 1) return 1;
  return inLaw("oldPayFactor", year) * (1 + inLaw("priceFactorWeight", DAY) * (inLaw("priceFactor2013", 2013) - 1));
}

/** Average of the best 28 years, or of all months if there are fewer (§ 15 (2) no. 1 APG, § 238 (1) ASVG). It is meant for 14 payments a year. */
export function averageOfBest(months: readonly number[]): number {
  const most = inLaw("bestMonths", DAY), best = months.toSorted((a, b) => b - a).slice(0, most);
  if (best.length === 0) return 0;
  return centsUp(best.reduce((sum, pay) => sum + pay, 0) / ((best.length * inLaw("bestMonthsDivisor", DAY)) / most));
}

/** The first credit, for a year of 14 payments. `years` may go on after 2013; those are not looked at. */
export function firstCredit(years: readonly Year[], economy: Economy): number {
  const before = years.filter(({ year }) => year < DAY);
  const monthly = before.flatMap(({ year, pay, worked }) =>
    Array<number>(worked).fill(worked && (Math.min(pay * economy.averagePay(year), yearlyCeiling(year, economy)) / 12) * oldPayFactor(year)));
  const worked = averageOfBest(monthly), level = inLaw("supplementLevel", DAY);
  const raising = Math.min(Math.max(worked, level * inLaw("childFloor2014", DAY)), level * inLaw("childTop2014", DAY));
  // § 239 (3) and § 240: every month counts with its own base, a month with both work and a small child with the sum of the two.
  const bases = before.reduce((sum, year) => sum + year.worked * worked + year.raising * raising, 0);
  return cents((bases * inLaw("oldRate", DAY)) / 100 / 12) * inLaw("paymentsAYear", DAY);
}
