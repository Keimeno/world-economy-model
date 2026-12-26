import assert from "node:assert/strict";
import { test } from "node:test";
import { madeUpCases, madeUpCountries, madeUpGrowth, type World } from "./made-up.ts";
import { byYears, type Case, casesIn, choose, type Country, errors, forecast, type Frozen, judge, learn, leastSquares, pointAt, rowsOf } from "./model.ts";

const CALM = { shared: { rich: 1, latin: 1 }, own: { rich: 1, latin: 1 } }, SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const near = (value: number, wanted: number, by: number) => assert.ok(Math.abs(value - wanted) <= by, `${value} is not within ${by} of ${wanted}`);
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const rowsFor = (seed: number, effect: World["effect"]) => {
  const cases = madeUpCases(seed), growth = madeUpGrowth(madeUpCountries, cases, { seed, effect, ...CALM });
  return (part: "learn" | "choose" | "locked") => byYears((years) => rowsOf(part, years, madeUpCountries, cases, growth));
};
const run = (seed: number, effect: World["effect"]) => {
  const rows = rowsFor(seed, effect), frozen = choose(rows("learn"), rows("choose")), locked = rows("locked");
  return { frozen, learned: rows("learn"), verdict: judge(frozen, byYears((years) => casesIn(locked[years]))) };
};
const seen = (runs: { frozen: Frozen }[], name: "common" | "taxes" | "spending" | "weak" | "normal", years: 1 | 2) =>
  mean(runs.map(({ frozen }) => frozen.learned[years].effects[name]));

test("least squares finds the numbers behind an exact line, and refuses inputs that say the same", () => {
  const inputs = [[1, 0, 2], [1, 1, 5], [1, 2, 1], [1, 3, 7], [1, 5, 3]];
  leastSquares(inputs, inputs.map(([one, a, b]) => 2 * one! - 3 * a! + 0.5 * b!)).forEach((value, i) => near(value, [2, -3, 0.5][i]!, 1e-9));
  assert.throws(() => leastSquares([[1, 2], [1, 2], [1, 2]], [1, 2, 3]));
});

test('a known effect is found in the learning countries, and the forecasts come closer than "no effect"', () => {
  const runs = SEEDS.map((seed) => run(seed, () => -1));
  near(seen(runs, "common", 1), -1, 0.1);
  near(seen(runs, "common", 2), -1, 0.15);
  const first = runs[0]!, error = errors(first.learned[1], (rows) => [learn(rows).effects.common])[0]!;
  near(first.frozen.learned[1].effects.common, -1, 3 * error);
  // Against "no effect" alone: where only one effect exists, no version can be closer than version 1.
  const closer = runs.filter(({ verdict }) => verdict.rivals.find(({ rival }) => rival === 0)?.verdict === "closer").length;
  assert.ok(closer >= 36, `closer than "no effect" in ${closer} of 40 worlds`);
});

test("without an effect it finds none, and rarely passes", () => {
  const runs = SEEDS.map((seed) => run(seed, () => 0));
  near(seen(runs, "common", 1), 0, 0.05);
  near(seen(runs, "common", 2), 0, 0.1);
  const passed = runs.filter(({ verdict }) => verdict.passed).length;
  assert.ok(passed <= 6, `passed in ${passed} of 40 worlds without an effect`);
});

test("effects that differ are told apart: taxes and spending, weak years and others", () => {
  const byKind = SEEDS.map((seed) => run(seed, ({ taxes, spending }) => (taxes >= spending ? -2 : 0)));
  near(seen(byKind, "taxes", 1), -2, 0.15);
  near(seen(byKind, "spending", 1), 0, 0.15);
  assert.ok(byKind.filter(({ frozen }) => frozen.version === 2).length >= 36);
  const byState = SEEDS.map((seed) => run(seed, (_, afterWeakYear) => (afterWeakYear ? -3 : 0)));
  assert.ok(seen(byState, "weak", 1) < seen(byState, "normal", 1) - 1);
});

test("standard errors are about as wide as the results scatter from world to world", () => {
  const runs = SEEDS.map((seed) => run(seed, () => -1)), effects = runs.map(({ frozen }) => frozen.learned[1].effects.common);
  const scatter = Math.sqrt(mean(effects.map((value) => (value - mean(effects)) ** 2)));
  near(mean(runs.map(({ learned }) => errors(learned[1], (rows) => [learn(rows).effects.common])[0]!)) / scatter, 1, 0.35);
});

test("rows follow the rules: limits of the list, two years, others without locked countries", () => {
  const countries: Country[] = [["A", "learn"], ["B", "choose"], ["C", "learn"], ["D", "locked"]].map(([code, part]) =>
    ({ code: code!, group: "latin", part: part as Country["part"] }));
  const flat = (level: number) => new Map(Array.from({ length: 56 }, (_, i) => [1968 + i, level] as const));
  const growth = new Map([["A", flat(2)], ["B", flat(4).set(2000, 7)], ["C", flat(1)], ["D", flat(3).set(2000, -50)]]);
  const one = (country: string, year: number, taxes: number, spending: number): Case => ({ country, year, taxes, spending, total: taxes + spending });
  const cases = [one("A", 2000, 1, 0.5), one("A", 2001, 0, 2), one("A", 2016, 1, 1)];
  const first = rowsOf("learn", 1, countries, cases, growth).filter(({ country }) => country === "A");
  const both = rowsOf("learn", 2, countries, cases, growth).filter(({ country }) => country === "A");
  assert.deepEqual([first.length, casesIn(first).length], [28, 3]);
  assert.deepEqual([both[0]!.year, both.at(-1)!.year, casesIn(both).length], [1989, 2014, 2], "2016 has no second year, 2015 only a measure in the next");
  assert.deepEqual(casesIn(both).map(({ year, size, kind }) => [year, size, kind]), [[2000, 3.5, "spending"], [2001, 2, "spending"]]);
  assert.equal(casesIn(first).at(-1)!.kind, "taxes", "equal parts count as taxes");
  assert.deepEqual(casesIn(first)[0]!.inputs, [1, 2, 2, 1.5], "B is 3 above its average, C 0; D is locked and does not count");
  near(casesIn(both)[0]!.actual, 4.04, 1e-9);
  const locked = rowsOf("locked", 1, countries, cases, growth).find(({ year }) => year === 2000)!;
  assert.deepEqual([locked.inputs[3], locked.actual.toFixed(6)], [1, "-50.000000"]);
});

test("version 5 lies halfway, no effect adds nothing, and the range takes the 10% and 90% points", () => {
  const rows = rowsFor(1, () => -1)("learn")[1], learned = learn(rows), row = casesIn(rows).find(({ weak }) => weak)!;
  near(forecast(learned, 5, row), (forecast(learned, 1, row) + forecast(learned, 3, row)) / 2, 1e-9);
  near(forecast(learned, 0, row), row.inputs.reduce((sum, input, i) => sum + input * learned.expected[i]!, 0), 1e-9);
  near(pointAt([5, 1, 2, 3, 4], 0.1), 1.4, 1e-9);
});
