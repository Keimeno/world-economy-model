import assert from "node:assert/strict";
import { test } from "node:test";
import { bySex, OLDEST } from "../people/history.ts";
import type { People } from "../people/types.ts";
import { laterStarts, longerWork, type Later } from "./later.ts";
import { points, type AgesInLaw, type Profile, type Starts } from "./points.ts";

const YEAR = 2030, EARLY = 0.003, LATE = 0.005;
const law = (regular: number, after45Years = Math.min(65, regular)): AgesInLaw => (
  { earliestAge: () => 63 * 12, retirementAge: () => regular * 12, longInsuredAge: () => after45Years * 12, extraVolume: () => 0 });
const disabled = (rate: number) => bySex(() => Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age >= 50 && age <= 67 ? rate : 0)));
const profile = (starts: Partial<Starts>, disability = 0): Profile => ({
  year: YEAR,
  old: bySex(() => (
    { from: 1920, byBirthYear: Array<number>(60).fill(40), growth: 0, starts: { early: 0, between: 0, after45Years: 0, regular: 0, ...starts } })),
  disability: disabled(disability), widowed: disabled(0), trend: { disability: { men: 0, women: 0 }, widowed: { men: 0, women: 0 } },
});
const both = (share: number) => ({ before: share, after: share });
const option = (more: Partial<Later> = {}): Later => ({
  usual: law(67), law: law(67), worksOn: 0.5, drawsAtWork: both(0.4), perMonth: { early: EARLY, late: LATE },
  moreWork: () => 0, pointsPerPerson: () => 40, ...more,
});
const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) < 1e-9, `${what} ${a} is not ${b}`);
/** Old-age points of one man at an age in 2060, when a law or a habit has lasted for all of his life. */
const at = (age: number, p: Profile, o: Later) => laterStarts(p, o)("men", age, 2060);

const people: People = { place: "XX", from: YEAR, ...bySex(() => Array.from({ length: 8 }, () => new Float64Array(OLDEST + 1).fill(100))) };
const mixed = profile({ early: 0.2, between: 0.1, after45Years: 0.3, regular: 0.4 }, 4);

test("nothing moves: the option gives the same volume as the block without it, to the last digit", () => {
  assert.deepEqual(points(people, mixed, law(67), YEAR, {}, laterStarts(mixed, option())), points(people, mixed, law(67), YEAR));
});

test("whoever works beyond the usual pattern has not started, apart from those who draw a pension at work", () => {
  const more = (drawsAtWork: number) => option({ drawsAtWork: both(drawsAtWork), moreWork: (_, age) => (age === 65 ? 0.1 : 0) }), all = profile({ early: 1 });
  near(at(65, all, option()).old, 40);
  near(at(65, all, more(0)).old, 40 * 0.9);
  near(at(65, all, more(0.4)).old, 40 * (1 - 0.6 * 0.1));
  near(at(65, all, more(1)).old, 40);
  // Before the regular age another share draws a pension at work than after it.
  const apart = option({ drawsAtWork: { before: 0, after: 1 }, moreWork: (_, age) => (age < 75 ? 0.1 : 0) });
  near(at(65, profile({ after45Years: 1 }), apart).old, 40 * (0.5 - 0.1));
  // At 69 nobody waits. In the year of 67 half the year was before the regular age: half of the tenth waited, and half of that time earned a supplement.
  near(at(69, profile({ after45Years: 1 }), apart).old, 40 * (1 + 0.1 * 0.5 * 12 * LATE * 0.5));
});

test("waiting a year before the regular age takes 12 times 0.3% off the deduction, a year after it adds 12 times 0.5%, for good", () => {
  const one = (at: number) => option({ drawsAtWork: both(0), moreWork: (_, age) => (age === at ? 0.1 : 0) });
  near(at(80, profile({ early: 1 }), one(65)).old, 40 * (1 + 0.1 * 12 * EARLY));
  near(at(80, profile({ regular: 1 }), one(69)).old, 40 * (1 + 0.1 * 12 * LATE));
  // Without a deduction there is nothing to make smaller.
  near(at(80, profile({ after45Years: 1 }), one(65)).old, 40);
});

test("nobody can wait who has not reached the first age, and nobody can start before it", () => {
  const always = (share: number) => option({ drawsAtWork: both(0), moreWork: (_, age) => (age < 75 ? share : 0) });
  for (const share of [0.5, -0.5]) near(at(61, mixed, always(share)).old, 0);
  assert.ok(at(63, mixed, always(-0.9)).old <= 40 * 0.5 + 1e-9, "half of those who turn 63 are 63 on 1 July");
  assert.ok(at(64, mixed, always(0.9)).old >= 0);
});

test("fewer at work means earlier starts and larger deductions: the opposite of more at work", () => {
  const p = profile({ between: 0.5, regular: 0.5 }), steps = (share: number) => option({ moreWork: (_, age) => (age === 65 ? share : 0) });
  for (const age of [65, 80]) near(at(age, p, steps(0.05)).old + at(age, p, steps(-0.05)).old, 2 * at(age, p, option()).old);
});

