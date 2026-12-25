import assert from "node:assert/strict";
import { test } from "node:test";
import { columnName, type Columns, draws, noise, scramble, type Themes, type UncertainPath } from "./draws.ts";
import { type Range, rangeOf, value } from "./ranges.ts";

const N = 100_000;
const near = (a: number, b: number, distance = 1e-9) => assert.ok(Math.abs(a - b) <= distance, `${a} is not within ${distance} of ${b}`);
const mean = (x: Float64Array) => x.reduce((sum, v) => sum + v, 0) / x.length;
const correlation = (x: Float64Array, y: Float64Array) => {
  const [mx, my] = [mean(x), mean(y)];
  const both = mean(x.map((v, i) => (v - mx) * (y[i]! - my)));
  return both / Math.sqrt(mean(x.map((v) => (v - mx) ** 2)) * mean(y.map((v) => (v - my) ** 2)));
};
const stream = (name: string, seed = 1, start = 0) => Float64Array.from({ length: N }, (_, draw) => noise(seed, start + draw, name));
const column = (columns: Columns, name: string) => columns[name] ?? assert.fail(`no column ${name}`);
const width = (x: Float64Array) => rangeOf(x).high - rangeOf(x).low;

/** Share of the normal distribution below z: the bell curve added up in thin slices (Simpson's rule). */
const below = (z: number) => {
  const slices = 1000;
  const curve = (i: number) => Math.exp(-(((i / slices) * z) ** 2) / 2) / Math.sqrt(2 * Math.PI);
  let sum = curve(0) + curve(slices);
  for (let i = 1; i < slices; i += 1) sum += (i % 2 === 1 ? 4 : 2) * curve(i);
  return 0.5 + (sum * z) / slices / 3;
};

test("the generator gives the values its authors publish (github.com/DEShawResearch/random123, tests/kat_vectors)", () => {
  assert.deepEqual(scramble([0, 0], [0, 0]), [0x6b200159, 0x99ba4efe]);
  assert.deepEqual(scramble([0xffffffff, 0xffffffff], [0xffffffff, 0xffffffff]), [0x1cb996fc, 0xbb002be7]);
  assert.deepEqual(scramble([0x13198a2e, 0x03707344], [0x243f6a88, 0x85a308d3]), [0xc4923a9c, 0x483df7a0]);
});

test("a random number depends on its key alone, not on the order of calls", () => {
  const forward = Array.from({ length: 100 }, (_, i) => noise(1, i, "pay"));
  const backward = Array.from({ length: 100 }, (_, i) => noise(1, 99 - i, "pay")).reverse();
  assert.deepEqual(backward, forward);
});

test("100,000 random numbers follow the normal distribution", () => {
  for (const [name, seed] of [["pay", 1], ["pay 2030", 1], ["births", 20261225]] as const) {
    const x = stream(name, seed);
    near(mean(x), 0, 4 / Math.sqrt(N));
    near(mean(x.map((v) => v * v)), 1, 4 * Math.sqrt(2 / N));
    for (let z = -3.5; z <= 3.5; z += 0.25) {
      const share = below(z);
      near(x.filter((v) => v < z).length / N, share, 4 * Math.sqrt((share * (1 - share)) / N));
    }
    assert.equal(new Set(x).size, N, "no number comes twice");
  }
});

test("names, years, seeds and neighbouring draws have nothing in common, neither the numbers nor their sizes", () => {
  const names = ["pay", "paz", "yap", "pay 2027", "pay 2028", "theme pay"].map((name) => stream(name));
  const streams = [...names, stream("pay", 2), stream("pay", 1, 1), stream("pay", 1, 2)]; // another seed, and shifted by one and two draws
  streams.forEach((x, i) => streams.slice(0, i).forEach((y) => {
    near(correlation(x, y), 0, 4 / Math.sqrt(N));
    near(correlation(x.map(Math.abs), y.map(Math.abs)), 0, 4 / Math.sqrt(N));
  }));
});

const inputs = {
  births: { low: 1.2, middle: 1.35, high: 1.6 },
  lives: { low: -1, middle: 0, high: 2 },
  jobs: { low: 0.6, middle: 0.8, high: 0.85, min: 0, max: 1 },
  health: { low: 10, middle: 20, high: 40 },
} satisfies Record<string, Range>;
const themes: Themes = { "strong economy": { births: 1, jobs: 1, health: -1 } };

test("drawn separately or together, every value keeps its own range", () => {
  for (const together of [false, true]) {
    const columns = draws(inputs, { seed: 3, n: N, together, themes });
    for (const [name, range] of Object.entries(inputs)) {
      const found = rangeOf(column(columns, name));
      const slack = 0.02 * (range.high - range.low); // 4 standard errors of a 10% point
      near(found.low, range.low, slack);
      near(found.middle, range.middle, slack);
      near(found.high, range.high, slack);
    }
  }
});

test("drawn separately the values are unrelated, together a theme pushes each in its direction", () => {
  const { births, health } = draws(inputs, { seed: 3, n: N, together: false, themes });
  near(correlation(births!, health!), 0, 4 / Math.sqrt(N));

  const few = { seed: 3, n: 50, themes }; // equal to the last digit, so a few draws are enough
  const together = draws(inputs, { ...few, together: true });
  const push = Float64Array.from({ length: 50 }, (_, draw) => noise(3, draw, "theme strong economy"));
  assert.deepEqual(together.births, push.map((z) => value(inputs.births, z)));
  assert.deepEqual(together.jobs, push.map((z) => value(inputs.jobs, z)));
  assert.deepEqual(together.health, push.map((z) => value(inputs.health, -z)));
  assert.deepEqual(together.lives, draws(inputs, { ...few, together: false }).lives, "a value without a theme stays as it was");
});

