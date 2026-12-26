// The numbers of Danish pension law by date, and how they go on after the last one known. All numbers are in law.json, with paragraph, source and page.
// Words of the law: basic amount = grundbeløb, supplement = pensionstillæg, free income = fradragsbeløb,
// levy = arbejdsmarkedsbidrag, public pension = folkepension.
import type { Economy } from "../../../packages/lives/index.ts";
import data from "./law.json" with { type: "json" };

export type Entry = {
  readonly what: string;
  /** First and last day; for "regularAge" these are dates of birth. Null: open. */
  readonly from: string | null;
  readonly to: string | null;
  readonly value: number;
  readonly unit: string;
  readonly moves: string;
};
export type Law = readonly Entry[];

/** The law of today, with changes already passed. */
export const LAW: Law = data;

/** Amounts that are set anew: the same law with the amounts known in a year. Ages and rules stay as they are today. */
export const withAmountsOf = (year: number, law: Law = LAW): Law =>
  law.filter(({ from, moves }) => !["pay", "decision"].includes(moves) || from === null || from <= `${year}-12-31`);

const inForce = (law: Law, what: string, day: string): Entry | undefined => law.findLast((entry) => entry.what === what && (entry.from ?? "") <= day);

/** A rule or a rate that holds on a day. */
export function rule(law: Law, what: string, day = "2027-01-01"): number {
  const entry = inForce(law, what, day);
  if (!entry) throw new Error(`the law knows no ${what} for ${day}`);
  return entry.value;
}

/** A rate in the middle of a year, 0 before the scheme existed. */
export const rateIn = (law: Law, what: string, year: number): number => inForce(law, what, `${year}-07-01`)?.value ?? 0;

/** Kroner rounded to the nearest multiple of `to`. */
export const nearest = (amount: number, to: number): number => Math.round(amount / to) * to;

/**
 * An amount of a year in kroner. After the last one known it follows pay: the law says so for the public pension (§ 49 (3)). For ATP it is our assumption:
 * the law leaves it to a decision. A year without an entry before that is an error.
 */
export function amountIn(law: Law, what: string, year: number, { averagePay }: Economy): number {
  const entry = inForce(law, what, `${year}-07-01`), last = law.findLast((other) => other.what === what);
  if (!entry || !entry.from || (entry !== last && entry.to !== null && entry.to < `${year}-07-01`)) throw new Error(`the law file has no ${what} for ${year}`);
  const known = Number(entry.from.slice(0, 4));
  return entry === last && year > known ? entry.value * (averagePay(year) / averagePay(known)) : entry.value;
}