test("a later regular age, and nobody works longer: all start as before and lose 0.3% for each month", () => {
  const o = option({ law: law(68), worksOn: 0 });
  near(at(80, profile({ regular: 1 }), o).old, 40 * (1 - 12 * EARLY));
  near(at(67, profile({ regular: 1 }), o).old, 40 * 0.5 * (1 - 12 * EARLY));
  near(at(80, profile({ early: 1 }), o).old, (40 * (1 - 60 * EARLY)) / (1 - 48 * EARLY));
  near(at(80, profile({ after45Years: 1 }), o).old, 40);
});

test("a later regular age, and all work longer: all start a year later with the pension they had before", () => {
  const o = option({ law: law(68), worksOn: 1, drawsAtWork: both(0) });
  for (const starts of [{ regular: 1 }, { early: 1 }, { between: 1 }]) {
    for (const age of [63, 64, 65, 67, 68, 80]) near(at(age, profile(starts), o).old, at(age - 1, profile(starts), option()).old, JSON.stringify(starts));
  }
  near(at(65, profile({ after45Years: 1 }), o).old, 20);
});

test("who draws a pension at work starts as before, with the larger deduction", () => {
  const part = at(80, profile({ regular: 1 }), option({ law: law(68), worksOn: 1, drawsAtWork: { before: 0.25, after: 1 } })).old;
  near(part, 40 * (0.75 + 0.25 * (1 - 12 * EARLY)));
});

test("a disability pension lasts until the new regular age and turns into the same old-age pension", () => {
  const p = profile({ regular: 1 }, 40), before = option(), after = option({ law: law(68) });
  assert.deepEqual([66, 67, 68].map((age) => at(age, p, before).disabled), [40, 20, 0]);
  assert.deepEqual([66, 67, 68, 69].map((age) => at(age, p, after).disabled), [40, 40, 20, 0]);
  near(at(80, p, after).old, 40);
});

test("a full pension after 45 years that comes later: a deduction up to the regular age, or longer work", () => {
  const p = profile({ after45Years: 1 }), o = (worksOn: number) => option({ law: law(67, 67), worksOn, drawsAtWork: both(0) });
  near(at(80, p, o(0)).old, 40 * (1 - 24 * EARLY));
  near(at(80, p, o(1)).old, 40);
  near(at(66, p, o(1)).old, 0);
});

test("the months people work longer: the share that works on, over those who can choose", () => {
  const later = (p: Profile, o: Later) => longerWork(p, o, "men", 1980);
  near(later(profile({ regular: 1 }), option({ law: law(68) })), 6);
  near(later(profile({ after45Years: 0.5, regular: 0.5 }), option({ law: law(68) })), 3);
  near(later(profile({ regular: 1 }, 20), option({ law: law(68) })), 6);
  near(later(profile({ regular: 1 }), option({ law: law(66) })), -6);
  near(later(mixed, option()), 0);
});

test("a larger deduction: whoever starts early pays it for each month, nobody else, and only from the birth year on that it names", () => {
  const o = (from: number) => option({ earlyNow: (born) => (born >= from ? 0.004 : EARLY) });
  near(at(80, profile({ early: 1 }), o(1980)).old, (40 * (1 - 48 * 0.004)) / (1 - 48 * EARLY));
  near(at(80, profile({ between: 1 }), o(1980)).old, (40 * (1 - 24 * 0.004)) / (1 - 24 * EARLY));
  near(at(80, profile({ early: 1 }), o(1981)).old, 40);
  for (const starts of [{ regular: 1 }, { after45Years: 1 }]) near(at(80, profile(starts), o(1980)).old, 40);
});

test("a later earliest age: whoever would have started before it waits, the others do not", () => {
  const from64 = option({ law: { ...law(67), earliestAge: () => 64 * 12 }, worksOn: 0 });
  near(at(63, profile({ early: 1 }), from64).old, 0);
  near(at(80, profile({ early: 1 }), from64).old, (40 * (1 - 36 * EARLY)) / (1 - 48 * EARLY));
  // Of those spread over 48 months the first 12 wait 6 months on average: 1.5 months for all.
  near(at(80, profile({ between: 1 }), from64).old, (40 * (1 - 22.5 * EARLY)) / (1 - 24 * EARLY));
  near(at(66, profile({ between: 1 }), from64).old * (1 - 24 * EARLY), at(66, profile({ between: 1 }), option()).old * (1 - 22.5 * EARLY));
  near(at(80, profile({ regular: 1 }), from64).old, 40);
  const later = (p: Profile) => longerWork(p, option({ law: { ...law(67), earliestAge: () => 64 * 12 } }), "men", 1980);
  near(later(profile({ early: 1 })), 6);
  near(later(profile({ between: 1 })), 0.75);
  near(later(profile({ after45Years: 1 })), 0);
});
