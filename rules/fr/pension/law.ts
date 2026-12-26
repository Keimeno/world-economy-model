// The numbers of the pension law by date, and how those that are set every year go on. CSS = Code de la sécurité sociale. Every number is in law.json.
// Words of the law: ceiling = plafond de la sécurité sociale, minimum wage = Smic, minimum pension = minimum contributif, quarter = trimestre d'assurance.
import type { Economy } from "../../../packages/lives/index.ts";
import data from "./law.json" with { type: "json" };

export type Entry = {
  readonly what: string;
  /** First and last day, null if open. For ages and full durations these are dates of birth. */
  readonly from: string;
  readonly to: string | null;
  readonly value: number;
  readonly unit: string;
  /** How it goes on after the last entry. */
  readonly moves: string;
  readonly paragraph: string;
  readonly source: string;
  /** Null for a data service without pages. */
  readonly page: number | null;
  readonly note: string;
};
export type Law = readonly Entry[];
export const LAW: Law = data;

export const firstOf = (year: number, month = 1): string => `${year}-${String(month).padStart(2, "0")}-01`;

const find = (law: Law, what: string, day: string): Entry | undefined => law.find((e) => e.what === what && e.from <= day && day <= (e.to ?? day));

/** What the law says on a day; for ages and full durations the day is the date of birth. */
export function inLaw(law: Law, what: string, day: string): number {
  const found = find(law, what, day);
  if (!found) throw new Error(`the law has no "${what}" for ${day}`);
  return found.value;
}

const lastYear = (law: Law, what: string): number => Math.max(...law.filter((e) => e.what === what).map(({ from }) => Number(from.slice(0, 4))));

/** A yearly number of the law: as published, then times its growth in every later year. */
function goingOn(law: Law, what: string, year: number, growth: (year: number) => number, month = 1): number {
  const last = lastYear(law, what);
  let value = inLaw(law, what, firstOf(Math.min(year, last), month));
  for (let y = last + 1; y <= year; y += 1) value *= growth(y);
  return value;
}

/** Growth of average pay in the year before: that is known when the numbers of 1 January are set. */
const payBefore = ({ averagePay }: Economy, year: number): number => averagePay(year - 1) / averagePay(year - 2);

/** The most pay a year that counts in the general scheme (L241-3 CSS). It follows average pay. Not rounded: every year the same way would add up. */
export const ceiling = (law: Law, year: number, economy: Economy): number => goingOn(law, "ceiling", year, (y) => payBefore(economy, y));

/** Euros an hour on 1 January: prices, and half of what pay gains on them (L3231-2, L3231-8 Code du travail). */
export function minimumWage(law: Law, year: number, economy: Economy): number {
  return goingOn(law, "minimumWage", year, (y) => {
    const prices = economy.prices(y - 1) / economy.prices(y - 2);
    return prices * (1 + Math.max(0, payBefore(economy, y) / prices - 1) / 2);
  });
}

/** An amount of the minimum pension in a year. It follows the minimum wage from 1 January to 1 January (D351-2-1 CSS). */
export function byMinimumWage(law: Law, what: string, year: number, economy: Economy): number {
  const last = lastYear(law, what);
  return (inLaw(law, what, firstOf(last)) * minimumWage(law, Math.max(year, last), economy)) / minimumWage(law, last, economy);
}

/** What one point costs in a year (valeur d'achat). Set on 1 January, so it follows the pay of the year before. */
export const pointPrice = (law: Law, year: number, economy: Economy): number =>
  goingOn(law, "pointPrice", year, (y) => payBefore(economy, y) - inLaw(law, "priceBehindPay", firstOf(y)));

/** What one point pays a year (valeur de service). Set on 1 November from the pay of that year; it never falls. */
export function pointValue(law: Law, year: number, month: number, { averagePay }: Economy): number {
  const set = month < 11 ? year - 1 : year;
  return goingOn(law, "pointValue", set, (y) => Math.max(1, averagePay(y) / averagePay(y - 1) - inLaw(law, "valueBehindPay", firstOf(y))), 11);
}
