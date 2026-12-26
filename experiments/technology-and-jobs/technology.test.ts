// The program on made-up data in which the true effect is known. No table of the experiment is read, except in the last test, which looks at the open ones.
import assert from "node:assert/strict";
import { test } from "node:test";
import { noise } from "../../packages/runner/index.ts";
import { load } from "./data.ts";
import { type Case, choose, differs, forecast, learn, leastSquares, limit95, score, useHelps, verdict, type Version } from "./technology.ts";

const near = (value: number, wanted: number, gap: number, what = "") => assert.ok(Math.abs(value - wanted) <= gap, `${what} ${value} instead of ${wanted}`);

/** A made-up world: growth = trend, industry, country and use, plus noise. Use is uneven, as in the real tables, and higher where the trend is higher. */
type Plan = { readonly learn: number; readonly test: number; readonly industries: number; readonly periods: number; readonly effect: (x: Case) => number };
function world(run: number, plan: Plan): { readonly learned: Case[]; readonly tested: Case[] } {
  const z = (name: string) => noise(77, run, name), cases: Case[][] = [[], []];
  for (let c = 0; c < plan.learn + plan.test; c++) for (let p = 0; p < plan.periods; p++) {
    const country = `c${c}`, wide = 0.006 * z(`country ${c} ${p}`);
    for (let i = 0; i < plan.industries; i++) {
      const own = `${c} ${p} ${i}`, trend = 0.02 * z(`trend ${own}`);
      const use = [Math.exp(z(`use ${own}`) + 15 * trend)], rest = wide + 0.002 * z(`rest ${own}`);
      const bare: Case = { country, industry: `i${i}`, period: `p${p}`, growth: 0, trend, rest, use, crossesBorders: i % 2 === 0, richer: c % 2 === 0 };
      const growth = 0.4 * trend + 0.02 * z(`industry ${i} ${p}`) + 0.7 * rest + plan.effect(bare) + 0.02 * z(`noise ${own}`);
      cases[c < plan.learn ? 0 : 1]!.push({ ...bare, growth });
    }
  }
  return { learned: cases[0]!, tested: cases[1]! };
}
const LIKE_COMPUTERS = { learn: 9, test: 4, industries: 30, periods: 1 }, LIKE_ROBOTS = { learn: 45, test: 20, industries: 1, periods: 3 };
const LIKE_AI = { learn: 15, test: 7, industries: 11, periods: 1 };
const SHAPES = { LIKE_COMPUTERS, LIKE_ROBOTS, LIKE_AI };
const RUNS = 120;

test("least squares finds the numbers behind exact data, whatever the units", () => {
  const rows = [[1, 2e6, 0.001], [1, 3e6, 0.004], [1, 5e6, 0.002], [1, 7e6, 0.009], [1, 8e6, 0.003]];
  const found = leastSquares(rows, rows.map(([a, b, c]) => 3 * a! - 2e-6 * b! + 50 * c!));
  [3, -2e-6, 50].forEach((wanted, k) => near(found[k]!, wanted, Math.abs(wanted) * 1e-8));
  assert.throws(() => leastSquares(rows.map(([a, b]) => [a!, b!, 2 * b!]), [1, 2, 3, 4, 5]), /cannot be told apart/);
});

test("limits of Student's t agree with the two cases that have a closed form", () => {
  near(limit95(1), Math.tan(Math.PI * 0.475), 1e-3);
  near(limit95(2), 0.95 / Math.sqrt(2 * 0.975 * 0.025), 1e-4);
});

