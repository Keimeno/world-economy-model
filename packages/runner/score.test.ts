import assert from "node:assert/strict";
import { test } from "node:test";
import { noise } from "./draws.ts";
import { average, crps, hit, intervalScore, pinball, skill } from "./score.ts";

const Z90 = 1.2815515655446004;
const near = (a: number, b: number, distance = 1e-9) => assert.ok(Math.abs(a - b) <= distance, `${a} is not within ${distance} of ${b}`);
const mean = (x: readonly number[]) => x.reduce((sum, v) => sum + v, 0) / x.length;
const normal = (n: number, name: string) => Array.from({ length: n }, (_, i) => noise(1, i, name));
const range = { low: 2, middle: 3, high: 5 };

test("interval score by hand: the width, plus ten times the distance outside", () => {
  assert.equal(intervalScore(range, 4), 3);
  assert.equal(intervalScore(range, 5), 3);
  assert.equal(intervalScore(range, 5.5), 3 + 5);
  assert.equal(intervalScore(range, 1), 3 + 10);
});

test("pinball loss by hand, and its tie to the interval score", () => {
  near(pinball(range, 4), (0.1 * 2 + 0.5 * 1 + 0.1 * 1) / 3);
  near(pinball(range, 7), (0.1 * 5 + 0.5 * 4 + 0.9 * 2) / 3);
  near(pinball(range, 1), (0.9 * 1 + 0.5 * 2 + 0.1 * 4) / 3);
  // The losses of low and high together are a tenth of the interval score, whatever comes.
  for (const outcome of normal(200, "outcome").map((z) => 3 + 3 * z)) {
    near(3 * pinball(range, outcome), intervalScore(range, outcome) / 10 + Math.abs(outcome - 3) / 2);
  }
});

test("nobody scores better than with the true 10%, 50% and 90% points", () => {
  const outcomes = normal(100_000, "outcome");
  const truth = { low: -Z90, middle: 0, high: Z90 };
  const best = (point: "low" | "middle" | "high", score: typeof pinball) => {
    const tries = Array.from({ length: 41 }, (_, i) => truth[point] + (i - 20) * 0.03);
    const scores = tries.map((x) => mean(outcomes.map((outcome) => score({ ...truth, [point]: x }, outcome))));
    return tries[scores.indexOf(Math.min(...scores))]!;
  };
  for (const score of [intervalScore, pinball]) for (const point of ["low", "high"] as const) near(best(point, score), truth[point], 0.031);
  near(best("middle", pinball), 0, 0.031);
  // Worked out with the bell curve: the best possible average is 20 times its height at the 90% point.
  near(mean(outcomes.map((outcome) => intervalScore(truth, outcome))), 20 * Math.exp((-Z90 * Z90) / 2) / Math.sqrt(2 * Math.PI), 0.034);
});

test("CRPS by hand", () => {
  // Distances from 3: 2, 1 and 1, on average 4/3. Distances of all nine pairs: twice 1, 3 and 2, on average 4/3.
  near(crps([4, 1, 2], 3), 4 / 3 - 4 / 3 / 2);
  assert.equal(crps([3], 5), 2);
});

test("CRPS by brute force: all pairs, and the area between the share of draws below x and the step at the outcome", () => {
  for (const [n, outcome] of [[2, 0.4], [7, -3], [40, 0.1], [41, 5]] as const) {
    const draws = normal(n, `draws ${n}`);
    const pairs = mean(draws.map((x) => Math.abs(x - outcome))) - mean(draws.flatMap((x) => draws.map((y) => Math.abs(x - y)))) / 2;
    near(crps(draws, outcome), pairs);

    const edges = [...draws, outcome].sort((a, b) => a - b);
    const areas = edges.slice(1).map((edge, i) => {
      const share = draws.filter((x) => x < edge).length / n;
      return (edge - edges[i]!) * (share - (edge > outcome ? 1 : 0)) ** 2;
    });
    near(crps(draws, outcome), areas.reduce((sum, x) => sum + x, 0));
  }
});

test("CRPS of many normal draws is the known value, and draws that spread as much as the outcomes score best", () => {
  // At the middle: average distance from 0 minus half the average distance of two draws, sqrt(2 / pi) - 1 / sqrt(pi).
  near(crps(normal(100_000, "draws"), 0), (Math.SQRT2 - 1) / Math.sqrt(Math.PI), 0.01);

  const outcomes = normal(2000, "outcome");
  const draws = normal(500, "draws");
  const spreads = [0.6, 0.8, 1, 1.25, 1.6];
  const scores = spreads.map((spread) => mean(outcomes.map((outcome) => crps(draws.map((x) => spread * x), outcome))));
  assert.equal(spreads[scores.indexOf(Math.min(...scores))], 1);
});

