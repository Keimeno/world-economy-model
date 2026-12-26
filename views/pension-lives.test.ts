import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openSources } from "../cases/de/forecast.ts";
import { typicalLives } from "../rules/de/pension/points.ts";
import { GOAL, missFor, outlookFrom, resultFor, results, table, THRESHOLD, type Outlook } from "./pension-lives.ts";

const near = (actual: number, expected: number, tolerance: number): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} instead of ${expected}`);
const outlook = outlookFrom(openSources()), list = results(outlook);
const [average1965] = typicalLives();

test("the gross pension by hand: 45 points at the pension value of the last year of work, five years of 2% inflation taken out", () => {
  near(list[0]!.held.gross, (45 * outlook.at(2031, 0).value) / 1.02 ** 5, 0.01);
});

test("the threshold by hand: the income of 2024 grows with average pay, 47,085 euros in that year", () => {
  near(list[0]!.threshold, (THRESHOLD.euros * outlook.at(2031, 0).pay) / 47_085 / 1.02 ** 5, 0.01);
});

test("both lines are the same up to 2040, then the falling one loses the same each year", () => {
  assert.deepEqual(outlook.at(2040, 0), outlook.at(2040, outlook.yearlyFall));
  assert.equal(outlook.at(2076, 0).level, outlook.at(2040, 0).level);
  near(outlook.at(2040, 0).level - outlook.at(2049, outlook.yearlyFall).level, outlook.at(2031, 0).level - outlook.at(2040, 0).level, 1e-9);
  assert.ok(outlook.yearlyFall > 0);
});

test("after 2040 the pension value moves with pay as long as the level stays", () => {
  const [a, b] = [outlook.at(2040, 0), outlook.at(2076, 0)];
  near(b.value / a.value, b.pay / a.pay, 1e-9);
});

test("low, both lines and high lie in this order, and the law guarantees the level of 2031", () => {
  for (const { low, falling, held, high } of list) assert.ok(low.net <= falling.net && falling.net <= held.net && held.net < high.net);
  near(list[0]!.low.gross, (list[0]!.held.gross * outlook.floor(2031)) / outlook.at(2031, 0).level, 0.01);
});

test("pension and missing amount together give 70% of the last net pay", () => {
  for (const { held, falling, lastNetPay } of list) {
    for (const { net, gap } of [held, falling]) assert.ok(gap === 0 ? net >= GOAL * lastNetPay : Math.abs(net + gap - GOAL * lastNetPay) < 1e-6);
  }
});

test("brackets and ceilings grow with pay: twice the pay and twice the pension value leave twice as much", () => {
  const twice: Outlook = { ...outlook, at: (year, fall) => {
    const now = outlook.at(year, fall), times = year > 2030 ? 2 : 1;
    return { ...now, pay: now.pay * times, value: now.value * times };
  } };
  const [once, double] = [outlook, twice].map((o) => resultFor(average1965!, o));
  near(double!.lastNetPay / once!.lastNetPay, 2, 0.001); // the tax is cut down to whole euros
  near(double!.held.net / once!.held.net, 2, 0.001);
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
