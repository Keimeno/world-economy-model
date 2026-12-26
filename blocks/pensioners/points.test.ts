import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, OLDEST } from "../people/history.ts";
import type { People } from "../people/types.ts";
import { points, reached, startedShare, yearAverage, type AgesInLaw, type Profile } from "./points.ts";

const row = (value: (age: number) => number) => Float64Array.from({ length: OLDEST + 1 }, (_, age) => value(age));
const none = bySex(() => row(() => 0));
const law = (regular: number, extra: Readonly<Record<number, number>> = {}): AgesInLaw => (
  { earliestAge: () => 63 * 12, retirementAge: () => regular * 12, longInsuredAge: () => 63 * 12, extraVolume: (year) => extra[year] ?? 0 });
/** The same number of people at every age, year after year. */
const steady = (rows: number): People => {
  const same = Array.from({ length: rows }, () => row(() => 100));
  return { place: "XX", from: 2020, men: same, women: same };
};
const plain: Profile = {
  year: 2020,
  old: bySex(() => ({ from: 1920, byBirthYear: Array(33).fill(40), growth: 0, starts: { early: 0, between: 0, after45Years: 0, regular: 1 } })),
  disability: none, widowed: none, trend: { disability: { men: 0, women: 0 }, widowed: { men: 0, women: 0 } },
};
const near = (a: number, b: number, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} is not ${b}`);

test("nothing changes, so the index stays at 1", () => {
  for (const v of points(steady(6), plain, law(65), 2020)) near(v, 1);
});

test("half of those who turn 65 in a year are 65 on 1 July", () => {
  assert.deepEqual([64, 65, 66].map((age) => reached(age, 65 * 12)), [0, 0.5, 1]);
  near(reached(66, 66 * 12 + 2), 0.5 - 2 / 12);
});

test("a retirement age one year higher takes one birth year away", () => {
  const rising: AgesInLaw = { ...law(65), retirementAge: (born) => (born < 1960 ? 65 : 66) * 12 };
  const index = points(steady(8), plain, rising, 2020);
  // Paid in 2024: half of those turning 65, ages 66 to 99, and one and a half times 100 (those who stay in the open group count again). In 2026 one age less.
  near(index[4]!, 1);
  near(index[5]!, 35.5 / 36);
  near(index[6]!, 35 / 36);
});

test("extra volume by law comes on top from its year on, not in the first year", () => {
  const index = points(steady(5), plain, law(65, { 2020: 0.5, 2022: 0.03 }), 2020);
  [1, 1, 1.03, 1.03].forEach((v, i) => near(index[i]!, v));
});

test("disability pensions last as long as the regular age has not come", () => {
  const nothingOld = bySex((sex) => ({ ...plain.old[sex], byBirthYear: [0] }));
  const disabled: Profile = { ...plain, old: nothingOld, disability: bySex(() => row((age) => (age >= 60 && age < 68 ? 1 : 0))) };
  const rising: AgesInLaw = { ...law(65), retirementAge: (born) => (born < 1960 ? 65 : 67) * 12 };
  const index = points(steady(10), disabled, rising, 2020);
  near(index[8]!, 7.5 / 5.5);
});

test("the four kinds of start add up, and a later start means less", () => {
  const starts = { early: 0.2, between: 0.2, after45Years: 0.2, regular: 0.4 }, ages = { earliest: 756, after45Years: 780, regular: 804 };
  const shares = [61, 63, 64, 65, 66, 67, 68].map((age) => startedShare(starts, age, ages));
  assert.equal(shares[0], 0);
  near(shares.at(-1)!, 1);
  shares.slice(1).forEach((s, i) => assert.ok(s >= shares[i]!));
  assert.ok(startedShare(starts, 65, ages, 6) < startedShare(starts, 65, ages));
});

test("the average of the year follows one birth year", () => {
  const people: People = { place: "XX", from: 2020, men: [row((age) => age), row((age) => 10 * age)], women: [row(() => 0), row(() => 0)] };
  near(yearAverage(people, 2020).men[50]!, (49 + 500) / 2);
  assert.throws(() => yearAverage(people, 2021), /needs the people/);
});

test("a profile from the future is refused", () => {
  assert.throws(() => points(steady(3), plain, law(65), 2019), /only 2019 is allowed/);
});

test("higher start ages and points lie above the middle, lower ones below, and the first year is certain", () => {
  const at = (startAge: number, pointsPerPerson: number) => points(steady(12), plain, law(65), 2020, { startAge, pointsPerPerson });
  for (const [z, sign] of [[-1, -1], [1, 1]] as const) for (const index of [at(z, 0), at(0, z)]) {
    assert.equal(index[0], 1);
    assert.ok(sign * (index[10]! - 1) > 0);
  }
});

test("the same earliest and regular age: everybody starts on that day, also if a shifted start falls on a birthday", () => {
  const between = { early: 0, between: 1, after45Years: 0, regular: 0 }, same = { earliest: 62 * 12, after45Years: 62 * 12, regular: 62 * 12 };
  for (const later of [-4.5, -1.5, 0, 1.5, 4.5]) {
    const share = startedShare(between, 62, same, later);
    assert.ok(share >= 0 && share <= 1, `${later} months later: ${share}`);
  }
  assert.equal(startedShare(between, 61, same), 0);
  assert.equal(startedShare(between, 63, same), 1);
});