for (const [name, shape] of Object.entries(SHAPES)) {
  test(`${name}: a true effect is found, on average at its true size`, () => {
    let found = 0, sum = 0, inside = 0, chosen = 0;
    for (let run = 0; run < RUNS; run++) {
      const { learned, tested } = world(run, { ...shape, effect: (x) => -0.006 * x.use[0]! }), one = learn(learned, 1, ["use"]), effect = one.effects.at(-1)!;
      if (differs(effect) && effect.value < 0) found += 1;
      if (Math.abs(effect.value + 0.006) <= effect.limit * effect.error) inside += 1;
      sum += effect.value / RUNS;
      const none = learn(learned, 4, ["use"]);
      if (choose([score(one, none, tested, "country"), score(none, none, tested, "country")]) === 1) chosen += 1;
    }
    near(sum, -0.006, 0.0004, "average effect");
    assert.ok(found >= 0.8 * RUNS, `found in ${found} of ${RUNS}`);
    assert.ok(inside >= 0.88 * RUNS, `the true effect lies within the limits in ${inside} of ${RUNS}`);
    assert.ok(chosen >= 0.8 * RUNS, `chosen in ${chosen} of ${RUNS}`);
  });

  test(`${name}: without an effect none is found`, () => {
    let found = 0, helps = 0, sum = 0, held = 0;
    for (let run = 0; run < RUNS; run++) {
      const { learned, tested } = world(run, { ...shape, effect: () => 0 }), one = learn(learned, 1, ["use"]), none = learn(learned, 4, ["use"]);
      const result = score(one, none, tested, "country");
      if (differs(one.effects.at(-1)!)) found += 1;
      if (useHelps(result)) helps += 1;
      sum += one.effects.at(-1)!.value / RUNS;
      held += result.held / RUNS;
    }
    near(sum, 0, 0.0004, "average effect");
    assert.ok(found <= 0.12 * RUNS, `found in ${found} of ${RUNS}, about 5% are expected`);
    assert.ok(helps <= 0.2 * RUNS, `"use helps" in ${helps} of ${RUNS}: one standard error alone lets about one in six through`);
    near(held, 0.8, 0.05, "share of ranges that hold");
  });
}

test("effects that differ by industry or by country are told apart", () => {
  for (const [version, group] of [[2, "crossesBorders"], [3, "richer"]] as const) {
    const { learned } = world(1, { ...LIKE_COMPUTERS, learn: 30, effect: (x) => (x[group] ? -0.008 : 0.004) * x.use[0]! });
    const [first, second] = learn(learned, version, ["use"]).effects.slice(-2);
    near(first!.value, -0.008, 0.002, `version ${version}`);
    near(second!.value, 0.004, 0.002, `version ${version}`);
  }
});

test("a learning country is not in its own average, and tested countries change nothing that was learned", () => {
  const { learned, tested } = world(3, { ...LIKE_AI, effect: () => 0 }), one = learn(learned, 4, ["use"]), entry = learned[0]!;
  const others = learned.filter((x) => x.industry === entry.industry && x.country !== entry.country), [a, b, c, d] = one.fit.coefficients;
  const average = others.reduce((sum, x) => sum + x.growth, 0) / others.length;
  near(forecast(one.fit, entry), a! + b! * entry.trend + c! * average + d! * entry.rest!, 1e-12);
  const before = one.fit.coefficients.join();
  score(one, one, tested, "country");
  assert.equal(learn(learned, 4, ["use"]).fit.coefficients.join(), before);
});

test("the verdict follows the letter of the rules", () => {
  const { learned, tested } = world(5, { ...LIKE_COMPUTERS, effect: (x) => -0.006 * x.use[0]! }), one = learn(learned, 1, ["use"]);
  const result = score(one, learn(learned, 4, ["use"]), tested, "country");
  assert.deepEqual(verdict({ ...result, held: 0.8 }), { passed: true, reasons: [] });
  assert.match(verdict({ ...result, held: 0.95 }).reasons.join(), /95% of the ranges/);
  assert.match(verdict({ ...result, held: 0.8, sameTrend: { ...result.sameTrend, closer: "within chance" } }).reasons.join(), /within chance/);
  assert.equal(choose([1, 2, 4].map((version) => ({ ...result, version: version as Version, miss: version === 2 ? 0.01 : 0.02 }))), 2);
});

test("the open tables have the number of cases that the rules name, and no locked country", () => {
  const count = (cases: readonly Case[]) => cases.length, [computers, robots, ai] = (["computers", "robots", "ai"] as const).map((wave) => load(wave, false));
  assert.deepEqual(Object.values(computers!.scored.jobs!).map(count), [270, 150, 0]);
  assert.deepEqual(Object.values(robots!.scored["factory workers"]!).map(count), [113, 47, 0]);
  assert.deepEqual(Object.values(robots!.scored["all jobs"]!).map(count), [113, 47, 0]);
  assert.deepEqual(Object.values(ai!.scored.jobs!).map(count), [146, 81, 0]);
});
