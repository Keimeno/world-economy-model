import assert from "node:assert/strict";
import { test } from "node:test";
import { steadyLife, type Economy, type WorkingLife } from "../../../packages/lives/index.ts";
import { averageOfBest, cents, minimumPension, missingQuarters, plainPension, quarterAfter, rate, workQuarters } from "./base.ts";
import examples from "./examples.json" with { type: "json" };
import { ceiling, firstOf, inLaw, LAW, minimumWage, pointPrice, pointValue } from "./law.ts";
import { legalAge, pensionOf } from "./pension.ts";
import { pointsFor, shareLeft } from "./points.ts";

/** Prices grow by 2%, pay by 3% a year. */
const economy: Economy = { averagePay: (y) => 46000 * 1.03 ** (y - 2026), prices: (y) => 1.02 ** (y - 2026), savingsReturn: () => 0, yearsToLive: () => 20 };
const DAY = "2026-12-01", close = (a: number, b: number, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const yearly = (life: WorkingLife, age: number) => pensionOf(life, age, economy).parts;

test("official examples of the general scheme", () => {
  for (const { averagePay, rate: share, quarters, full, year, month } of examples.pension.cases) {
    assert.equal(plainPension(averagePay, share, quarters, full), year);
    assert.equal(cents(plainPension(averagePay, share, quarters, full) / 12), month);
  }
  for (const { age, quarters, full, missing, rate: share } of examples.missing.cases) {
    assert.equal(missingQuarters(LAW, age, quarters, full, DAY), missing);
    close(rate(LAW, missing, DAY), share);
  }
  examples.rates.cases.forEach((share, i) => close(rate(LAW, i + 1, DAY), share));
  assert.equal(rate(LAW, 25, DAY), rate(LAW, 20, DAY));
});

test("official examples of minimum, highest pension, quarters and bonus", () => {
  for (const { all, paidIn, month } of examples.minimum.cases) {
    assert.equal(cents(minimumPension(LAW, { all, paidIn, full: 170 }, 2026, economy) / 12), month);
  }
  assert.equal((inLaw(LAW, "mostOfCeiling", DAY) * ceiling(LAW, 2026, economy)) / 12, examples.highest.month);
  close(inLaw(LAW, "quarterHours", DAY) * minimumWage(LAW, 2026, economy), examples.quarter.pay);
  const { reached, stops, quarters, share } = examples.bonus;
  assert.equal(stops / 3 - quarterAfter(reached), quarters);
  close(quarters * inLaw(LAW, "bonus", DAY), share);
});

test("official examples of the points", () => {
  assert.equal(pointsFor(LAW, examples.points, economy), examples.points.points);
  for (const { missing, share } of examples.pointShares.cases) close(shareLeft(LAW, missing, DAY), share);
});

test("examples found by the second agent: missing quarters, bonus, quarters of a year, early starts", () => {
  const { missing, bonus, quarters, longCareer } = examples.secondAgent;
  assert.equal(missingQuarters(LAW, missing.age, missing.quarters, missing.full, DAY), missing.missing);
  close(rate(LAW, missing.missing, DAY), missing.rate);
  assert.equal(bonus.stops / 3 - quarterAfter(bonus.reached), bonus.quarters);
  close(bonus.month * bonus.quarters * inLaw(LAW, "bonus", DAY), bonus.more);
  for (const { pay, months, quarters: count } of quarters.cases) assert.equal(workQuarters(LAW, [{ year: 2026, pay, months }], economy), count);
  for (const [born, age, full] of longCareer.cases) {
    assert.deepEqual([inLaw(LAW, "longCareerAge20", firstOf(born!)), inLaw(LAW, "fullQuarters", firstOf(born!))], [age, full], `${born}`);
  }
});

test("past pay is raised as the office does it: pay of the year before gets one rise", () => {
  const { factors } = examples.secondAgent.raisedPay, index = { 2022: 1, 2023: factors[2024], 2024: factors[2024] * factors[2025] } as Record<number, number>;
  index[2025] = index[2024]! * factors[2026];
  const past: Economy = { ...economy, prices: (y) => index[y]! }, paid = (year: number) => [{ year, pay: 20000, months: 12 }];
  assert.equal(averageOfBest(LAW, paid(2025), 2026, 25, past), 20180);
  assert.equal(averageOfBest(LAW, paid(2023), 2026, 25, past), cents(20000 * factors[2024] * factors[2025] * factors[2026]));
});

test("parents: a bonus for the year before the legal age, also if the full duration comes within that year", () => {
  const { born, start, full, share } = examples.secondAgent.parentBonus, without = LAW.map((e) => (e.what === "parentBonusAge" ? { ...e, value: 9999 } : e));
  const gain = (year: number, pay: number[], age: number) => {
    const life = { name: "one child", birthYear: year, from: Math.ceil(age / 12) - pay.length, pay, births: [30] };
    return pensionOf(life, age, economy).parts.base! / pensionOf(life, age, economy, without).parts.base! - 1;
  };
  const steady = (years: number) => Array<number>(years).fill(1), anne = [0.2, ...steady(41)]; // three quarters in the first year
  const paid = anne.map((pay, i) => ({ year: born + 22 + i, months: 12, pay: pay * economy.averagePay(born + 22 + i) }));
  assert.equal(workQuarters(LAW, paid, economy) + 8, 172 + (start - full) / 3, "172 at 63 years and 3 months");
  close(gain(born, anne, start), share, 1e-5);
  close(gain(born, steady(41), start), 0, 1e-9);
  assert.ok(gain(born, steady(46), start + 3) <= 0.05 + 1e-5, "never more than four quarters");
  assert.equal(gain(1965, steady(44), 768), 0, "a legal age below 63 brings nothing");
});

test("half a year of work has half the ceiling, and so half the points", () => {
  const year = 2026, pay = 2 * ceiling(LAW, year, economy);
  close(2 * pointsFor(LAW, { year, pay: pay / 2, months: 6 }, economy), pointsFor(LAW, { year, pay, months: 12 }, economy), 0.02);
});

test("ages by birth year, everybody born on 1 January", () => {
  const ages = [1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 2002].map((born) => legalAge(born) / 12);
  assert.deepEqual(ages, [62, 62, 62.5, 62.75, 62.75, 62.75, 63.25, 63.5, 63.75, 64, 64]);
  assert.throws(() => legalAge(1940), /no "legalAge"/);
});

test("early and late starts", () => {
  const at = (age: number) => yearly(steadyLife("from 24", 1980, 24, age), age);
  // 160 quarters at 64, so 12 are missing. At 67 there are 172, the full duration. At 68 there are four more.
  const early = at(768), full = at(804), late = at(816);
  const later = (years: number) => pointValue(LAW, 2044 + years, 1, economy) / pointValue(LAW, 2044, 1, economy);
  assert.ok(early.base! < 0.8 * full.base! && early.points! < 0.88 * full.points!);
  close(late.points! / full.points! / (later(4) / later(3)), 1 + 1 / 43, 0.01);
  close(late.base! / full.base!, 1.05 * 1.03, 0.012);
  assert.throws(() => at(767), /legal age is 768/);
});

test("work from 19 on allows an earlier start, work from 22 does not", () => {
  assert.throws(() => yearly(steadyLife("from 19", 1980, 19, 743), 743), /legal age/);
  assert.ok(yearly(steadyLife("from 19", 1980, 19, 744), 744).base! > 0, "172 quarters at 62");
  assert.throws(() => yearly(steadyLife("from 22", 1980, 22, 744), 744), /legal age/);
});

test("children: extra quarters, fewer best years, 10% from the third on", () => {
  const life = (births: number[]) => ({ ...steadyLife("children", 1980, 24, 768), births });
  const [none, two, three] = [[], [30, 32], [30, 32, 34]].map((births) => yearly(life(births), 768));
  assert.ok(two!.base! / none!.base! > 172 / 160 / 0.85 - 0.001, "16 quarters more: full rate and full duration");
  assert.ok(three!.base! / two!.base! > 1.1);
  close(three!.points! / two!.points!, 1.1, 1e-4);
});

test("low pay gets the minimum pension, limited by the other pension", () => {
  const share = (inLaw(LAW, "quarterHours", DAY) * 4 * 12.51) / 46000;
  const poor = yearly(steadyLife("a third of average pay", 1966, 22, 783, 0.33), 783), wage = minimumWage(LAW, 2031, economy) / minimumWage(LAW, 2026, economy);
  close(poor.base!, (10847.22 * wage) / 12, 0.01);
  assert.throws(() => yearly(steadyLife("next to nothing", 1980, 22, 804, share / 5), 804), /without a single quarter/);
});

test("impossible lives", () => {
  assert.throws(() => yearly(steadyLife("half a month", 1980, 22, 780), 780.5), /not a life/);
  assert.throws(() => yearly({ ...steadyLife("less than nothing", 1980, 22, 780), pay: [1, -1] }, 780), /not a life/);
  assert.throws(() => yearly(steadyLife("long ago", 1958, 22, 780), 780), /older rules/);
});

test("yearly numbers go on without a jump and as the law says", () => {
  close(ceiling(LAW, 2040, economy) / ceiling(LAW, 2039, economy), 1.03);
  close(minimumWage(LAW, 2040, economy) / minimumWage(LAW, 2039, economy), 1.025);
  close(pointPrice(LAW, 2030, economy) / pointPrice(LAW, 2029, economy), 1.03);
  close(pointValue(LAW, 2030, 12, economy) / pointValue(LAW, 2029, 12, economy), 1.0184);
  assert.equal(pointValue(LAW, 2030, 10, economy), pointValue(LAW, 2029, 11, economy));
  assert.equal(pointValue(LAW, 2026, 10, economy), 1.4386);
});

test("every number of the law names its source, and no two hold on the same day", () => {
  for (const { what, from, to, source, paragraph, moves, page } of LAW) {
    assert.ok(source.startsWith("https://") && paragraph && moves && (page === null || page > 0), what);
    assert.ok(to === null || to >= from, what);
    assert.equal(LAW.filter((e) => e.what === what && e.from <= from && from <= (e.to ?? from)).length, 1, `${what} ${from}`);
  }
  assert.equal(firstOf(2026), "2026-01-01");
});
