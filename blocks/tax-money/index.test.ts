import assert from "node:assert/strict";
import { test } from "node:test";
import { carried, deductionChange, inOrder, moneyOf, pointsOf, SPREADS } from "./index.ts";

const sumOf = (points: readonly { income: number; count: number }[]) => moneyOf(points, (income) => income), countOf = (points: readonly { count: number }[]) =>
  points.reduce((sum, { count }) => sum + count, 0);

test("every spread keeps the number of taxpayers and the sum of their incomes", () => {
  const classes = [{ from: 100, to: 200, count: 50, sum: 50 * 130 }, { from: 100, to: 200, count: 50, sum: 50 * 195 }, { from: 1000, to: Infinity, count: 7, sum: 7 * 3100 },
    { from: -Infinity, to: 0, count: 3, sum: -90 }];
  for (const group of classes) for (const spread of SPREADS) {
    const points = pointsOf(group, spread, 10);
    assert.ok(Math.abs(countOf(points) - group.count) < 1e-9 && Math.abs(sumOf(points) - group.sum) < 1e-6 * Math.abs(group.sum), `${spread} of ${group.from}`);
    assert.ok(points.every(({ income }) => income >= group.from && income <= group.to));
  }
});

test("a class whose mean lies outside is refused, an empty one gives nothing", () => {
  assert.throws(() => pointsOf({ from: 100, to: 200, count: 2, sum: 100 }, "two flat parts", 5), /does not fit/);
  assert.deepEqual(pointsOf({ from: 100, to: 200, count: 0, sum: 0 }, "two flat parts", 5), []);
});

test("by hand: 10 people between 0 and 100 with 60 on average, a tax of half of everything above 50", () => {
  // Two flat parts: 4 people evenly between 0 and 60, 6 evenly between 60 and 100. Of the 4, one sixth lies above 50, by 5 on average.
  const byHand = 0.5 * (4 * (1 / 6) * 5 + 6 * 30);
  const points = pointsOf({ from: 0, to: 100, count: 10, sum: 600 }, "two flat parts", 6000);
  assert.ok(Math.abs(moneyOf(points, (income) => 0.5 * Math.max(0, income - 50)) - byHand) < 1e-3);
});

test("carried on, incomes and people grow apart", () => {
  assert.deepEqual(carried([{ income: 10, count: 2 }], { income: 1.5, people: 2 }), [{ income: 15, count: 4 }]);
});

test("a higher flat deduction gives everything to those who have it and only the rest to those who claim more", () => {
  const deduction = { flat: 100, flatShare: 0.5, higherShare: 0.5, excess: 200 };
  assert.deepEqual(deductionChange(deduction, 100), { flat: 0, higher: 0 });
  assert.deepEqual(deductionChange(deduction, 80), { flat: -20, higher: 0 });
  const { flat, higher } = deductionChange(deduction, 150);
  assert.ok(flat === 50 && higher > 0 && higher < 50 / 4, String(higher));
  assert.ok(Math.abs(deductionChange(deduction, 100 + 1e6).higher - (1e6 - 200)) < 1e-6); // in the end everybody has the flat amount
});

test("parts one after the other add up to the whole", () => {
  const parts = inOrder(1, [{ name: "a", law: 3 }, { name: "b", law: 10 }], (law) => law * law, (after, before) => after - before);
  assert.deepEqual(parts, [{ name: "a", money: 8 }, { name: "b", money: 91 }]);
});
