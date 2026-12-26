import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openSources } from "../cases/de/forecast.ts";
import { END, longRun, START } from "./long-run.ts";
import { typicalLives } from "../rules/de/pension/points.ts";
import { GOAL, missFor, outlookFrom, resultFor, results, table, THRESHOLD, type Outlook } from "./pension-lives.ts";

const near = (actual: number, expected: number, tolerance: number): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} instead of ${expected}`);
const sources = openSources(), outlook = outlookFrom(sources), list = results(outlook);
const [average1965] = typicalLives();

test("the gross pension by hand: 45 points at the pension value of the last year of work, five years of 2% inflation taken out", () => {
  near(list[0]!.ours.gross, (45 * outlook.at(2031, "ours").value) / 1.02 ** 5, 0.01);
});

test("the threshold by hand: the income of 2024 grows with average pay, 47,085 euros in that year", () => {
  near(list[0]!.threshold, (THRESHOLD.euros * outlook.at(2031, "ours").pay) / 47_085 / 1.02 ** 5, 0.01);
});

test("both lines are those of the long run, so the two texts cannot contradict each other", () => {
  const long = { ours: longRun(sources, { migration: "ours" }), office: longRun(sources) };
  for (const line of ["ours", "office"] as const) {
    for (const year of [2031, 2046, 2061, END]) {
      const { rate, level, value } = long[line][year - START]!, now = outlook.at(year, line);
      assert.deepEqual([now.rate, now.level, now.value], [rate, level, value], `${line}, ${year}`);
    }
  }
});

test("after the last year of the long run rate and level stay, and the pension value moves with pay", () => {
  for (const line of ["ours", "office"] as const) {
    const [a, b] = [outlook.at(END, line), outlook.at(2076, line)];
    assert.deepEqual([b.rate, b.level], [a.rate, a.level]);
    near(b.value / a.value, b.pay / a.pay, 1e-9);
  }
});

test("low, both lines and high lie in this order, and the law guarantees the level of 2031", () => {
  for (const { low, office, ours, high } of list) assert.ok(low.net <= office.net && office.net <= ours.net && ours.net < high.net);
  near(list[0]!.low.gross, (list[0]!.office.gross * outlook.floor(2031)) / outlook.at(2031, "office").level, 0.01);
});

test("pension and missing amount together give 70% of the last net pay", () => {
  for (const { ours, office } of list) {
    for (const { net, gap, lastNetPay } of [ours, office]) assert.ok(gap === 0 ? net >= GOAL * lastNetPay : Math.abs(net + gap - GOAL * lastNetPay) < 1e-6);
  }
});

test("brackets and ceilings grow with pay: twice the pay and twice the pension value leave twice as much", () => {
  const twice: Outlook = { ...outlook, at: (year, line) => {
    const now = outlook.at(year, line), times = year > 2030 ? 2 : 1;
    return { ...now, pay: now.pay * times, value: now.value * times };
  } };
  const [once, double] = [outlook, twice].map((o) => resultFor(average1965!, o));
  near(double!.ours.lastNetPay / once!.ours.lastNetPay, 2, 0.001); // the tax is cut down to whole euros
  near(double!.ours.net / once!.ours.net, 2, 0.001);
});

test("past misses count to both sides alike, by years ahead, and from ten years on together", () => {
  const misses = [...[0.01, 0.02, 0.03].map((by) => ({ ahead: 5, by })), ...Array.from({ length: 20 }, (_, i) => ({ ahead: 10 + (i % 5), by: 0.04 }))];
  near(missFor(misses, 5), 0.03, 0.01);
  near(missFor(misses, 50), 0.04, 1e-9);
  assert.throws(() => missFor(misses, 7), /at least one number/);
});

test("the text shows the table of today's code and stays short", () => {
  const text = readFileSync(new URL("PENSION-LIVES.md", import.meta.url), "utf8");
  assert.ok(text.includes(table(list)), "run node views/pension-lives.ts and put its table into the text");
  assert.ok(text.trimEnd().split("\n").length <= 60);
});
