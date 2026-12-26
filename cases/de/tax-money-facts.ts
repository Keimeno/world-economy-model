// The figures behind tax-money.ts: the income tax statistics by class of taxable income, growth of pay and jobs, and the tax law of earlier years.
import type { IncomeClass } from "../../blocks/tax-money/index.ts";
import { open, type Figure, type Ledger } from "../../packages/records/index.ts";
import { benefitLaw } from "../../rules/de/benefits/law.ts";
import taxFigures from "../../rules/de/tax/law.json" with { type: "json" };
import { taxLaw, type TaxLaw } from "../../rules/de/tax/law.ts";
import { tariffFrom } from "../../rules/de/tax/tariff.ts";
import { FACTS, openLedger } from "./facts.ts";

const PLACE = "DE", WORLD = "2026-12-26", MILLION = 10 ** 6, HALF = 0.5;
export const openTaxFacts = (): Ledger => open(new URL("de-income-tax", FACTS).pathname);

export type Table = "alone" | "couple";
export const TABLES: readonly Table[] = ["alone", "couple"];

/** One class of taxable income in the statistic of a year. Amounts are euros a year. */
export type TaxClass = IncomeClass & {
  readonly table: Table;
  /** Those for whom the tax allowances for children are worth more than child benefit, and what is taken off for them on average. */
  readonly withAllowance: number;
  readonly allowance: number;
  /** Child benefit that is added to their tax, all together. */
  readonly benefitAdded: number | undefined;
  /** Tax by the curve and the share of it that reductions take away (mostly for the local business tax). */
  readonly curveTax: number | undefined;
  readonly reduced: number | undefined;
  readonly singleParents: number | undefined;
  readonly employed: number | undefined;
  readonly employmentIncome: number | undefined;
};

/** The classes of one year, without "total". */
export function classesOf(facts: Ledger, year: number): TaxClass[] {
  const figures = facts.from(`lest-${year}`).filter((f) => f.year === year && /^(alone|couple) (?!total)/.test(f.variant));
  return [...Map.groupBy(figures, (f) => f.variant)].map(([variant, ofClass]) => taxClass(variant, ofClass));
}

function taxClass(variant: string, figures: readonly Figure[]): TaxClass {
  const get = (name: string) => figures.find(({ figure }) => figure === name)?.value;
  const people = (name: string) => get(name) ?? 0, euros = (name: string) => (get(name) ?? 0) * MILLION;
  // "alone below 0", "couple 5000 to 10000" and "alone 1000000 and more"
  const [table, low, word, high] = variant.split(" ") as [Table, string, string, string?], printed = get("curve_tax") !== undefined;
  const optional = (value: number): number | undefined => (printed ? value : undefined), count = people("taxpayers");
  const parents = people("child_allowance_taxpayers");
  return {
    table, count, sum: euros("taxable_income"), from: low === "below" ? -Infinity : Number(low),
    to: low === "below" ? 0 : word === "and" ? Infinity : Number(high),
    withAllowance: parents, allowance: parents > 0 ? euros("child_allowances") / parents : 0,
    benefitAdded: optional(euros("child_benefit_added")), curveTax: optional(euros("curve_tax")),
    reduced: optional(euros("curve_tax") > 0 ? euros("tax_reductions") / euros("curve_tax") : 0),
    singleParents: optional(people("single_parent_taxpayers")),
    employed: optional(people("employment_taxpayers")), employmentIncome: optional(euros("employment_income")),
  };
}

/** Work expenses by pay: which share has the flat deduction, which one claims more, and how much more on average. */
export type PayClass = { readonly pay: number; readonly cases: number; readonly flatShare: number; readonly higherShare: number; readonly excess: number };
export type Expenses = { readonly year: number; readonly flat: number; readonly classes: readonly PayClass[]; readonly cases: number };
export function expensesOf(facts: Ledger, year: number, flat: number): Expenses {
  const rows = facts.from(`lest-${year}`).filter((f) => /^pay (?!total)/.test(f.variant));
  const classes = [...Map.groupBy(rows, (f) => f.variant).values()].map((figures) => {
    const get = (name: string) => figures.find(({ figure }) => figure === name)?.value ?? 0, cases = get("pay_cases"), higher = get("higher_expense_cases");
    return { pay: (get("gross_pay") * MILLION) / cases, cases, flatShare: get("flat_deduction_cases") / cases, higherShare: higher / cases,
      excess: (get("higher_expenses") * MILLION) / higher - flat };
  });
  return { year, flat, classes, cases: classes.reduce((sum, { cases }) => sum + cases, 0) };
}

// --- Growth ---

