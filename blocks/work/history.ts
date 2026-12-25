// What was seen: which share of the people of each age and sex were employees with social insurance on 30 June, year by year.
import type { People } from "../people/types.ts";

export type BySex<T> = { readonly men: T; readonly women: T };
export const bySex = <T>(make: (sex: "men" | "women") => T): BySex<T> => ({ men: make("men"), women: make("women") });

/** Five-year age groups by their first age. The last one is 65 and older; hardly anybody has insured work from 75 on. */
export const GROUPS = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65] as const;
export const NO_WORK_FROM = 75;
export const groupOf = (age: number): number => Math.min(GROUPS.length - 1, Math.floor((age - 15) / 5));
const end = (group: number): number => GROUPS[group + 1] ?? NO_WORK_FROM;
export const agesOf = (group: number): number[] => Array.from({ length: end(group) - GROUPS[group]! }, (_, i) => GROUPS[group]! + i);

/** Employees by group, in the order of GROUPS. */
export type Employees = ReadonlyMap<number, BySex<readonly number[]>>;
/** Employees aged 63, 64 and 65, where they were counted. */
export type NearPension = ReadonlyMap<number, BySex<readonly number[]>>;

export type WorkHistory = {
  /** Share of people who are employees, by group. */
  readonly shares: ReadonlyMap<number, BySex<readonly number[]>>;
  /** The same for each age from 60 to 74 in the years with counts near the pension age. */
  readonly exits: ReadonlyMap<number, BySex<readonly number[]>>;
};

/** People of each age on 30 June, from those on 1 January: half have had their birthday. Moves and deaths of half a year are left out. */
export const midYear = (row: ArrayLike<number>): Float64Array => Float64Array.from({ length: row.length },
  (_, age) => ((row[age - 1] ?? row[age]!) + row[age]!) / 2);

export function workHistory(people: People, employees: Employees, near: NearPension = new Map()): WorkHistory {
  const shares = new Map<number, BySex<readonly number[]>>(), exits = new Map<number, BySex<readonly number[]>>();
  for (const [year, counted] of employees) {
    const rows = bySex((sex) => people[sex][year - people.from]);
    if (!rows.men || !rows.women) continue;
    const all = bySex((sex) => midYear(rows[sex]!));
    shares.set(year, bySex((sex) => GROUPS.map((from, group) => counted[sex][group]! / total(all[sex], from, end(group)))));
    const single = near.get(year);
    if (single) exits.set(year, bySex((sex) => exitCurve(all[sex], counted[sex], single[sex])));
  }
  return { shares, exits };
}

/** Within 60 to 62 and within 66 to 74 one share for all: there is no count by single age. */
function exitCurve(people: Float64Array, employees: readonly number[], near: readonly number[]): readonly number[] {
  const [at63, at64, at65] = near as [number, number, number];
  const before = (employees[9]! - at63 - at64) / total(people, 60, 63), after = (employees[10]! - at65) / total(people, 66, NO_WORK_FROM);
  return [before, before, before, at63 / people[63]!, at64 / people[64]!, at65 / people[65]!, ...Array<number>(NO_WORK_FROM - 66).fill(after)];
}

export function total(row: ArrayLike<number>, from: number, to: number): number {
  let sum = 0;
  for (let i = from; i < to; i += 1) sum += row[i]!;
  return sum;
}
