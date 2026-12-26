import assert from "node:assert/strict";
import { test } from "node:test";
import { payingIn, type Joining } from "./joining.ts";

/** One in ten does this work from 30 on, two in ten from 40 on, one in ten again from 60 to 69. */
const row = Float64Array.from({ length: 101 }, (_, age) => (age < 30 || age >= 70 ? 0 : age >= 40 && age < 60 ? 0.2 : 0.1));
const group = (more: Partial<Joining> = {}): Joining =>
  ({ inWork: { men: row, women: row }, startedFrom: 2030, paysFrom: 2030, replaced: 0, joins: 1, ...more });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} is not ${b}`);

test("only whoever starts after the rule pays in", () => {
  const share = payingIn(group());
  near(share("men", 35, 2029), 0);
  near(share("men", 35, 2030), 0); // born in 1995: at work since 2025
  near(share("men", 30, 2030), 0.1); // starts this year
  near(share("men", 40, 2030), 0.1); // half of those of 40 have just started
  near(share("men", 45, 2045), 0.2); // born in 2000: nobody was at work before 2030
  near(share("men", 65, 2050), 0); // born in 1985: all of them started before
  near(share("men", 65, 2056), 0.1 - 0.05); // born in 1991: half of them started before, and half of all leave at 60
  near(share("women", 45, 2045), 0.2);
});

test("people who are replaced every year bring new ones in faster, but never more than do this work", () => {
  const share = payingIn(group({ replaced: 0.1 }));
  near(share("men", 35, 2030), 0.1 * 0.1);
  near(share("men", 36, 2031), 0.1 * (1 - 0.9 ** 2));
  for (let age = 15; age <= 100; age += 1) assert.ok(share("men", age, 2060) <= row[age]!);
});

test("who started before the duty to pay counts from its first day, not everybody joins, and a rule may end", () => {
  const share = payingIn(group({ startedFrom: 2027, paysFrom: 2030, paysTo: 2040, joins: 0.5 }));
  near(share("men", 32, 2029), 0);
  near(share("men", 32, 2030), 0.05);
  near(share("men", 33, 2030), 0.05); // born in 1997, started at 30 in 2027
  near(share("men", 34, 2030), 0);
  near(share("men", 32, 2041), 0);
});