export type Growth = { readonly pay: number; readonly jobs: number };
/** Pay per employee and the number of employees, one year against another; after the last year counted by the middle path of the newest pension report. */
export function growthBetween(ledger: Ledger, from: number, to: number): Growth {
  if (to < from) {
    const { pay, jobs } = growthBetween(ledger, to, from);
    return { pay: 1 / pay, jobs: 1 / jobs };
  }
  const years = Array.from({ length: to - from }, (_, i) => from + i + 1);
  const all = (what: keyof Growth) => years.reduce((soFar, year) => soFar * (1 + yearly(ledger, what, year)), 1);
  return { pay: all("pay"), jobs: all("jobs") };
}
function yearly(ledger: Ledger, what: keyof Growth, year: number): number {
  const counted = what === "pay" ? "pay_per_employee" : "employees", at = (y: number) => ledger.known(counted, y, { place: PLACE, world: WORLD })?.value;
  const now = at(year), before = at(year - 1);
  if (now !== undefined && before !== undefined) return now / before - 1;
  const middle = { place: PLACE, world: WORLD, variant: "pay-middle/work-middle" };
  const expected = ledger.known(what === "pay" ? "pay_growth" : "employees_growth", year, middle)?.value;
  if (expected === undefined) throw new Error(`no growth of ${what} for ${year}`);
  return expected;
}
export const openGrowth = openLedger;

// --- Law of a year in the few numbers that the tax money needs ---

/** One more step of the rate: `rate` is added to the rate of the curve on taxable income between `from` and `to`, for one person. */
export type Step = { readonly from: number; readonly to: number; readonly rate: number };
export type MoneyLaw = {
  readonly tax: TaxLaw;
  readonly steps: readonly Step[];
  /** Euros a month for a child, the average where it depended on the order of the children. */
  readonly childBenefit: number;
  /** Euros a year for a child, both parents together, with the part for care and education. */
  readonly childAllowance: number;
  /** Euros a year for a single parent with one child. */
  readonly singleParentRelief: number;
};

const EVERY_YEAR = { place: PLACE, world: WORLD } as const;
/** The value of the newest year up to this one; where the record begins later, its first value. */
function since(facts: Ledger, figure: string, year: number, variant = "actual"): number {
  const series = facts.series(figure, { ...EVERY_YEAR, variant });
  return (series.findLast((f) => f.year <= year) ?? series[0]!).value;
}
/** In a straight line between the years that are printed. */
function between(facts: Ledger, figure: string, year: number, variant: string): number {
  const series = facts.series(figure, { ...EVERY_YEAR, variant }), after = series.find((f) => f.year >= year) ?? series.at(-1)!;
  const before = series.findLast((f) => f.year <= year) ?? series[0]!;
  return before.year === after.year ? before.value : before.value + ((after.value - before.value) * (year - before.year)) / (after.year - before.year);
}

const ORDERS = ["first", "second", "third", "fourth"].map((order) => `${order} child`);
/** Average child benefit of a year, by how many first, second, third and further children there are. */
export function averageBenefit(facts: Ledger, year: number, rates = ORDERS.map((order) => since(facts, "child_benefit", year, order))): number {
  const children = ORDERS.map((order) => between(facts, "child_benefit_children", year, order));
  return rates.reduce((sum, rate, i) => sum + rate * children[i]!, 0) / children.reduce((sum, count) => sum + count, 0);
}
export const childrenWithBenefit = (facts: Ledger, year: number): number => between(facts, "child_benefit_children", year, "all children") * 10 ** 3;

/** From 2024 on the law of the calculator, before that the record of earlier law. */
export function moneyLawOf(facts: Ledger, year: number): MoneyLaw {
  return year >= taxFigures.years.first ? lawNow(year) : earlierLaw(facts, year);
}
function lawNow(year: number): MoneyLaw {
  const benefits = benefitLaw(`${year}-12-31`);
  return { tax: taxLaw(year), steps: [], childBenefit: benefits.childBenefit, singleParentRelief: benefits.singleParentTaxRelief,
    childAllowance: (benefits.childAllowance + benefits.childCareAllowance) / HALF };
}
/** What the calculation of tax money does not touch, such as contributions, stays as in the first year of law.json. */
function earlierLaw(facts: Ledger, year: number): MoneyLaw {
  const at = (figure: string) => since(facts, figure, year), free = at("solidarity_free_tax");
  const tariff = tariffFrom({
    basicAllowance: at("basic_allowance"), entryRate: at("lowest_income_tax_rate"),
    secondZoneFrom: at("second_zone_from"), secondZoneRate: at("second_zone_rate"),
    topRateFrom: at("top_rate_from"), topRate: at("top_rate"), highestRateFrom: at("highest_rate_from"), highestRate: at("highest_rate"),
  });
  const tax = { ...taxLaw(taxFigures.years.first), ...tariff, employeeLumpSum: at("work_expenses_flat"), solidarityRate: at("solidarity_rate"),
    solidarityPhaseInRate: at("solidarity_phase_in"), solidarityExemptionSingle: free, solidarityExemptionJoint: free / HALF };
  return {
    tax, steps: [], childBenefit: averageBenefit(facts, year), childAllowance: at("child_tax_allowance"), singleParentRelief: at("single_parent_tax_relief"),
  };
}

/** Taxes on which the surcharge is paid without any free amount: on dividends, interest and company profits. Euros a year. */
export const otherTaxesWithSurcharge = (facts: Ledger, year: number): number =>
  ["dividend_tax", "interest_tax", "corporation_tax"].reduce((sum, name) => sum + facts.known(name, year, EVERY_YEAR)!.value * MILLION, 0);
