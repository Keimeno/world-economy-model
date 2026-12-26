import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, OLDEST } from "../people/history.ts";
import type { People } from "../people/types.ts";
import { volumeByStart } from "./by-start.ts";
import { withJoined } from "./joined.ts";
import { points, type Paid, type Profile } from "./points.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) < 1e-9, `${what} ${a} is not ${b}`);
const none = { men: 0, women: 0 }, empty = () => bySex(() => new Float64Array(OLDEST + 1));
const plain: Profile = {
  year: 2029, old: bySex(() => ({ from: 1920, byBirthYear: [40], growth: 0, starts: { early: 0, between: 0, after45Years: 0, regular: 1 } })),
  disability: empty(), widowed: empty(), trend: { disability: none, widowed: none },
};
const total = (row: readonly number[]) => row.reduce((all, x) => all + x, 0);

test("new members get pensions like all others, in the ratio of the points they earned; widows and widowers in that of the other sex", () => {
  const widowed = { ...plain, widowed: bySex(() => new Float64Array(OLDEST + 1).fill(2)) };
  const paid: Paid = () => ({ old: 30, disabled: 4 });
  const more = withJoined(paid, widowed, (sex, born) => (born < 1990 ? 0 : sex === "men" ? 10 : 5), () => 40);
  assert.deepEqual(more("men", 70, 2050), paid("men", 70, 2050), "born in 1980, nobody joined");
  const man = more("men", 70, 2060), woman = more("women", 70, 2060);
  near(man.old, 30 * 1.25 + 2 * 0.125);
  near(man.disabled, 5);
  near(woman.old, 30 * 1.125 + 2 * 0.25);
});

/** One man in each age, nobody else, for seven years from 2030 on. */
const people: People = { place: "XX", from: 2030, men: Array.from({ length: 8 }, () => new Float64Array(OLDEST + 1).fill(1)),
  women: Array.from({ length: 8 }, () => new Float64Array(OLDEST + 1)) };
const from67: Paid = (_, age) => ({ old: age >= 67 ? 10 : 0, disabled: 0 });

test("pensions by the year of their start: every year one more birth year starts, and the old ones die out", () => {
  const rows = volumeByStart(people, plain, from67, 2032);
  assert.deepEqual(rows.map((row) => row.length), [2, 3, 4, 5, 6]);
  // The last group holds everybody of 100 and older, one and a half people here.
  assert.deepEqual(rows[0], [320 + 15, 10]);
  assert.deepEqual(rows[4], [280 + 15, 10, 10, 10, 10, 10]);
});

test("the parts add up to the volume that the block gives without them", () => {
  const paid: Paid = (_, age, year) => ({ old: Math.max(0, age - 60) * (1 + (year - 2030) / 50), disabled: age < 65 && age > 50 ? 3 - (age - 50) / 10 : 0 });
  const own = { ...plain, widowed: bySex(() => Float64Array.from({ length: OLDEST + 1 }, (_, age) => age / 20)) };
  const law = { retirementAge: () => 804, earliestAge: () => 756, longInsuredAge: () => 780, extraVolume: () => 0 };
  const volume = points(people, own, law, 2030, {}, paid), rows = volumeByStart(people, own, paid, 2031);
  rows.forEach((row, i) => near(total(row) / total(rows[0]!), volume[i + 1]! / volume[1]!, String(2031 + i)));
});

test("a pension that shrinks shrinks in all its parts", () => {
  const paid: Paid = (_, age, year) => ({ old: age === 70 + year - 2030 ? (year < 2033 ? 10 * (year - 2029) : 15) : 0, disabled: 0 });
  assert.deepEqual(volumeByStart(people, plain, paid, 2031).slice(0, 3), [[10, 10], [10, 10, 10], [5, 5, 5, 0]]);
});
