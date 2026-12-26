import assert from "node:assert/strict";
import { test } from "node:test";
import type { Economy } from "../../../packages/lives/index.ts";
import { steadyLife } from "../../../packages/lives/index.ts";
import { childCredit, generalContribution, missingIncome, pensionableIncome } from "./earned.ts";
import examples from "./examples.json" with { type: "json" };
import { balanceFactors, incomeBase, incomeIndex, joiningIndex, priceBase, rule, supplementSteps } from "./law.ts";
import { inheritance, paidYears, premiumDivisor, riskFrom, targetAgeFrom, type DeathRisk } from "./life.ts";
import { guaranteePension, pensionOf, supplement, worksContribution } from "./pension.ts";

/** Nothing grows and nothing earns; people live to about 85. For published years none of it matters. */
const still: Economy = { averagePay: () => 500000, prices: () => 1, savingsReturn: () => 0, yearsToLive: (age) => Math.max(1, 85 - age + 60 / (100 - Math.min(age, 90))) };

test("guarantee pension: the pension office's examples to the krona", () => {
  const { cases, year } = examples.guarantee;
  for (const { who, counted, married, yearsLived, pension } of cases) {
    const mine = guaranteePension(12 * counted, priceBase(year, still), year, { single: !married, yearsLived }) / 12;
    assert.equal(Math.round(mine), pension, who);
  }
});

test("supplement: limits of 2026 from those of 2021, and the examples to the krona", () => {
  const { cases, year, firstLimit, lastLimit } = examples.supplement, steps = supplementSteps(year, still);
  assert.deepEqual([steps[0]!, steps.at(-1)!].map(({ from }) => Math.round(from / 12)), [firstLimit, lastLimit]);
  for (const one of cases) assert.equal(Math.round(supplement(12 * one.counted, one.years, year, still) / 12), one.supplement, one.who);
});

test("highest income that counts, and the highest contribution, of 2027", () => {
  const { year, pay, contribution, income } = examples.highestIncome;
  assert.equal(generalContribution(pay, year, still), contribution);
  assert.equal(pensionableIncome(pay, year, still), income);
  assert.equal(pensionableIncome(2 * pay, year, still), income);
  assert.equal(pensionableIncome(rule("least_income", year) * priceBase(year, still) - 1, year, still), 0);
});

test("credit for children: the two examples to the krona, never less than one base amount, never above the ceiling", () => {
  const { cases, year } = examples.children, flat = incomeBase(year, still);
  for (const { who, income, beforeBirth, average, credit } of cases) assert.equal(missingIncome(income, beforeBirth, average, year), credit, who);
  assert.equal(childCredit(300000, 360000, year, still), flat);
  assert.equal(childCredit(0, 0, year, still), 235500);
  assert.equal(childCredit(7.5 * flat - 1000, 0, year, still), 1000);
});

test("income before 1999: the pension office's examples, without a contribution taken off and with nothing up to one base amount", () => {
  const { lisa, maria } = examples.before1999, { from, to, before, after } = examples.indexed;
  assert.equal(pensionableIncome(lisa.pay, lisa.year, still), lisa.income);
  assert.equal(pensionableIncome(incomeBase(1981, still), 1981, still), 0);
  assert.equal(pensionableIncome(1e6, 1981, still), 7.5 * 16100);
  assert.equal(Math.floor(rule("income_right", maria.year) * maria.income), maria.incomeRight);
  assert.equal(Math.floor(rule("premium_right", maria.year) * maria.income), maria.premiumRight);
  assert.equal(Math.round((100 * before * incomeIndex(to, still)) / incomeIndex(from, still)) / 100, after);
});

test("credits for children before 1999: six years of one parent to the krona", () => {
  for (const { year, income, beforeBirth, credit } of examples.childrenBefore1999.years) assert.equal(childCredit(income, beforeBirth, year, still), credit, `${year}`);
});

test("before 1999 nobody inherits, and rights fixed in the brake years win back the gap", () => {
  const one = (from: number) => ({ name: "one year", birthYear: 1965, from, pay: [1], births: [] }), level = { ...still, averagePay: () => 100000 };
  const account = (from: number, economy: Economy = level) => pensionOf(one(from), 67 * 12, economy).parts.income!;
  const deadly: Economy = { ...level, yearsToLive: (age, year) => (year < 1999 ? level.yearsToLive(age, year) / 2 : level.yearsToLive(age, year)) };
  assert.equal(account(25), account(25, deadly));
  assert.equal(joiningIndex(2011, still), 133.56);
  assert.equal(joiningIndex(2015, still), incomeIndex(2015, still));
});

test("a start in the middle of a year: savings go on growing until then", () => {
  const earning = { ...still, savingsReturn: () => 0.04 }, life = steadyLife("half", 1998, 22, 70 * 12);
  const works = [69 * 12, 69 * 12 + 6, 70 * 12].map((start) => pensionOf(life, start, earning).parts.works!), steps = works.map((x, i) => x / works[i - 1]!);
  assert.ok(Math.abs(steps[1]! - steps[2]!) < 0.01, `${steps}`);
});

