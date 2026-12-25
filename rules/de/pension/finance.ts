// Money rules of the general pension insurance (SGB VI). Amounts in million euros of the year, rates as 0.186, growth as 0.034.
// The numbers of the law (reserve in months, limits, cuts of single years) come from the caller.
import type { Accounts, PensionLaw } from "./types.ts";

/** Where a year ends, at a given contribution rate. */
export type YearEnd = { readonly reserve: number; readonly monthOwnSpending: number };
type Months = ReturnType<PensionLaw["reserveMonths"]>;
type Limits = ReturnType<PensionLaw["rateLimits"]>;

/**
 * Section 158 (1): a twelfth of all spending, without what the general subsidy, refunds and the miners' insurance pay. The other two subsidies are not
 * taken off.
 */
export function monthOwnSpending({ income, spending }: Pick<Accounts, "income" | "spending">): number {
  const paidByOthers = income.federalGeneral + income.floorRefund + income.mothersRefund + income.otherRefunds + income.fromMiners;
  const all = Object.values(spending).reduce((sum, item) => sum + item, 0);
  return (all - paidByOthers) / 12;
}

/**
 * Section 158: the old rate stays while the reserve ends the year within its limits. Otherwise the rate brings it back to the limit, rounded up to 0.1 points.
 * `yearEndAt` works out the year at any rate, with all that moves with it: contributions, general subsidy, contributions for children, payment to the miners.
 * Money set aside by law is not part of the reserve here: the special federal payments of 2022 to 2025 were only there to keep the rate at 20% or less.
 */
export function contributionRate(yearEndAt: (rate: number) => YearEnd, rateBefore: number, months: Months, limits: Limits = {}): number {
  const kept = yearEndAt(rateBefore);
  const reached = kept.reserve / kept.monthOwnSpending;
  let rate = rateBefore;
  if (reached < months.lowest) rate = roundUp(rateForReserve(yearEndAt, months.lowest, rateBefore));
  if (reached > months.highest) rate = roundUp(rateForReserve(yearEndAt, months.highest, rateBefore));
  return Math.min(Math.max(rate, limits.lowest ?? 0), limits.highest ?? 1);
}

/** The exact rate at which the reserve ends the year at `months` of own spending. All amounts are straight lines in the rate, so two points give the answer. */
export function rateForReserve(yearEndAt: (rate: number) => YearEnd, months: number, near: number): number {
  const missing = (rate: number) => {
    const end = yearEndAt(rate);
    return months * end.monthOwnSpending - end.reserve;
  };
  const step = 0.01;
  const rate = near + (step * missing(near)) / (missing(near) - missing(near + step));
  if (!(Math.abs(missing(rate)) < 1)) throw new Error("the year has to be a straight line in the contribution rate");
  return rate;
}

/** To one decimal of a percentage. The allowance keeps 19.8% from turning into 19.9% through the computer's own rounding. */
const roundUp = (rate: number) => Math.ceil(rate * 10 ** 3 - 1e-6) / 10 ** 3;

/**
 * Section 287h, for every year until the rate has first risen above 18.6%: the general subsidy and the contributions for children do not follow the new
 * rate, but the one that the old lowest reserve (0.2 months) would have needed. The year after, they start from that rate.
 */
export function ratesOfFirstRise(
  yearEndAt: (rate: number, federalRate: number) => YearEnd,
  rateBefore: number,
  months: Months,
  oldLowest: number,
): { rate: number; federalRate: number } {
  const federalRate = contributionRate((rate) => yearEndAt(rate, rate), rateBefore, { ...months, lowest: oldLowest });
  return { federalRate, rate: contributionRate((rate) => yearEndAt(rate, federalRate), rateBefore, months) };
}

/** Section 287 (2), until 2025: what the federal budget adds if the highest rate allowed still leaves the reserve below its lowest level. */
export function guaranteeSubsidy(end: YearEnd, lowestMonths: number): number {
  return Math.max(0, lowestMonths * end.monthOwnSpending - end.reserve);
}

/**
 * Section 213 (2). `before` is last year's amount without cuts that hold for single years; those come off afterwards and are not carried on.
 * The rates are the real ones since 2026, until 2025 the notional ones. `addedByLaw` is a rise in euros that is carried on: the law had one every year from
 * 2019 to 2025, as an amount for the West, and the East followed in proportion. `secondAreaGrowth`: the East's subsidy is as large a share of its pensions as
 * in the West (section 287e), so the sum grows by what eastern pensions add to all pensions.
 */
