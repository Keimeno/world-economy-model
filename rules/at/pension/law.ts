// The numbers of the pension law by date, and how those that are set every year go on. Paragraphs are ASVG unless marked APG; all numbers are in law.json.
// Words of the law: revaluation number = Aufwertungszahl, ceiling = Höchstbeitragsgrundlage, supplement = Ausgleichszulage,
// corridor pension (between 63 and 65) = Korridorpension.
import type { Economy } from "../../../packages/lives/index.ts";
import data from "./law.json" with { type: "json" };

const YEARS = Array.from({ length: 2100 - 1955 + 1 }, (_, i) => 1955 + i);

export type Entry = {
  readonly what: string;
  /** First and last day; for ages these are dates of birth. Null: open. */
  readonly from: string;
  readonly to: string | null;
  readonly value: number;
  readonly unit: string;
  /** How it goes on after the last entry. */
  readonly moves: string;
  readonly paragraph: string;
  readonly source: string;
  readonly page: number;
  readonly note: string;
};

const byName: ReadonlyMap<string, readonly Entry[]> = Map.groupBy(data as readonly Entry[], ({ what }) => what);

/** Every number on every 1 January, looked up once: a life of 45 years asks for some thousand of them. */
const onNewYear = new Map([...byName].map(([what, entries]) => [what, new Map(YEARS.map((year) => [year, valueOn(entries, `${year}-01-01`)]))]));
const lastYears = new Map([...byName].map(([what, entries]) => [what, Math.max(...entries.map(({ from }) => Number(from.slice(0, 4))))]));

function valueOn(entries: readonly Entry[] | undefined, day: string): number | undefined {
  return entries?.find(({ from, to }) => from <= day && day <= (to ?? day))?.value;
}

/** What the law says on a day; for ages the day is the date of birth. Everybody is born on 1 January, and years start then as well. */
export function inLaw(what: string, year: number, day: "01-01" | "07-01" = "01-01"): number {
  const found = day === "01-01" ? known(what, year) : valueOn(byName.get(what), `${year}-${day}`);
  if (found === undefined) throw new Error(`the law of ${year} has no "${what}"`);
  return found;
}

const known = (what: string, year: number): number | undefined => onNewYear.get(what)?.get(year);
const lastYear = (what: string): number => lastYears.get(what)!;

/** The hair of 1e-7 rounds up halves that binary numbers store a little too small. */
export const cents = (x: number): number => Math.round(x * 100 + 1e-7) / 100;

/**
 * Growth of average insured pay from the third-last to the second-last year, never below 1 (§ 108a). Past ones are published with three decimals. Later ones
 * are not rounded: an assumed even growth would be rounded the same way every year, which adds up to a trend that nobody meant.
 */
export const revaluation = (year: number, { averagePay }: Economy): number =>
  known("revaluation", year) ?? (year > lastYear("revaluation") ? Math.max(1, averagePay(year - 2) / averagePay(year - 3)) : inLaw("revaluation", year));

/** The most pay that counts in a year with its 14 payments (§ 108 (3), § 12 (1) APG). Later ones are not rounded to full euros a day, for the same reason. */
export function yearlyCeiling(year: number, economy: Economy): number {
  const days = inLaw("ceilingDays", 2005);
  const last = lastYear("monthlyCeiling");
  if (year <= last) return inLaw("monthlyCeiling", year) * inLaw("paymentsAYear", 2005);
  return yearlyCeiling(year - 1, economy) * revaluation(year, economy) + (known("ceilingExtra", year) ?? 0) * days;
}

/** Pay a month that the state adds while a parent raises a small child (§ 44 (1) no. 18). */
export function childBase(year: number, economy: Economy): number {
  const first = known("childBase", year);
  return first ?? cents(childBase(year - 1, economy) * revaluation(year, economy));
}

/** Pay a month up to which work is not insured (§ 5 (1) no. 2 and (2)). Years before 2005 are not in the law file: any pay is insured then. */
export function uninsuredUpTo(year: number, economy: Economy): number {
  if (year < inLaw("accountOnlySince", 2005)) return 0;
  return known("uninsuredUpTo", year) ?? cents(uninsuredUpTo(year - 1, economy) * revaluation(year, economy));
}

/** Euros a month for each month of work before the age of 20 (§ 262a). */
export const earlyWork = (year: number, economy: Economy): number =>
  year <= lastYear("earlyWork") ? inLaw("earlyWork", year) : cents(earlyWork(year - 1, economy) * revaluation(year, economy));

/** Limits of the supplement and the bonus. They follow prices up to July of the year before (§ 108f); here it is the whole year before. */
export function priced(what: string, year: number, { prices }: Economy): number {
  const last = lastYear(what);
  return year <= last ? inLaw(what, year) : cents((inLaw(what, last) * prices(year - 1)) / prices(last - 1));
}
