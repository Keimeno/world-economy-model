// What came, by year, each value with the document that printed it first. Closed accounts of a year stand in the pension report of the next one.
import { coveringRate } from "../../cases/de/forecast.ts";
import type { Figure, Ledger } from "../../packages/records/index.ts";

export const TARGETS = ["value", "covering", "rate", "level"] as const;
/** Pension value West on 1 July, covering rate, contribution rate, pension level before tax. */
export type Target = (typeof TARGETS)[number];

export type Outcome = { readonly value: number; readonly doc: string; readonly page: string; readonly published: string };
export type Outcomes = Readonly<Record<Target, ReadonlyMap<number, Outcome>>>;

export const FIRST_YEAR = 2005;
const TODAY = "2026-12-25", LAST_REPORT = 2026;
/** Printed in 2026: the level for the years before the reports began to print it. */
const LEVELS_TODAY = "btd-21-8020";

export function outcomes(ledger: Ledger): Outcomes {
  const inDoc = (doc: string, figure: string, about: string | number, places: readonly string[] = ["DE"]): Figure | undefined => {
    for (const place of places) {
      const found = ledger.known(figure, about, { place, world: TODAY, doc });
      if (found) return found;
    }
    return undefined;
  };
  const reportsAfter = (year: number) => years(year + 1, LAST_REPORT).map((y) => `rvb-${y}`);
  const first = (docs: readonly string[], figure: string, year: number): Outcome => {
    for (const doc of docs) {
      const found = inDoc(doc, figure, year);
      if (found) return printed(found, found.value);
    }
    throw new Error(`no document prints ${figure} of ${year}`);
  };

  const value = (year: number): Outcome => {
    const found = inDoc(`rwb-${year}`, "pension_value", `${year}-07-01`, ["DE-W", "DE"])!;
    return printed(found, found.value);
  };
  const covering = (year: number): Outcome => {
    const [doc] = reportsAfter(year), of = (figure: string) => inDoc(doc!, figure, year)!;
    const income = of("income_total"), all = { contributions: of("income_contributions").value, income: income.value, spending: of("spending_total").value };
    return printed(income, coveringRate({ rate: of("contribution_rate").value, ...all }));
  };
  const until = (last: number, of: (year: number) => Outcome) => new Map(years(FIRST_YEAR, last).map((year) => [year, of(year)]));
  return {
    value: until(LAST_REPORT, value),
    covering: until(LAST_REPORT - 1, covering),
    rate: until(LAST_REPORT - 1, (year) => first(reportsAfter(year), "contribution_rate", year)),
    level: until(LAST_REPORT - 1, (year) => first([...reportsAfter(year), LEVELS_TODAY], "level_before_tax", year)),
  };
}

const printed = ({ doc, page, published }: Figure, value: number): Outcome => ({ value, doc, page, published });
const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
