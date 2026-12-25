// The two forecasts ours has to beat, both made on the day of the report: the report itself, and "no change".
import { coveringRate } from "../../cases/de/forecast.ts";
import type { World } from "../../cases/de/pensioners.ts";
import type { Figure, Ledger } from "../../packages/records/index.ts";
import type { Range } from "../../packages/runner/index.ts";
import type { Target } from "./outcomes.ts";

/** What a forecast says about one year. */
export type Said = { readonly year: number } & Readonly<Record<Target, number>>;
export type Ranges = Readonly<Partial<Record<Target, Range>>>;

const MIDDLE = "pay-middle/work-middle";
const VARIANTS = ["low", "middle", "high"].flatMap((pay) => ["low", "middle", "high"].map((work) => `pay-${pay}/work-${work}`));
const PLACES = ["DE", "DE-W"];
const CONTRIBUTIONS = ["income_compulsory", "income_unemployed", "income_children", "income_other_contributions"];
/** Money from the federal budget that is printed for every year. */
const FEDERAL = ["income_federal", "income_federal_special", "income_floor_refund", "income_mothers_refund", "income_capital_fund"];

/** The report's middle calculation, the year of the report first. */
export function reportSays(ledger: Ledger, report: number): Said[] {
  const of = lookIn(ledger.from(`rvb-${report}`), MIDDLE);
  const must = (figure: string, year: number) => of(figure, year) ?? missing(report, figure, year);
  const contributionsPrinted = (year: number): number | undefined => {
    const parts = CONTRIBUTIONS.map((figure) => of(figure, year));
    return of("income_contributions", year) ?? (parts.includes(undefined) ? undefined : sum(parts));
  };
  const federal = (year: number) => sum(FEDERAL.map((figure) => of(figure, year)));
  /** After the medium term only totals and federal money are printed. The small items stay as in the last year that shows them: they are below 1% of income. */
  let small = 0;
  const contributions = (year: number): number => {
    const printed = contributionsPrinted(year), left = must("income_total", year) - federal(year);
    if (printed !== undefined) small = left - printed;
    return left - small;
  };
  return yearsOf(ledger, report).map((year) => {
    const rate = must("contribution_rate", year);
    const money = { contributions: contributions(year), income: must("income_total", year), spending: must("spending_total", year) };
    return { year, value: must("pension_value", year), covering: coveringRate({ rate, ...money }), rate, level: must("level_before_tax", year) };
  });
}

/** From the lowest to the highest of the nine variants, for whatever a report prints in all nine. No report prints the accounts of all nine. */
export function reportRanges(ledger: Ledger, report: number): ReadonlyMap<number, Ranges> {
  const variants = VARIANTS.map((variant) => lookIn(ledger.from(`rvb-${report}`), variant));
  const range = (figure: string, year: number): Range | undefined => {
    const values = variants.map((of) => of(figure, year)).filter((x) => x !== undefined);
    const middle = variants[VARIANTS.indexOf(MIDDLE)]!(figure, year);
    return values.length < VARIANTS.length ? undefined : { low: Math.min(...values), middle: middle!, high: Math.max(...values) };
  };
  return new Map(yearsOf(ledger, report).slice(1).map((year) => {
    const all = { value: range("pension_value", year), rate: range("contribution_rate", year), level: range("level_before_tax", year) };
    return [year, Object.fromEntries(Object.entries(all).filter(([, found]) => found !== undefined))];
  }));
}

/** Rates and level stay as the report sees its own year; the pension value grows as on average in the ten years before. */
export function noChange(report: readonly Said[], facts: World["facts"]): Said[] {
  const now = report[0]!;
  const growth = (now.value / facts.pensionValue(now.year - 10, "DE-W")) ** (1 / 10);
  return report.map(({ year }) => ({ ...now, year, value: now.value * growth ** (year - now.year) }));
}

function yearsOf(ledger: Ledger, report: number): number[] {
  const printed = ledger.from(`rvb-${report}`).filter((f) => f.figure === "contribution_rate" && f.variant === MIDDLE && f.year >= report);
  return printed.map((f) => f.year).sort((a, b) => a - b);
}

function lookIn(figures: readonly Figure[], variant: string): (figure: string, year: number) => number | undefined {
  // The value of the report's own year is no forecast any more: the reports print it as a result.
  const found = (place: string, kind: string) =>
    new Map(figures.filter((f) => f.place === place && f.variant === kind).map((f) => [`${f.figure} ${f.year}`, f.value]));
  const tables = [variant, ...(variant === MIDDLE ? ["actual"] : [])].flatMap((kind) => PLACES.map((place) => found(place, kind)));
  return (figure, year) => tables.find((table) => table.has(`${figure} ${year}`))?.get(`${figure} ${year}`);
}

const sum = (list: readonly (number | undefined)[]): number => list.reduce<number>((all, x) => all + (x ?? 0), 0);

function missing(report: number, figure: string, year: number): never {
  throw new Error(`the report of ${report} prints no ${figure} for ${year}`);
}
