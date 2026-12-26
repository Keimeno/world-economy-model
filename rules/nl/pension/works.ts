// Pensions from work. Employers and the unions agree on them, and the funds are compulsory for most branches. Since the law of 2023 (Wet toekomst pensioenen)
// every new right is money in an account of one's own; before, most people were promised a share of average pay. The old promise stands here for comparison.
import { fixed } from "./law.ts";

/** What a scheme agrees on. Amounts are for one year, in euros of that year. */
export type Scheme = {
  /** Share of insured pay that goes into the account. */
  readonly rate: number;
  /** No contribution is due on pay below this, because the basic pension covers it (franchise). */
  readonly threshold: (year: number) => number;
  readonly payLimit: (year: number) => number;
};

/** A year of work, or a part of one. */
export type YearOfPay = { readonly year: number; readonly pay: number; readonly part: number };

/** How an account turns into a pension for life that keeps its purchasing power. */
export type Payout = {
  readonly yearsToLive: number;
  /** What the money still in the account earns above prices, a year. */
  readonly realReturn: number;
  /** Share left after the cost of turning savings into a pension. */
  readonly kept: number;
};

/** Pay that counts for the pension (pensioengrondslag). */
export const insuredPay = (pay: number, threshold: number, payLimit: number): number => Math.max(0, Math.min(pay, payLimit) - threshold);

/** Threshold of the tax rules from the basic pension of one partner in January, with holiday pay (art. 18a (3) Wet LB 1964), in whole euros. */
export const thresholdFromBasic = (coupleMonth: number, holidayMonth: number): number =>
  Math.round((coupleMonth + holidayMonth) * 12 * fixed("threshold_factor"));

/** The account at the start of the pension. Contributions come every month, so on average they earn half of the return of their own year. */
export function account(years: readonly YearOfPay[], scheme: Scheme, savingsReturn: (year: number) => number): number {
  return years.reduce((saved, { year, pay, part }) => {
    const grows = 1 + savingsReturn(year), paidIn = scheme.rate * part * insuredPay(pay, scheme.threshold(year), scheme.payLimit(year));
    return saved * grows ** part + paidIn * grows ** (part / 2);
  }, 0);
}

/** What one euro a month for life, rising with prices, costs at the start. */
export function costOfPension({ yearsToLive, realReturn, kept }: Payout): number {
  if (!(yearsToLive > 0) || !(kept > 0)) throw new Error("a pension needs years to live and money that is left");
  const years = realReturn === 0 ? yearsToLive : (1 - (1 + realReturn) ** -yearsToLive) / Math.log(1 + realReturn);
  return (12 * years) / kept;
}

/** The old promise: for each year a share of the insured pay of that year, for example 1.875% (uitkeringsovereenkomst, middelloon). A year, before tax. */
export const promised = (insuredPayByYear: readonly number[], accrual: number): number => insuredPayByYear.reduce((sum, pay) => sum + pay * accrual, 0);
