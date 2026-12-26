// Official worked examples, with document and page in examples.json, and what the law file has to keep.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Economy } from "../../../packages/lives/index.ts";
import { nextAge, reachedFrom, regularAges } from "./ages.ts";
import examples from "./examples.json" with { type: "json" };
import data from "./law.json" with { type: "json" };
import { amountIn, LAW, withAmountsOf } from "./law.ts";
import { amountsOf, supplementLeft, waitingShare } from "./public.ts";
import { savingsPensions } from "./savings.ts";

const flat: Economy = { averagePay: () => 1, prices: () => 1, savingsReturn: () => 0, yearsToLive: () => 20 };

test("the ministry's pensioner of 2019: what other income leaves of the supplement", () => {
  const { year, freeIncome, payNotCounted, otherPensions, cases } = examples.supplementByIncome;
  const amounts = amountsOf(LAW, year, flat);
  assert.equal(amounts.freeIncome, freeIncome);
  for (const { pay, left } of cases) assert.equal(12 * supplementLeft(LAW, amounts, Math.max(0, pay - payNotCounted) + otherPensions), left);
});

test("the supplement starts to fall and ends where borger.dk says", () => {
  for (const { year, startsToFall, gone } of examples.supplementEnds.cases) {
    const amounts = amountsOf(LAW, year, flat), left = (income: number): number => supplementLeft(LAW, amounts, income);
    assert.equal(amounts.freeIncome, startsToFall);
    assert.ok(left(startsToFall) === amounts.supplement / 12 && left(startsToFall + 100) < amounts.supplement / 12);
    assert.ok(left(gone) === 0 && left(gone - 200) > 0);
  }
});

test("monthly amounts and the passing extra on the free income", () => {
  for (const { year, basic, supplement } of examples.monthly.cases) {
    const amounts = amountsOf(LAW, year, flat);
    assert.deepEqual([amounts.basic / 12, amounts.supplement / 12], [basic, supplement]);
  }
  for (const { year, extra, free } of examples.passingExtra.cases) assert.equal(amountsOf(LAW, year, flat).freeIncome, free + extra);
  assert.ok(amountsOf(LAW, 2033, flat).freeIncome > amountsOf(LAW, 2034, flat).freeIncome, "the last thousand goes in 2034");
  assert.equal(amountsOf(LAW, 2034, flat).freeIncome, amountsOf(LAW, 2050, flat).freeIncome);
});

test("the ministry's example for the age: 69.2 years, rounded to 69, but one year at most", () => {
  const { before, ageReached, unlimited, after } = examples.ageDecision;
  assert.equal(nextAge(before, ageReached), after);
  assert.equal(nextAge(after, ageReached), unlimited);
  assert.equal(nextAge(unlimited, ageReached - 5), unlimited, "never lower");
});

test("ages by birth year: fixed up to 1974, then what the rule was expected to give", () => {
  const age = regularAges(), years = [1953, 1954, 1955, 1956, 1962, 1963, 1967, 1971, 1974, 1975, 2000, 2002];
  assert.deepEqual(years.map((born) => age(born) / 12), [65, 65.5, 66.5, 67, 67, 68, 69, 70, 70, 71, 74, 74.5]);
  const same = regularAges(LAW, reachedFrom(() => 24)), longer = regularAges(LAW, reachedFrom((_, year) => 24 + (year - 2030) * 0.1));
  assert.deepEqual([same(1974), same(2002)], [70 * 12, 70 * 12]);
  assert.ok(longer(2002) > same(2002));
});

test("putting the pension off", () => {
  const { months, toLive, percent } = examples.waiting;
  assert.equal(Math.round(1000 * waitingShare(months, toLive)) / 10, percent);
});

test("second reader: the ministry's guidance for 2027, a pensioner with other income of 126,000 kroner, and ten lengths of waiting", () => {
  const { guidance2027: printed, supplementAt126000: pensioner, waiting2026: waiting } = examples.secondReader;
  const law = amountsOf(LAW, printed.year, flat);
  assert.deepEqual([law.basic, law.supplement, law.freeIncome], [printed.basic, printed.supplement, printed.free + printed.extra]);
  assert.equal(supplementLeft(LAW, amountsOf(LAW, pensioner.year, flat), pensioner.income), pensioner.left);
  for (const { years, toLive, percent } of waiting.cases) assert.equal(Number((100 * waitingShare(12 * years, toLive)).toFixed(2)), percent, `${years} years`);
  const share = waitingShare(12 * waiting.yearsInExample, waiting.cases[waiting.yearsInExample - 1]!.toLive);
  assert.equal(waiting.basic + Math.round(waiting.basic * share), waiting.basicAfter);
});

test("no levy on contributions of people under 18, from 2026 on", () => {
  const atp = (birthYear: number, age: number): number =>
    savingsPensions(LAW, { name: "one year", birthYear, from: age, pay: [1], births: [] }, 70 * 12, flat, 1).atp;
  const paid = 12 * 297, cover = 78;
  assert.ok(Math.abs(atp(2014, 17) / atp(2014, 18) - (paid - cover) / (0.92 * paid - cover)) < 1e-9);
  assert.equal(atp(2007, 17), atp(2006, 18), "in 2024 both paid it");
});

test("amounts follow pay after the last known year, and years without an amount are refused", () => {
  const growing = { ...flat, averagePay: (year: number) => 1.03 ** (year - 2000) };
  assert.ok(Math.abs(amountIn(LAW, "basicAmount", 2037, growing) / amountIn(LAW, "basicAmount", 2027, growing) - 1.03 ** 10) < 1e-12);
  assert.ok(Math.abs(amountIn(withAmountsOf(2024), "basicAmount", 2025, growing) / amountIn(LAW, "basicAmount", 2024, growing) - 1.03) < 1e-12);
  assert.throws(() => amountIn(LAW, "basicAmount", 2021, growing));
  assert.throws(() => amountIn(LAW, "basicAmount", 2010, growing));
});

test("every number has its paragraph, source, page and way to go on", () => {
  for (const entry of data) {
    assert.ok(Number.isFinite(entry.value) && entry.paragraph && entry.source.startsWith("https://") && entry.page > 0, entry.what);
    assert.ok(["pay", "no", "decision", "life expectancy"].includes(entry.moves), entry.what);
    assert.ok(entry.to === null || (entry.from ?? "") <= entry.to, entry.what);
  }
});
