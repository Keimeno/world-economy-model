// Made-up data in which the truth is known. No real outcome is read here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { noise } from "../../packages/runner/index.ts";
import { leastSquares } from "./fit.ts";
import { choose, forecast, learn, score, type Case } from "./model.ts";

const SHOCKS = ["2001", "2008", "war", "tariffs"];
/** Exposures with a long tail, as real ones have. `effect` is the change of the miss for one more point of exposure. */
function world(seed: number, countries: number, prefix: string, truth: (c: Omit<Case, "miss">) => number, spread = 1): Case[] {
  return SHOCKS.flatMap((shock) => Array.from({ length: countries }, (_, i) => {
    const place = `${prefix}${i}`, draw = (what: string) => noise(seed, i, `${prefix} ${shock} ${what}`);
    const c = { shock, place, region: `r${i % 7}`, exposure: Array.from({ length: shock === "war" ? 2 : 1 }, (_, j) => Math.exp(draw(`x${j}`))),
      expected: 3 + draw("e") };
    return { ...c, miss: truth(c) + spread * draw("m") };
  }));
}
const none = () => -2;

test("least squares finds known effects, and its error is right for plain noise", () => {
  const n = 200, x = Array.from({ length: n }, (_, i) => [1, 50 + 10 * noise(1, i, "x"), noise(1, i, "z")]);
  const exact = leastSquares(x, x.map(([a, b, c]) => 2 * a! - 0.3 * b! + 5 * c!));
  [2, -0.3, 5].forEach((v, j) => assert.ok(Math.abs(exact.effects[j]! - v) < 1e-9));
  const estimates = Array.from({ length: 150 }, (_, s) => {
    const fit = leastSquares(x, x.map(([a, b], i) => 2 * a! - 0.3 * b! + noise(2 + s, i, "m")));
    return { slope: fit.effects[1]!, error: fit.errors(x.map((_, i) => `${i}`))[1]! };
  });
  const middle = estimates.reduce((s, e) => s + e.slope, 0) / 150, spread = Math.sqrt(estimates.reduce((s, e) => s + (e.slope - middle) ** 2, 0) / 149);
  assert.ok(Math.abs(middle + 0.3) < 0.003);
  assert.ok(Math.abs(estimates.reduce((s, e) => s + e.error, 0) / 150 / spread - 1) < 0.15);
});

test("errors by group see that cases of a group hang together", () => {
  const rows = Array.from({ length: 200 }, (_, i) => [1, noise(3, Math.floor(i / 10), "x")]);
  const fit = leastSquares(rows, rows.map((_, i) => noise(3, Math.floor(i / 10), "shared") + 0.2 * noise(3, i, "own")));
  assert.ok(fit.errors(rows.map((_, i) => `${Math.floor(i / 10)}`))[1]! > 2 * fit.errors(rows.map((_, i) => `${i}`))[1]!);
});

test("two equal columns are refused", () => assert.throws(() => leastSquares([[1, 2, 2], [1, 3, 3], [1, 5, 5], [1, 6, 6]], [1, 2, 3, 4])));

test("a planted effect is found by every version that can hold it", () => {
  const truth = (c: Omit<Case, "miss">) => -2 - 0.5 * c.exposure[0]! + (c.exposure[1] ?? 0) * 0.25;
  const cases = world(5, 600, "l", truth), { lines } = learn("1", cases);
  for (const line of lines) assert.ok(Math.abs(line.fit.effects[1]! + 0.5) < 0.1, line.shocks.join());
  assert.ok(Math.abs(lines.find((l) => l.shocks[0] === "war")!.fit.effects[2]! - 0.25) < 0.1);
  const own = learn("3", world(6, 600, "l", (c) => -2 - 0.4 * c.expected));
  for (const line of own.lines) assert.ok(Math.abs(line.fit.effects.at(-1)! + 0.4) < 0.15);
});

test("version 4 learns one effect in units of the average exposure and leaves the war alone", () => {
  const cases = world(7, 600, "l", (c) => -2 - 0.5 * Math.min(c.exposure[0]!, 3)), { lines, averages } = learn("4", cases);
  assert.deepEqual(lines.map((l) => l.shocks.length), [3, 1]);
  assert.ok(Math.abs(lines[0]!.fit.effects.at(-1)! + 0.5 * averages.get("2001")![0]!) < 0.12);
});

test("with an effect in the data the choice passes, and the ranges hold", () => {
  const truth = (c: Omit<Case, "miss">) => -2 - 1.2 * Math.min(c.exposure[0]!, 3.5), learning = world(8, 78, "l", truth), choosing = world(8, 39, "c", truth);
  const version = choose(learning, choosing), result = score(forecast(version, learning), forecast("rival", learning), world(8, 39, "x", truth));
  assert.equal(result.verdict, "passed");
  assert.ok(result.ratio < 0.8);
});

test("without an effect the program seldom claims one", () => {
  let passed = 0, large = 0, inside = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    const learning = world(100 + seed, 78, "l", none), choosing = world(100 + seed, 39, "c", none), version = choose(learning, choosing);
    const result = score(forecast(version, learning), forecast("rival", learning), world(100 + seed, 39, "x", none));
    if (result.verdict === "passed") passed += 1;
    inside += result.inside / 60;
    const [line] = learn("1", learning).lines;
    if (Math.abs(line!.fit.effects[1]!) > 2 * line!.fit.errors(line!.cases.map((c) => c.place))[1]!) large += 1;
  }
  assert.ok(passed <= 12, `${passed} of 60 passed`);
  assert.ok(large <= 9, `${large} of 60 effects lie beyond two standard errors`);
  assert.ok(Math.abs(inside - 0.8) < 0.03, `ranges held in ${inside}`);
});

test("the score counts each shock the same and never uses fewer than the clustered errors", () => {
  const few = world(9, 10, "a", none).filter((c) => c.shock === "2001" || Number(c.place.slice(1)) < 5), learning = world(9, 40, "l", none);
  const result = score(forecast("2", learning), forecast("rival", learning), few), parts = Object.values(result.shocks);
  assert.ok(Math.abs(result.distance - parts.reduce((s, p) => s + p.distance, 0) / 4) < 1e-12);
  assert.ok(result.error >= Math.max(result.errors.shocks, result.errors.regions) - 1e-12);
});
