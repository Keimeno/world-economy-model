// People in a kind of work that was outside the pension system: how many of them pay in once those who start it from a year on have to.
import type { BySex } from "./history.ts";

type Sex = "men" | "women";

export type Joining = {
  /** Share of all people of an age who do this work. It is taken to last; what changes is who of them has started since the rule. */
  readonly inWork: BySex<Float64Array>;
  /** Whoever starts this work in this year or later is concerned, and pays in from `paysFrom` to `paysTo`. */
  readonly startedFrom: number;
  readonly paysFrom: number;
  readonly paysTo?: number;
  /** Share of the people in this work who leave it within a year and make room for somebody new, on top of what the ages show. */
  readonly replaced: number;
  /** Share of those concerned who really pay in. */
  readonly joins: number;
};

/** Share of all people of an age who pay in because of the rule. */
export function payingIn({ inWork, startedFrom, paysFrom, paysTo = Infinity, replaced, joins }: Joining): (sex: Sex, age: number, year: number) => number {
  /** Of a birth year those who did this work before the rule and still do, by years since. */
  const stayed = new Map<string, number[]>();
  const before = (sex: Sex, born: number, year: number): number => {
    const row = inWork[sex], first = startedFrom - 1 - born, key = `${sex} ${born}`;
    if (first < 0) return 0;
    const known = stayed.get(key) ?? [row[Math.min(first, row.length - 1)]!];
    stayed.set(key, known);
    for (let age = first + known.length; age <= Math.min(year - born, row.length - 1); age += 1) {
      const leaving = row[age - 1]! > 0 ? Math.min(1, row[age]! / row[age - 1]!) : 0;
      known.push(known.at(-1)! * leaving * (1 - replaced));
    }
    return known[Math.min(year - startedFrom + 1, known.length - 1)]!;
  };
  return (sex, age, year) => (year < paysFrom || year > paysTo ? 0 : joins * Math.max(0, inWork[sex][age]! - before(sex, year - age, year)));
}