test("the sum of four equal ranges is twice as wide as one if drawn separately, and four times as wide if they move together", () => {
  const one: Range = { low: -1, middle: 0, high: 1 };
  const sumWidth = (together: boolean) => {
    const columns = Object.values(draws({ a: one, b: one, c: one, d: one }, { seed: 5, n: N, together, themes: { all: { a: 1, b: 1, c: 1, d: 1 } } }));
    return width(Float64Array.from({ length: N }, (_, i) => columns.reduce((sum, x) => sum + x[i]!, 0)));
  };
  near(sumWidth(false), 2 * 2, 0.06);
  near(sumWidth(true), 4 * 2, 0.12);
});

test("the order of the inputs, a further input and more draws change nothing that was there before", () => {
  const options = { seed: 3, n: 500, together: false, themes: {} };
  const columns = draws(inputs, options);
  const { births, ...rest } = inputs;
  const reordered = draws({ further: { low: 0, middle: 1, high: 2 }, ...rest, births }, { ...options, n: 800 });
  for (const name of Object.keys(inputs)) assert.deepEqual(column(reordered, name).slice(0, 500), column(columns, name));
});

const around0 = (half: number): Range => ({ low: -half, middle: 0, high: half });
const pay: UncertainPath = { from: 2027, trend: [3, 4, 5, 6, 7], levelError: around0(0.6), yearlyError: around0(0.5), memory: 1 };

test("a path is its trend, one error that stays and one more error every year, each with the name of its year", () => {
  const columns = draws({ pay }, { seed: 9, n: 50, together: false, themes: {} });
  assert.deepEqual(Object.keys(columns), ["pay 2027", "pay 2028", "pay 2029", "pay 2030", "pay 2031"]);
  const z = (name: string) => noise(9, 17, name) / 1.2815515655446004;
  near(column(columns, columnName("pay", 2027))[17]!, 3 + 0.6 * z("pay") + 0.5 * z("pay 2027"));
  near(column(columns, columnName("pay", 2029))[17]!, 5 + 0.6 * z("pay") + 0.5 * (z("pay 2027") + z("pay 2028") + z("pay 2029")));
});

test("a random walk gets wider with the years, an error without memory does not", () => {
  // Independent errors add up by their squares. With memory m, what is left of t yearly errors is the sum of m^0, m^2, ... m^(2t - 2).
  for (const memory of [1, 0.5, 0]) {
    const columns = draws({ pay: { ...pay, memory } }, { seed: 9, n: N, together: false, themes: {} });
    pay.trend.forEach((trend, i) => {
      const left = Array.from({ length: i + 1 }, (_, k) => memory ** (2 * k)).reduce((sum, x) => sum + x, 0);
      const half = Math.sqrt(0.6 ** 2 + 0.5 ** 2 * left);
      const { low, middle, high } = rangeOf(column(columns, columnName("pay", 2027 + i)));
      near(low, trend - half, 0.02 * half);
      near(middle, trend, 0.02 * half);
      near(high, trend + half, 0.02 * half);
    });
  }
});

test("paths of one theme share every error, and a limit cuts the path without bending its middle", () => {
  // All errors on jobs are a tenth of those on pay, so together the one follows from the other.
  const jobs: UncertainPath = { ...pay, trend: [0.9, 0.9, 0.9, 0.9, 0.9], levelError: around0(0.06), yearlyError: around0(0.05), min: 0, max: 1 };
  const columns = draws({ pay, jobs }, { seed: 9, n: 20_000, together: true, themes: { "weak economy": { pay: -1, jobs: -1 } } });
  for (const [i, trend] of pay.trend.entries()) {
    const share = column(columns, columnName("jobs", 2027 + i));
    const ofPay = column(columns, columnName("pay", 2027 + i));
    share.forEach((x, draw) => near(x, Math.min(1, 0.9 + (ofPay[draw]! - trend) / 10)));
    near(rangeOf(share).middle, 0.9, 0.004);
    assert.equal(Math.max(...share), 1);
  }
});

test("inputs that contradict themselves are refused", () => {
  const options = { seed: 1, n: 10, together: true, themes: {} };
  const one: Range = { low: 0, middle: 1, high: 2 };
  const withTheme = (moves: Themes) => () => draws({ births: one, pay: one }, { ...options, themes: moves });
  assert.throws(withTheme({ economy: { brths: 1 } }), /moves "brths", but nothing of that name is drawn/);
  assert.throws(withTheme({ economy: { births: 1 }, families: { births: 1 } }), /"births" is in more than one theme/);
  assert.throws(withTheme({ economy: { births: 2 as 1 } }), /direction 1 or -1/);
  assert.throws(() => draws({ births: { low: 2, middle: 1, high: 3 } }, options), /births: needs/);
  assert.throws(() => draws({ pay: { ...pay, yearlyError: { low: 1, middle: 0, high: 1 } } }, options), /pay, yearlyError: needs/);
  assert.throws(() => draws({ pay: { ...pay, trend: [3, NaN] } }, options), /pay: first year, memory and trend must be numbers/);
  assert.throws(() => draws({ pay: { ...pay, max: 6 } }, options), /pay: the trend leaves its own limits/);
  assert.throws(() => draws({ pay, "pay 2030": one }, options), /two inputs give the same column/);
  for (const wrong of [{ seed: 0.5 }, { seed: NaN }, { n: 0 }, { n: 2.5 }]) assert.throws(() => draws({ pay }, { ...options, ...wrong }), /needs a whole seed/);
});

test("the numbers behind saved results do not change unnoticed", () => {
  near(noise(1, 0, "pay"), 0.34211124122051445, 1e-12);
});
