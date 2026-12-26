// The official worked examples (examples.json), and rules that have to hold whatever the numbers are.
import assert from "node:assert/strict";
import { test } from "node:test";
import examples from "./examples.json" with { type: "json" };
import { basicPension, lifeAt65, nextAge, pensionAgeIn, pensionAgeOf, shareOfFull } from "./basic.ts";
import { amountIn, cents, valueOn } from "./law.ts";
import { account, costOfPension, insuredPay, promised, thresholdFromBasic } from "./works.ts";

const flat = (): number => 1;

test("the pension age of 2026 to 2032 follows from the forecasts of life expectancy", () => {
  let age = 67;
  for (const { year, life, months } of examples.ages.rows) {
    age = nextAge(age, life);
    assert.equal(age * 12, months, `${year}`);
    assert.equal(pensionAgeIn(year), months, `${year} in law.json`);
  }
});

test("life expectancy at 65 is within 0.02 years of the published one, and the age ends at 70", () => {
  for (const { year, printed } of examples.lifeAt65.rows) assert.ok(Math.abs(lifeAt65(year) - printed) < 0.02, `${year}: ${lifeAt65(year)}`);
  assert.equal(pensionAgeIn(examples.ageAtTheEnd.year), examples.ageAtTheEnd.months);
});

test("the age rises by three months at most, and never falls", () => {
  assert.equal(nextAge(67, 30), 67.25);
  assert.equal(nextAge(68, 15), 68);
  assert.equal(nextAge(67.25, 21.39), 67.5); // exactly on the line: 2/3 of 0.75 years, minus 0.25
});

test("birth years around a step", () => {
  assert.deepEqual([1947, 1957, 1960, 1961, 1965].map(pensionAgeOf), [65, 66 + 10 / 12, 67, 67.25, 67.25].map((years) => Math.round(years * 12)));
});

test("the basic pension counts years in the country", () => {
  const { years, possible, printed } = examples.shareOfFull;
  assert.equal(shareOfFull(years) / shareOfFull(possible), printed);
  assert.equal(shareOfFull(60), 1);
  assert.equal(basicPension("single", 2026, 7, 50, flat), 1766.94);
  assert.equal(basicPension("couple", 2026, 7, 25, flat), cents(1214.24 / 2));
});

test("the thresholds of the tax rules to the euro", () => {
  for (const { day, printed } of examples.thresholds.rows) {
    assert.equal(thresholdFromBasic(valueOn("basic_couple", day), valueOn("basic_couple_holiday", day)), printed, day);
    assert.equal(valueOn("works_threshold_tax", day), printed);
  }
});

test("insured pay and contributions of the largest fund", () => {
  const { pay, printed, contribution } = examples.insuredPay, on = "2026-01-01";
  const insured = (x: number): number => insuredPay(x, valueOn("old_threshold", on), valueOn("works_pay_limit", on));
  assert.equal(insured(pay), printed);
  assert.equal(cents(insured(contribution.pay) * valueOn("old_rate_total", on)), contribution.printed);
  assert.equal(insured(1000), 0);
  assert.equal(insured(1e6), insured(137800));
});

test("the promise of an average-pay scheme to the euro, and the pay where its two rates meet", () => {
  const { accrual, threshold, years, rows } = examples.promised;
  for (const { pay, printed } of rows) assert.equal(Math.round(promised(Array<number>(years).fill(pay - threshold), accrual)), printed);
  const names = ["old_accrual", "old_threshold", "old_accrual_low", "old_threshold_low"];
  const [high, highFrom, low, lowFrom] = names.map((what) => valueOn(what, "2026-01-01"));
  assert.equal(cents((high! * highFrom! - low! * lowFrom!) / (high! - low!)), examples.lowPay.printed);
});

test("from contributions to a pension: the ministry's 30% for 75% of average pay, within one point", () => {
  const { from, until, aim, firstPay, threshold, rises, withoutReturn, return: earned, printed } = examples.taxLimit, length = until - from;
  const pays = [firstPay];
  for (let age = from; age < until - 1; age += 1) pays.push(pays.at(-1)! * (1 + rises.findLast(([start]) => age >= start!)![1]!));
  const insured = pays.map((pay) => insuredPay(pay, threshold, Infinity)), promise = (aim * insured.reduce((sum, pay) => sum + pay, 0)) / length;
  const needed = (rate: number, yearsToLive: number): number => {
    const saved = account(pays.map((pay, year) => ({ year, pay, part: 1 })), { rate: 1, threshold: () => threshold, payLimit: () => Infinity }, () => rate);
    return (promise * costOfPension({ yearsToLive, realReturn: rate, kept: 1 })) / 12 / saved;
  };
  const yearlyPensions = withoutReturn / needed(0, 1);
  assert.ok(Math.abs(needed(earned, yearlyPensions) - printed) < 0.01, `${needed(earned, yearlyPensions)}`);
});

test("amounts after the last known year move with pay, and a frozen one waits", () => {
  const pay = (year: number): number => 1.03 ** (year - 2020);
  assert.ok(Math.abs(amountIn("works_threshold_tax", 2030, pay) - 19892 * 1.03 ** 3) < 1e-6);
  assert.equal(amountIn("works_pay_limit", 2032, pay), 137800);
  assert.ok(Math.abs(amountIn("works_pay_limit", 2034, pay) - 137800 * 1.03 ** 2) < 1e-6);
  assert.ok(Math.abs(amountIn("works_pay_limit", 2026, pay, "2024-12-31") - 137800 * 1.03 ** 2) < 1e-6);
});

test("an account without returns holds what was paid in, and pays it out over the years to live", () => {
  const scheme = { rate: 0.2, threshold: () => 10, payLimit: () => 100 }, years = [2030, 2031].map((year) => ({ year, pay: 60, part: 1 }));
  assert.equal(account(years, scheme, () => 0), 20);
  assert.equal(costOfPension({ yearsToLive: 20, realReturn: 0, kept: 1 }), 240);
  assert.ok(account(years, scheme, () => 0.05) > 20 && account(years, scheme, () => 0.05) < 20 * 1.05 ** 2);
  assert.throws(() => costOfPension({ yearsToLive: 0, realReturn: 0, kept: 1 }), /years to live/);
});