test("base amounts of 2001 to 2027 follow from the index to the krona printed", () => {
  for (const year of Array.from({ length: 27 }, (_, i) => 2001 + i)) {
    const base = (rule("income_base_start", 2005) * incomeIndex(year, still)) / incomeIndex(2005, still);
    assert.equal(Math.round(base / 100) * 100, incomeBase(year, still), `${year}`);
  }
  assert.equal(incomeBase(2005, still), 43300);
});

test("after the last known year the index follows pay of the year before, and the price base prices", () => {
  const moving = { ...still, averagePay: (year: number) => 1.03 ** year, prices: (year: number) => 1.02 ** year };
  assert.ok(Math.abs(incomeIndex(2030, moving) / incomeIndex(2027, moving) - 1.03 ** 3) < 1e-12);
  assert.equal(priceBase(2028, moving), 60800);
});

test("brake and surplus: the pension office's example, the way back up, and a third of what is above 1.15", () => {
  const { ratio, indexAfter, balanceIndex } = examples.balance;
  assert.equal(Math.round(balanceFactors([ratio], 2027)[0]! * indexAfter * 100) / 100, balanceIndex);
  assert.deepEqual(balanceFactors([0.97, 1.02, 1.05], 2027), [0.99, 0.99 * 1.0067, 1]);
  assert.deepEqual(balanceFactors([rule("balance_ratio", 2027), 1.18], 2027).map((x) => Math.round(x * 1e4) / 1e4), [1, 1.01]);
  assert.deepEqual(balanceFactors([0.997, 1.2, 1.3], 2027).slice(0, 2), [0.999, 1], "no surplus is paid out while the brake is on");
  assert.equal(balanceFactors([0.997, 1.2, 1.3], 2027)[2], 1, "nor in the year after it");
});

test("account over divisor: 3 million kronor", () => {
  const { saved, divisor, month } = examples.account;
  assert.equal(Math.round(saved / divisor / 12), month);
});

test("divisors of the premium pension to the second decimal, from the risks the office publishes", () => {
  for (const { born, a, b, c, divisors } of examples.premiumDivisors.groups) {
    const force = (age: number): number => a + b * Math.exp(c * Math.min(age, 97)) + 0.04 * Math.max(0, age - 97);
    const risk: DeathRisk = (age) => 1 - Math.exp(-Array.from({ length: 50 }, (_, i) => force(age + (i + 0.5) / 50) / 50).reduce((sum, x) => sum + x, 0));
    for (const [age, divisor] of Object.entries(divisors)) assert.equal(premiumDivisor(risk, Number(age), 2025).toFixed(2), divisor.toFixed(2), `${born}, ${age}`);
  }
});

test("risks of dying give back the years to live they came from", () => {
  const risk = riskFrom((age) => still.yearsToLive(age, 2026)), lived = paidYears(risk, 65, () => 1, 0.5);
  assert.ok(Math.abs(lived - still.yearsToLive(65, 2026)) < 0.01, `${lived}`);
  assert.ok(Math.abs(inheritance(() => 0.01, 60) - 1 / 0.99) < 1e-12);
});

test("target age: two thirds of the longer life at 65, in whole years", () => {
  assert.equal(targetAgeFrom(20.9, 17.6, 2026), 67);
  assert.equal(targetAgeFrom(17.6, 17.6, 2026), 65);
});

test("works pension: 4.5% up to 7.5 base amounts, 30% above, nothing above 30", () => {
  assert.equal(Math.round(worksContribution(100000, 2026, still)), 4500);
  assert.equal(Math.round(worksContribution(725500, 2026, still)), Math.round(0.045 * 625500 + 30000));
  assert.equal(worksContribution(9e6, 2026, still), worksContribution(30 * 83400, 2026, still));
});

test("the last year of work comes in later, and there is no guarantee before the target age", () => {
  const level = { ...still, averagePay: () => 400000 }, life = steadyLife("level", 1998, 22, 70 * 12), early = pensionOf(life, 66 * 12, level).parts;
  const pension = pensionOf(life, 70 * 12, level), complete = pensionOf(life, 70 * 12, level, { complete: true });
  assert.ok(pension.parts.income! < complete.parts.income!);
  assert.equal(early.guarantee, 0);
  assert.ok(early.income! < pension.parts.income!);
});

test("children raise the pension of somebody who stopped working for them", () => {
  const gap = [...Array<number>(8).fill(0.8), 0, 0, 0, 0, ...Array<number>(33).fill(0.8)], life = { name: "gap", birthYear: 1965, from: 22, pay: gap, births: [] };
  const without = pensionOf(life, 67 * 12, still).parts, with_ = pensionOf({ ...life, births: [30] }, 67 * 12, still).parts;
  assert.ok(with_.income! > without.income! && with_.works === without.works);
});

test("a life without pay has the guarantee alone", () => {
  const { guarantee, ...rest } = pensionOf({ name: "none", birthYear: 1965, from: 22, pay: [], births: [] }, 67 * 12, still).parts;
  assert.equal(Math.round(guarantee!), Math.round((2.43 * 59600) / 12));
  assert.deepEqual(Object.values(rest), [0, 0, 0, 0]);
});
