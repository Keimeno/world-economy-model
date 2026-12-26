// The OECD test: the same typical earner with the OECD's assumptions has to get nearly the OECD's pension (data/facts/oecd-pensions).
// And impossible lives are refused.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ofLastPay, steadyLife, total, type Economy, type WorkingLife } from "../../packages/lives/index.ts";
import { valueOn } from "../../rules/nl/pension/law.ts";
import { costOfPension } from "../../rules/nl/pension/works.ts";
import { country, countryWith, oecdFigure, type Setting } from "./country.ts";
import profile from "./oecd-profile.json" with { type: "json" };
import { OECD_ECONOMY, OECD_LIFE, OECD_SETTING } from "./oecd.ts";

const { birthYear, from } = OECD_LIFE, age = country.regularAge(birthYear);

function shares(setting: Setting, multiple: number, economy: Economy = OECD_ECONOMY) {
  const life = steadyLife("typical earner", birthYear, from, age, multiple), pension = countryWith(setting).pensionOf(life, age, economy);
  const of = (scheme: "basic" | "works"): number => ofLastPay({ ...pension, parts: { [scheme]: pension.parts[scheme]! } }, life, economy);
  return { basic: of("basic"), works: of("works"), all: ofLastPay(pension, life, economy) };
}

const near = (ours: number, theirs: number, points: number, what: string): void =>
  assert.ok(Math.abs(ours - theirs) <= points / 100, `${what}: ours ${(100 * ours).toFixed(1)}%, OECD ${(100 * theirs).toFixed(1)}%`);

test("the pension age of somebody born in 2002 is the OECD's", () => {
  assert.equal(age / 12, oecdFigure("retirement_age_normal", "starting-work/men"));
});

test("gross pension at half, one and two times average pay, whole and by part", () => {
  for (const [multiple, points] of [[1, 1], [0.5, 1.5], [2, 1.5]] as const) {
    const ours = shares(OECD_SETTING, multiple);
    const theirs = (part: string): number => oecdFigure("replacement_gross", `${part}/pay-${multiple}/men`);
    near(ours.all, theirs("mandatory"), points, `${multiple} times average pay`);
    near(ours.basic, theirs("public"), 2.5, `basic pension at ${multiple}`);
    near(ours.works, theirs("private-mandatory"), 2, `works pension at ${multiple}`);
  }
});

/**
 * Yearly pensions that a works pension is worth by the OECD's own deaths: its table 4.6 prints pension wealth in years of pay, which is
 * basic pension x A + works pension x B. Half and twice average pay give B.
 */
function yearlyPensionsOfOecd(sex: "men" | "women"): number {
  const wealth = (pay: string): number => oecdFigure("pension_wealth_gross", `mandatory/pay-${pay}/${sex}`);
  const [basicLow, basicHigh] = ["0.5", "2"].map((pay) => oecdFigure("replacement_gross", `public/pay-${pay}/men`)) as [number, number];
  const [worksLow, worksHigh] = ["0.5", "2"].map((pay) => oecdFigure("replacement_gross", `private-mandatory/pay-${pay}/men`)) as [number, number];
  return (wealth("2") * basicLow - wealth("0.5") * basicHigh) / (basicLow * worksHigh - basicHigh * worksLow);
}

test("three choices of the OECD explain the whole gap at six pay levels: no holiday pay, its own deaths, a full year of return on every contribution", () => {
  const years = (yearlyPensionsOfOecd("men") + yearlyPensionsOfOecd("women")) / 2, start = birthYear + age / 12;
  const ours = costOfPension({ yearsToLive: OECD_ECONOMY.yearsToLive(age / 12, start), realReturn: OECD_SETTING.realReturnAfterStart, kept: 1 }) / 12;
  const theirs = (pay: number): number => (profile.shares as Record<string, number>)[pay] ?? oecdFigure("replacement_gross", `mandatory/pay-${pay}/men`);
  for (const pay of [0.5, 0.75, 1, 1.5, 2, 3]) {
    const works = shares(OECD_SETTING, pay).works * (1 + OECD_ECONOMY.savingsReturn(start)) ** 0.5 * (ours / years);
    near(works + (12 * profile.basicMonth) / (pay * OECD_ECONOMY.averagePay(2024)), theirs(pay), 0.2, `the OECD's way at ${pay}`);
  }
});

test("also with the OECD's low growth: pay 0.75% above prices, prices 1%, returns 2%, payout 1%", () => {
  const averagePay = (year: number): number => OECD_ECONOMY.averagePay(2024) * (1.0075 * 1.01) ** (year - 2024);
  const economy = { ...OECD_ECONOMY, averagePay, savingsReturn: () => 1.02 * 1.01 - 1 };
  const ours = shares({ ...OECD_SETTING, realReturnAfterStart: 0.01 }, 1, economy);
  near(ours.all, oecdFigure("replacement_gross", "mandatory/pay-1/men/low-growth"), 1, "low growth");
});

test("the OECD's basic pension is that of July 2024 with the extra payment and without holiday pay, as its country profile says", () => {
  const month = valueOn("basic_single", "2024-07-01") + valueOn("basic_support", "2024-07-01"), year = 12 * month;
  assert.equal(month, profile.basicMonth);
  for (const multiple of [0.5, 1, 2]) {
    assert.equal(Math.round((1000 * year) / (multiple * OECD_ECONOMY.averagePay(2024))) / 1000, oecdFigure("replacement_gross", `public/pay-${multiple}/men`));
  }
});

test("a start in a known year pays the published amount", () => {
  const life = steadyLife("born in 1959", 1959, 22, 67 * 12), pension = country.pensionOf(life, 67 * 12, OECD_ECONOMY);
  assert.equal(pension.parts.basic, 1744.12);
  const later = country.pensionOf(life, 67 * 12 + 6, OECD_ECONOMY);
  assert.equal(later.parts.basic, 1766.94);
  assert.ok(later.parts.works! > pension.parts.works!);
});

test("contributions of 2026 are shares of average pay", () => {
  const { employee, employer } = country.contributions(2026);
  near(employee.basic!, 0.179 * 0.54, 0.5, "basic pension");
  assert.ok(total(employer) > total({ works: employee.works! }) && total(employee) + total(employer) < 0.36);
});

test("impossible lives are refused", () => {
  const life = steadyLife("X", birthYear, from, age);
  const ask = (change: Partial<WorkingLife>, start = age) => () => country.pensionOf({ ...life, ...change }, start, OECD_ECONOMY);
  assert.throws(ask({}, age - 12), /X: the basic pension starts at 70/);
  assert.throws(ask({}, age + 61), /has to start by 75/);
  assert.throws(ask({}, Number.NaN), /starts at 70/);
  assert.throws(ask({}, age + 0.5), /first day of a month/);
  assert.throws(ask({ births: [-3] }), /born during a life/);
  assert.throws(ask({ births: [Number.NaN] }), /born during a life/);
  assert.throws(ask({ pay: [1, -1] }), /below zero/);
  assert.throws(ask({ pay: [Number.NaN] }), /below zero/);
  assert.throws(ask({ from: -1 }), /before birth/);
  assert.throws(ask({ birthYear: 1940 }, 65 * 12), /before 2024/);
});

test("somebody who never worked has the basic pension only", () => {
  const { parts } = country.pensionOf({ name: "never worked", birthYear, from, pay: [], births: [] }, age, OECD_ECONOMY);
  assert.equal(parts.works, 0);
  assert.ok(parts.basic! > 0);
});