test("few draws of the truth score worse than many, by one part in their number", () => {
  const [n, tries] = [9, 20_000];
  const scores = Array.from({ length: tries }, (_, t) => crps(Array.from({ length: n }, (_, i) => noise(t, i, "draw")), noise(t, 0, "outcome")));
  // The truth itself scores half the average distance of two draws, 1 / sqrt(pi). The scores spread by about 0.4.
  near(mean(scores), (1 + 1 / n) / Math.sqrt(Math.PI), (4 * 0.45) / Math.sqrt(tries));
});

test("cases that share a shock count as one", () => {
  assert.equal(average([1, 3, 8], [2020, 2020, 2021]), 5);
  assert.equal(average([1, 3, 8], ["a", "b", "c"]), 4);
  assert.equal(average([1, 3, 8], [2020, "2020", 2021]), 5, "a year from a file is the same year");
  const held = [[2, 4], [1.9, 5.1], [3, 5]].flat().map((outcome) => hit(range, outcome));
  assert.deepEqual(held, [1, 1, 0, 0, 1, 1]);
  near(average(held, [2020, 2020, 2020, 2021, 2022, 2022]), (2 / 3 + 0 + 1) / 3);
});

test("skill and its standard error by hand", () => {
  // By shock the scores are 1, 1, 4 against 2, 2, 4. Leaving out one shock at a time gives 1/6, 1/6 and 1/2, on average 5/18.
  const { better, standardError, shocks } = skill([0, 2, 1, 4], [1, 3, 2, 4], ["a", "a", "b", "c"]);
  near(better, 1 - 6 / 8);
  near(standardError, Math.sqrt((2 / 3) * (2 * (1 / 6 - 5 / 18) ** 2 + (1 / 2 - 5 / 18) ** 2)));
  assert.equal(shocks, 3);
  assert.deepEqual(skill([1, 2, 3], [1, 2, 3], [1, 2, 3]), { better: 0, standardError: 0, shocks: 3 });
});

test("the standard error is the real spread of the skill, and cases of one shock do not make it smaller", () => {
  // The same comparison 1,500 times: 12 shocks with 10 cases each, and most of every miss comes from the shock.
  const [shocks, cases, repeats] = [12, 10, 1500];
  const labels = Array.from({ length: shocks * cases }, (_, i) => i % shocks);
  const tries = Array.from({ length: repeats }, (_, t) => {
    const misses = (who: string, size: number) =>
      labels.map((shock, i) => size * Math.abs(noise(t, shock, "shock") + 0.5 * noise(t, shock, `${who}, shock`) + 0.3 * noise(t, i, `${who}, case`)));
    const [own, reference] = [misses("own", 0.9), misses("reference", 1)];
    return { byShock: skill(own, reference, labels), byCase: skill(own, reference, labels.map((_, i) => i)) };
  });
  const found = tries.map(({ byShock }) => byShock.better);
  const spread = Math.sqrt(mean(found.map((x) => (x - mean(found)) ** 2)));
  const reported = (errors: number[]) => Math.sqrt(mean(errors.map((x) => x ** 2))) / spread;
  near(reported(tries.map(({ byShock }) => byShock.standardError)), 1, 0.1);
  assert.ok(reported(tries.map(({ byCase }) => byCase.standardError)) < 0.5);
});

test("no standard error if everything hangs on one shock, no skill against a reference that never missed", () => {
  assert.deepEqual(skill([1, 2], [2, 4], [2020, 2020]), { better: 0.5, standardError: Infinity, shocks: 1 });
  assert.equal(skill([1, 1, 1], [0, 0, 6], [1, 2, 3]).standardError, Infinity);
  assert.throws(() => skill([1, 1], [0, 0], [1, 2]), /never missed/);
});

test("scores without a shock, a case or a number are refused", () => {
  assert.throws(() => average([1, 2], [2020]), /2 scores and 1 shocks/);
  assert.throws(() => average([], []), /no cases, no average/);
  assert.throws(() => crps([], 1), /no draws, no score/);
  for (const score of [intervalScore, pinball, hit]) {
    assert.throws(() => average([score(range, 4), score(range, NaN)], [1, 2]), /every score has to be a number/);
  }
});
