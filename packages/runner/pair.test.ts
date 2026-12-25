import assert from "node:assert/strict";
import { test } from "node:test";
import { draws, noise } from "./draws.ts";
import { type Model, pair, ranks, run } from "./pair.ts";
import { type Range, rangeOf } from "./ranges.ts";

const near = (a: number, b: number, distance = 1e-9) => assert.ok(Math.abs(a - b) <= distance, `${a} is not within ${distance} of ${b}`);
const width = ({ low, high }: Range) => high - low;

/** What is left of pay after tax and rent. */
const household: Model<number> = (tax, draw) => ({ left: draw("pay") * (1 - tax) - draw("rent"), tax: draw("pay") * tax });

test("the change is worked out draw by draw, by hand", () => {
  const drawn = { pay: Float64Array.of(100, 200, 300), rent: Float64Array.of(10, 10, 40) };
  const { left, tax } = pair(household, 0.25, 0.5, drawn);
  assert.deepEqual([...left!.before], [65, 140, 185]);
  assert.deepEqual([...left!.after], [40, 90, 110]);
  assert.deepEqual([...left!.change], [-25, -50, -75]);
  assert.deepEqual([...tax!.change], [25, 50, 75]);
  assert.deepEqual(run(household, 0.25, drawn), { left: left!.before, tax: tax!.before });
});

test("uncertain pay cancels out if both runs see the same pay, and hides the change if they do not", () => {
  const inputs = { pay: { low: 45_000, middle: 50_000, high: 55_000 }, rent: { low: 9_000, middle: 10_000, high: 12_000 } };
  const drawn = (seed: number) => draws(inputs, { seed, n: 4000, together: false, themes: {} });
  const same = rangeOf(pair(household, 0.3, 0.28, drawn(1)).left!.change);
  const pay = rangeOf(drawn(1).pay!);
  near(same.low, 0.02 * pay.low);
  near(same.high, 0.02 * pay.high);

  const before = run(household, 0.3, drawn(1)).left!;
  const after = run(household, 0.28, drawn(2)).left!;
  assert.ok(width(rangeOf(after.map((x, i) => x - before[i]!))) > 40 * width(same));
});

test("a model reads the years of a path", () => {
  const none = { low: 0, middle: 0, high: 0 };
  const path = { from: 2027, trend: [3, 4], levelError: none, yearlyError: none, memory: 1 };
  const drawn = draws({ pay: path }, { seed: 1, n: 2, together: false, themes: {} });
  assert.deepEqual(run((_: null, draw) => ({ growth: draw("pay", 2028) - draw("pay", 2027) }), null, drawn), { growth: Float64Array.of(1, 1) });
});

test("without anything uncertain the model runs once", () => {
  const { double } = pair((x: number) => ({ double: 2 * x }), 1, 3, {});
  assert.deepEqual(double, { before: Float64Array.of(2), after: Float64Array.of(6), change: Float64Array.of(4) });
});

test("the run stops when a value, an outcome or a draw is missing", () => {
  const drawn = { pay: Float64Array.of(1, 0) };
  const stops = (model: Model<number>, message: RegExp, columns: Record<string, Float64Array> = drawn) =>
    assert.throws(() => pair(model, 1, 2, columns), message);
  stops((_, draw) => ({ x: draw("py") }), /nothing is drawn for "py"/);
  stops((_, draw) => ({ x: draw("pay", 2030) }), /nothing is drawn for "pay 2030"/);
  stops((_, draw) => ({ x: 1 / draw("pay") }), /draw 1 gives no number for "x", but Infinity/);
  stops((_, draw): Record<string, number> => (draw("pay") === 0 ? { x: 1, y: 1 } : { x: 1 }), /draw 0 gives no number for "y", but undefined/);
  stops((setting): Record<string, number> => (setting === 2 ? { x: 1, y: 1 } : { x: 1 }), /only one of the two runs gives "y"/);
  stops(household, /the same number of draws, at least one, not 2 and 1/, { ...drawn, rent: Float64Array.of(1) });
  stops(household, /at least one, not 0/, { pay: new Float64Array(0) });
});

test("rank correlation by hand: places 1 to 5 against 1, 2, 3.5, 5, 3.5", () => {
  // The products of the distances from the average place 3 add up to 8, their squares to 10 and 9.5.
  const [found] = ranks({ pay: Float64Array.of(1, 2, 3, 4, 5) }, [5, 6, 7, 8, 7]);
  near(found!.link, 8 / Math.sqrt(10 * 9.5));
});

test("rank correlation by brute force, with many equal numbers", () => {
  const numbers = (name: string) => Float64Array.from({ length: 300 }, (_, i) => Math.round(2 * noise(1, i, name)));
  const x = numbers("x");
  const y = numbers("y").map((v, i) => v + x[i]!);
  const place = (all: Float64Array, v: number) => all.filter((w) => w < v).length + all.filter((w) => w === v).length / 2;
  const [px, py] = [x.map((v) => place(x, v) - 150), y.map((v) => place(y, v) - 150)];
  const sum = (a: Float64Array, b: Float64Array) => a.reduce((s, v, i) => s + v * b[i]!, 0);
  near(ranks({ x }, y)[0]!.link, sum(px, py) / Math.sqrt(sum(px, px) * sum(py, py)));
});

test("ranks name the input that decides, with its direction, however bent the outcome is", () => {
  const one: Range = { low: -1, middle: 0, high: 1 };
  const n = 50_000;
  const drawn = draws({ small: one, unused: one, large: one, against: one }, { seed: 1, n, together: false, themes: {} });
  const { x } = run((_: null, draw) => ({ x: Math.exp(3 * draw("large") - 2 * draw("against") + draw("small")) }), null, drawn);
  const found = ranks({ ...drawn, fixed: new Float64Array(n) }, x!);
  assert.deepEqual(found.map(({ name }) => name).slice(0, 3), ["large", "against", "small"]);
  const link = Object.fromEntries(found.map(({ name, link }) => [name, link]));
  // For normal numbers with correlation r the rank correlation is 6 / pi * asin(r / 2), and here r is the weight divided by the root of 9 + 4 + 1.
  for (const [name, weight] of [["large", 3], ["against", -2], ["small", 1], ["unused", 0]] as const) {
    near(link[name]!, (6 / Math.PI) * Math.asin(weight / Math.sqrt(14) / 2), 4 / Math.sqrt(n));
  }
  assert.equal(link.fixed, 0);
  assert.throws(() => ranks(drawn, [1, 2]), /cannot compare 50000 draws with 2/);
  assert.throws(() => ranks({ pay: Float64Array.of(1, 2) }, [NaN, 1]), /not a number/);
});
