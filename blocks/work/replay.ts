// Puts the rule back to earlier years and measures how far off it was. The number of people is the real one: only the shares are forecast here.
import type { People } from "../people/types.ts";
import { contributors, type RelativePay } from "./contributors.ts";
import { bySex, GROUPS, type Employees, type WorkHistory } from "./history.ts";
import { rates, SETTINGS, type Settings } from "./rates.ts";

export const AHEAD = [1, 3, 5, 10] as const;
/** Later starts are locked: they may not be used to choose anything, and nothing here runs them. */
export const STARTS = [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014] as const;

export type Case = {
  readonly place: string;
  readonly start: number;
  readonly ahead: number;
  /** Growth of the index since `start`: what came, the rule, its 80% range, and shares that stay as they are. */
  readonly came: number;
  readonly rule: number;
  readonly low: number;
  readonly high: number;
  readonly stays: number;
};

export type Place = { readonly people: People; readonly history: WorkHistory; readonly pay: RelativePay };
export type LawKnown = (year: number) => (birthYear: number) => number;

export const between = ({ place, from, men, women }: People, first: number, last: number): People =>
  ({ place, from: first, men: men.slice(first - from, last - from + 1), women: women.slice(first - from, last - from + 1) });

/** Employees weighted by pay, counted instead of forecast. */
export function counted(employees: Employees, pay: RelativePay, year: number): number {
  const row = employees.get(year)!, sum = bySex((sex) => GROUPS.reduce<number>((n, from, group) => n + row[sex][group]! * pay[sex][from]!, 0));
  return sum.men + sum.women;
}

export function replay({ people, history, pay }: Place, came: (year: number) => number, law: LawKnown, start: number, ahead: number,
  settings: Settings = SETTINGS): Case {
  const now = between(people, start, start + ahead), outlook = rates(history, start, law(start), settings);
  const growth = (shares: Parameters<typeof contributors>[1]) => contributors(now, shares, pay)[ahead]!;
  const today = outlook.middle(start);
  return {
    place: people.place, start, ahead, came: came(start + ahead) / came(start), rule: growth(outlook.middle),
    low: growth(outlook.at(-1)), high: growth(outlook.at(1)), stays: growth(() => today),
  };
}

export const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / list.length;
/** Average distance from what came, as a share. */
export const miss = (cases: readonly Case[], of: "rule" | "stays"): number => mean(cases.map((c) => Math.abs(c[of] / c.came - 1)));
export const bias = (cases: readonly Case[], of: "rule" | "stays"): number => mean(cases.map((c) => c[of] / c.came - 1));
export const held = (cases: readonly Case[]): number => mean(cases.map((c) => (c.came >= c.low && c.came <= c.high ? 1 : 0)));
