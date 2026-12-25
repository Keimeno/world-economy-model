import assert from "node:assert/strict";
import { test } from "node:test";
import { noise } from "./draws.ts";
import { checkRange, type Range, rangeOf, value } from "./ranges.ts";

const Z90 = 1.2815515655446004;
const near = (a: number, b: number, distance = 1e-9) => assert.ok(Math.abs(a - b) <= distance, `${a} is not within ${distance} of ${b}`);

test("low, middle and high are the 10%, 50% and 90% points of the normal distribution behind a range", () => {
  // Adds up the bell curve from 0 to Z90 in thin slices (Simpson's rule): it has to hold 40% of all cases.
  const slices = 1000;
  const curve = (i: number) => Math.exp(-(((i / slices) * Z90) ** 2) / 2) / Math.sqrt(2 * Math.PI);
  let sum = curve(0) + curve(slices);
  for (let i = 1; i < slices; i += 1) sum += (i % 2 === 1 ? 4 : 2) * curve(i);
  near((sum * Z90) / slices / 3, 0.4, 1e-12);

  const range = { low: 2, middle: 3, high: 7 };
  near(value(range, -Z90), 2);
  assert.equal(value(range, 0), 3);
  near(value(range, Z90), 7);
});

test("beyond low and high the tails go on, each side with its own width", () => {
  const range = { low: 2, middle: 3, high: 7 };
  near(value(range, -2 * Z90), 1);
  near(value(range, 2 * Z90), 11);
});

test("only real limits cut the tails, and they leave the three points alone", () => {
  const share = { low: 0.5, middle: 0.9, high: 0.98, min: 0, max: 1 };
  assert.equal(value(share, 5), 1);
  assert.equal(value(share, -5), 0);
  near(value(share, Z90), 0.98);
  assert.ok(value({ low: 0.5, middle: 0.9, high: 0.98 }, 5) > 1);
});

test("a larger random number never gives a smaller value", () => {
  const ranges: Range[] = [
    { low: -4, middle: 1, high: 1.5 },
    { low: 1, middle: 1, high: 3 },
    { low: 0.1, middle: 0.2, high: 0.9, min: 0, max: 1 },
    { low: 5, middle: 5, high: 5 },
  ];
  for (const range of ranges) for (let z = -8; z < 8; z += 0.01) assert.ok(value(range, z + 0.01) >= value(range, z));
});

test("a range that contradicts itself is refused", () => {
  const refused: Range[] = [
    { low: 3, middle: 2, high: 4 },
    { low: 1, middle: 5, high: 4 },
    { low: 0.1, middle: 0.5, high: 0.9, max: 0.8 },
    { low: 0.1, middle: 0.5, high: 0.9, min: 0.2 },
    { low: 1, middle: NaN, high: 3 },
    { low: -Infinity, middle: 0, high: 1 },
  ];
  for (const range of refused) assert.throws(() => checkRange("births", range), /^Error: births: needs min <= low/);
  checkRange("births", { low: 0, middle: 0, high: 1, min: 0, max: 1 });
});

test("10%, 50% and 90% points, counted by hand", () => {
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => n - i); // from largest to smallest: the order must not matter
  assert.deepEqual(rangeOf(upTo(99)), { low: 10, middle: 50, high: 90 });
  assert.deepEqual(rangeOf(upTo(9)), { low: 1, middle: 5, high: 9 });
  const { low, middle, high } = rangeOf(upTo(14)); // places 1.5, 7.5 and 13.5
  near(low, 1.5);
  near(middle, 7.5);
  near(high, 13.5);
  assert.deepEqual(rangeOf([4]), { low: 4, middle: 4, high: 4 });
});

test("a new number falls inside in 8 of 10 cases, even if the range comes from only 9 old ones", () => {
  const tries = 40_000;
  let inside = 0;
  for (let i = 0; i < tries; i += 1) {
    const { low, high } = rangeOf(Array.from({ length: 9 }, (_, k) => noise(1, i, `old ${k}`)));
    const fresh = noise(1, i, "new");
    if (low <= fresh && fresh <= high) inside += 1;
  }
  near(inside / tries, 0.8, 4 * Math.sqrt((0.8 * 0.2) / tries));
});

test("no range without numbers", () => {
  for (const numbers of [[], [1, NaN, 2], [1, Infinity], [-Infinity, 1]]) assert.throws(() => rangeOf(numbers), /only finite ones/);
});
