// How a change moves in time (questions/README.md, "Steps"): in a straight line from the first group concerned to the last, and back when it ends.
import { yearOf, type CheckedChange } from "../../../packages/questions/index.ts";
import type { KnownPensionLaw } from "../../../rules/de/pension/law.ts";
import type { Change, Lever } from "./types.ts";

/** A lever with what a reader has to know about it. */
export type PensionLever = Lever & {
  /** Who pays and what the lever leaves out, in words. */
  readonly notes: readonly string[];
  /** For money: the ways an amount can go on. */
  readonly moves?: readonly string[];
  /** What the check of a question has to know (packages/questions, `Movable`). */
  readonly none?: boolean;
  readonly once?: boolean;
  readonly notWith?: readonly string[];
};

/** Rates of contributions change with the year, the pension value on 1 July. A yearly number counts for a year if it holds in the middle of it. */
export const NEW_YEAR = "01-01", JULY = "07-01";

const number = (value: number | "none", lever: string): number => {
  if (value === "none") throw new Error(`${lever} needs a number`);
  return value;
};

/** Share of the way from the old value to the new one for step `i` of `n`: the first group concerned has already moved. */
const way = (i: number, n: number): number => Math.min(1, (i + 1) / Math.max(1, n));

/** The value of a year, or undefined as long as the old one holds. `day`: when in the year it is looked at. */
export function inYear({ from, to, starts, fullFrom, ends }: Change, year: number, day: string): number | "none" | undefined {
  const at = `${year}-${day}`;
  if (at < starts || (ends !== undefined && at > ends)) return undefined;
  if (from === "none" || to === "none") return to;
  const first = firstYear(starts, day), last = firstYear(fullFrom, day);
  return from + (to - from) * way(year - first, last - first + 1);
}

/** The first year whose day comes on or after another day. */
const firstYear = (day: string, inEveryYear: string): number => yearOf(day) + (day.slice(5) > inEveryYear ? 1 : 0);

/** A day as a year with a fraction. Months are enough for ages. */
const asYears = (day: string): number => yearOf(day) + (Number(day.slice(5, 7)) - 1) / 12;
/** The hair that keeps 65 years and 7 months from missing its own day. */
const HAIR = 1e-6;

/** The birth year whose first members reach an age on a day, if `age` gives it in months by birth year. */
export function bornFor(day: string, age: (birthYear: number) => number): number {
  const when = asYears(day);
  let born = yearOf(day) - 100;
  while (born + 1 + age(born) / 12 <= when + HAIR) born += 1;
  return born;
}

/**
 * Ages in months by birth year. The first birth year concerned is the one that reaches the old age when the change starts, the last one reaches the new age
 * when it holds in full; each year in between takes an equal step, in whole months.
 */
export function agesByBirth(change: Change, old: (birthYear: number) => number): (birthYear: number) => number {
  const [from, to] = [number(change.from, change.lever) * 12, number(change.to, change.lever) * 12];
  const first = Math.floor(asYears(change.starts) - from / 12 + HAIR), last = Math.floor(asYears(change.fullFrom) - to / 12 + HAIR);
  const oneStroke = change.starts === change.fullFrom, steps = oneStroke ? 1 : last - first + 1;
  const over = change.ends === undefined ? Infinity : asYears(change.ends);
  return (born) => {
    if (born < first || born + to / 12 > over) return old(born);
    return Math.round(from + (to - from) * way(born - first, steps));
  };
}

/** The first and the last year in which a yes holds, if it is looked at on a day of each year. */
export function yearsOf({ starts, ends }: Change, day: string): { readonly from: number; readonly to?: number } {
  return { from: firstYear(starts, day), ...(ends === undefined ? {} : { to: firstYear(ends, day) - (ends.slice(5) === day ? 0 : 1) }) };
}

/** Share of a birth year that reaches an age (in months) on a day or later. Birthdays are spread over the year. */
export const partConcerned = (day: string, birthYear: number, age: number): number =>
  Math.min(1, Math.max(0, birthYear + 1 - (asYears(day) - age / 12)));

/** An age that is written as a distance to the regular one. `bornOn`: the birth year that reaches the old age on a day. */
export function distanceLever(
  which: "earliest" | "after45Years", bornOn: (law: KnownPensionLaw, day: string) => number, notes: readonly string[],
): PensionLever {
  return {
    part: "pensions",
    now: ({ pensions: { law, beforeRegularAge } }, day) => {
      const months = beforeRegularAge?.[which]?.(bornOn(law, day)) ?? "none";
      return months === "none" ? months : months / 12;
    },
    apply: (setting, change) => {
      const { law, beforeRegularAge = {} } = setting.pensions, { to } = change, before = beforeRegularAge[which] ?? ((): "none" => "none");
      const first = bornOn(law, change.starts), last = change.ends === undefined ? Infinity : bornOn(law, change.ends);
      const distance = (born: number) => (born < first || born > last ? before(born) : to === "none" ? to : to * 12);
      return { ...setting, pensions: { ...setting.pensions, beforeRegularAge: { ...beforeRegularAge, [which]: distance } } };
    },
    notes,
    none: true,
  };
}

/** The part of a checked change that says how an amount goes on. */
export const movesOf = (change: Change): string => (change as Partial<CheckedChange>).moves ?? "";