export function generalSubsidy(year: {
  before: number;
  payGrowthTwoYearsBefore: number;
  rateBefore: number;
  rate: number;
  secondAreaGrowth?: number;
  addedByLaw?: number;
}): number {
  const grown = (year.before * (1 + year.payGrowthTwoYearsBefore) * year.rate) / year.rateBefore;
  return grown * (year.secondAreaGrowth ?? 1) + (year.addedByLaw ?? 0);
}

/**
 * Section 213 (2) as it stood until 2025: the rate if contributions had to replace the additional subsidies (3) and (4). The law leaves the method open; this
 * one, with all contributions including those for children, meets the reports from 2012 on within 0.5% a year.
 */
export function notionalRate(rate: number, additionalSubsidies: number, contributions: number): number {
  return rate * (1 + additionalSubsidies / contributions);
}

/** Section 213 (3): follows expected value added tax of the same year, without the effect of a new tax rate. */
export function additionalSubsidy(before: number, valueAddedTaxGrowth: number): number {
  return before * (1 + valueAddedTaxGrowth);
}

/** Section 213 (4): follows the sum of all wages, two years late. Cuts as in the general subsidy. */
export function raisedAmount(year: { before: number; payGrowthTwoYearsBefore: number; employeesGrowthTwoYearsBefore: number }): number {
  return year.before * (1 + year.payGrowthTwoYearsBefore) * (1 + year.employeesGrowthTwoYearsBefore);
}

/** Section 177: contributions of the federal budget for raising children; follows pay, the rate and the number of children under three at the end of a year. */
export function childContributions(year: {
  before: number;
  payGrowthTwoYearsBefore: number;
  childrenGrowthThreeYearsBefore: number;
  rateBefore: number;
  rate: number;
}): number {
  return (year.before * (1 + year.payGrowthTwoYearsBefore) * (1 + year.childrenGrowthThreeYearsBefore) * year.rate) / year.rateBefore;
}

/** Sections 166, 170: the employment agency pays the full rate on 80% of former pay, so the sum follows recipients, pay and rate. */
export function unemployedContributions(year: { before: number; recipientsGrowth: number; payGrowth: number; rateBefore: number; rate: number }): number {
  return (year.before * (1 + year.recipientsGrowth) * (1 + year.payGrowth) * year.rate) / year.rateBefore;
}

/**
 * Sections 106 SGB VI and 249a SGB V: the pension insurance pays half the health contribution on a pension. A new additional rate counts from March
 * (section 247 SGB V). Until 2018 pensioners paid the additional rate alone: pass 0 for both; 2019 already starts from the rate of 2018. Spending is a
 * little less than share times pensions, as pensions paid abroad carry none. The pension reports themselves leave out the delay until March.
 */
export function healthShare(general: number, additionalBefore: number, additional: number): number {
  return (general + (2 * additionalBefore + 10 * additional) / 12) / 2;
}

/**
 * Sections 220, 287b: the limit for rehabilitation. What was spent above it comes off two years later, from the spending of that year and not from the limit
 * carried on.
 */
export function rehabLimit(before: number, payGrowth: number, ageingFactor: number): number {
  return before * (1 + payGrowth) * ageingFactor;
}

/**
 * Section 291b, since 2026: the federal budget pays what the guaranteed level adds to the spending that follows the pension value: pensions, health and the
 * refund to the miners' insurance, less what the federal budget already refunds (mothers' pensions). Values are averages of the year, from 2032 on those of
 * 1 July 2031.
 */
export function floorRefund(value: number, valueWithoutFloor: number, spending: number): number {
  return Math.max(0, 1 - valueWithoutFloor / value) * spending;
}

/**
 * Section 69 (2) number 2: how the preliminary average pay of a year grows. It is the final figure of two years before, raised by twice its last growth.
 * Until the law of 30 June 2022 the ageing factor counted contributors with it (Bundestag 20/1680, page 18); since then with pay as it is.
 */
export function preliminaryPayGrowth(payGrowthTwoYearsBefore: number, payGrowthThreeYearsBefore: number): number {
  return ((1 + payGrowthTwoYearsBefore) * (1 + 2 * payGrowthTwoYearsBefore)) / (1 + 2 * payGrowthThreeYearsBefore) - 1;
}
