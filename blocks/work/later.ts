// Changes a question makes to who is at work: people leave work later because a law says so, or more of them are at work than in the middle case.
import { bySex, NO_WORK_FROM, type BySex } from "./history.ts";
import { inside, type Shares } from "./rates.ts";

/** As in rates.ts: from this age on the way out of work moves with the law. */
const NEAR_PENSION = 60;

/** The whole way out of work moved to later ages. `months` by birth year; below zero people leave earlier. */
export function laterExits(shares: Shares, year: number, months: BySex<(born: number) => number>): Shares {
  return bySex((sex) => shares[sex].map((share, age) => {
    if (age < NEAR_PENSION || age >= NO_WORK_FROM) return share;
    // People of an age in the middle of a year come from two birth years.
    const years = (months[sex](year - age) + months[sex](year - age - 1)) / 24;
    return years === 0 ? share : between(shares[sex], age - years);
  }));
}

export type More = { readonly fromAge: number; readonly toAge: number; readonly points: number };

/** So many points more people of these ages at work. Nobody can work more than all. */
export function withMore(shares: Shares, more: readonly More[]): Shares {
  if (more.every(({ points }) => points === 0)) return shares;
  return bySex((sex) => shares[sex].map((share, age) => {
    const points = more.reduce((sum, { fromAge, toAge, points }) => (age >= fromAge && age <= toAge ? sum + points : sum), 0);
    return points === 0 ? share : inside(share + points);
  }));
}

function between(row: Float64Array, age: number): number {
  const below = Math.min(row.length - 1, Math.floor(age)), part = age - below;
  return row[below]! * (1 - part) + (row[below + 1] ?? 0) * part;
}
