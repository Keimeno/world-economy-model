// The public pension (folkepension): a basic amount for everybody who has always lived in Denmark, and a supplement that falls with other income.
// Paragraphs are those of the act on social pensions (lov om social pension). For one person living alone.
// Left out: fewer than 9/10 of the years from 15 on in the country (§ 5), couples, and what depends on wealth or need: the yearly cheque for the poorest
// (ældrecheck), heating, health, media.
import type { Economy } from "../../../packages/lives/index.ts";
import { amountIn, nearest, rule, type Law } from "./law.ts";

export type YearAmounts = {
  readonly basic: number;
  /** In full, before other income is counted. */
  readonly supplement: number;
  /** Other income that takes nothing away. */
  readonly freeIncome: number;
};

const MONTHS = 12;

/** The free income with its passing extra, which falls every year and is gone in 2034 (§ 49 (1) no. 5, § 49 c). */
function freeIncome(law: Law, year: number, economy: Economy): number {
  const to = rule(law, "freeIncomeRounding"), free = nearest(amountIn(law, "supplementFreeIncome", year, economy), to);
  const extra = Math.max(0, rule(law, "freeIncomeExtra") - rule(law, "freeIncomeExtraFalls") * (year - 2019));
  return free + nearest((extra * free) / rule(law, "supplementFreeIncome", "2019-01-01"), to);
}

/** The amounts of a year in kroner a year. They follow pay (§ 49 (3)); basic amount and supplement are whole kroner a month (§ 49 (4)). */
export function amountsOf(law: Law, year: number, economy: Economy): YearAmounts {
  const amount = (what: string): number => nearest(amountIn(law, what, year, economy), rule(law, "basicAmountRounding"));
  return { basic: amount("basicAmount"), supplement: amount("supplement"), freeIncome: freeIncome(law, year, economy) };
}

/** What is left of the supplement, in kroner a month (§ 31). `income`: other yearly income before tax, without pay for work (§ 29 (1) no. 11, (6) and (7)). */
export function supplementLeft(law: Law, { supplement, freeIncome }: Omit<YearAmounts, "basic">, income: number): number {
  const to = rule(law, "incomeRounding"), counted = Math.floor(income / to) * to;
  return Math.round(Math.max(0, supplement - rule(law, "supplementWithdrawal") * Math.max(0, counted - freeIncome)) / MONTHS);
}

/** Added for life for a pension put off while working (§ 15 e): months put off by the months still to live, a percentage with two decimals. */
export function waitingShare(months: number, monthsToLive: number): number {
  return Math.round((months / monthsToLive) * 10 ** 4) / 10 ** 4;
}
