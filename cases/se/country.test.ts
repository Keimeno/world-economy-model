import assert from "node:assert/strict";
import { test } from "node:test";
import { ofLastPay, steadyLife, total, type Pension } from "../../packages/lives/index.ts";
import examples from "../../rules/se/pension/examples.json" with { type: "json" };
import { incomeIndex, rule } from "../../rules/se/pension/law.ts";
import { incomeDivisor, riskFrom, targetAgeFrom } from "../../rules/se/pension/life.ts";
import { pensionOf } from "../../rules/se/pension/pension.ts";
import { country } from "./country.ts";
import { oecd, oecdEconomy, yearsToLive } from "./economy.ts";
import profile from "./oecd-profile.json" with { type: "json" };

const economy = oecdEconomy(), birthYear = oecd("birth_year", "all-countries", "OECD"), startAge = country.regularAge(birthYear);
const lifeAt = (pay: number) => steadyLife(`pay ${pay}`, birthYear, oecd("career_start_age", "all-countries", "OECD"), startAge, pay);
const shareAt = (pay: number): number => ofLastPay(country.pensionOf(lifeAt(pay), startAge, economy), lifeAt(pay), economy);
const near = (mine: number, printed: number, points: number, what: string): void =>
  assert.ok(Math.abs(mine - printed) <= points / 100, `${what}: ${(100 * mine).toFixed(1)}% and not ${(100 * printed).toFixed(1)}%`);

test("the regular age is the one the OECD expects", () => assert.equal(startAge / 12, oecd("retirement_age_normal", "starting-work/men")));

test("at half, three quarters and average pay within 2 points of the OECD", () => {
  near(shareAt(1), oecd("replacement_gross", "mandatory/pay-1/men"), 2, "average pay");
  near(shareAt(0.5), oecd("replacement_gross", "mandatory/pay-0.5/men"), 2, "half pay");
  near(shareAt(0.75), profile.shares["0.75"], 2, "three quarters");
});

/** The OECD's figure at any pay, and its public part: that is flat up to the ceiling and then a fixed amount. */
function oecdAt(pay: number): { readonly all: number; readonly public: number } {
  const all = (profile.shares as Record<string, number>)[pay] ?? oecd("replacement_gross", `mandatory/pay-${pay}/men`);
  return { all, public: oecd("replacement_gross", "public/pay-1/men") * Math.min(1, profile.ceiling / (pay * economy.averagePay(2024))) };
}

test("the public pension within 1.5 points up to three times average pay", () => {
  for (const pay of [1, 1.5, 2, 3]) {
    const { income, premium } = country.pensionOf(lifeAt(pay), startAge, economy).parts, last = (pay * economy.averagePay(birthYear + startAge / 12)) / 12;
    near((income! + premium!) / last, oecdAt(pay).public, 1.5, `public at ${pay}`);
  }
});

/** Yearly pensions that a works pension is worth by the OECD's own deaths: table 4.6 gives public pension x A + works pension x B in years of pay. */
function yearlyPensionsOfOecd(sex: "men" | "women"): number {
  const wealth = (pay: string): number => oecd("pension_wealth_gross", `mandatory/pay-${pay}/${sex}`);
  const share = (part: string, pay: string): number => oecd("replacement_gross", `${part}/pay-${pay}/men`);
  const [low, high, worksLow, worksHigh] = [share("public", "0.5"), share("public", "2"), share("private-mandatory", "0.5"), share("private-mandatory", "2")];
  return (wealth("2") * low - wealth("0.5") * high) / (low * worksHigh - high * worksLow);
}

/** The works pension as the OECD's country profile describes it: from 25 on, a full year of return on every contribution, no inheritance, 10% lost. */
function worksOfOecd(pay: number): number {
  const { averagePay, savingsReturn } = economy, years = (yearlyPensionsOfOecd("men") + yearlyPensionsOfOecd("women")) / 2;
  let saved = 0;
  for (let age = profile.worksFromAge; age < startAge / 12; age += 1) {
    const year = birthYear + age, step = (profile.step * averagePay(year)) / averagePay(2024), earned = pay * averagePay(year);
    saved = (saved + rule("works_low", year) * Math.min(earned, step) + rule("works_high", year) * Math.max(0, earned - step)) * (1 + savingsReturn(year));
  }
  return (saved * oecd("assumption_annuity_factor", "all-countries", "OECD")) / years / (pay * averagePay(birthYear + startAge / 12));
}

test("the OECD's own way of counting the works pension gives its figures up to three times average pay, so ours differs by choice and not by mistake", () => {
  for (const pay of [0.5, 0.75, 1, 1.5, 2, 3]) {
    const { all, public: basic } = pay === 0.5 ? { all: oecdAt(pay).all, public: oecd("replacement_gross", "public/pay-0.5/men") } : oecdAt(pay);
    near(worksOfOecd(pay), all - basic, 0.8, `works pension at ${pay}`);
  }
});

test("the pension office's standard case, born 1958: income pension within 1% of the printed 10,030 kronor", () => {
  const { birthYear: born, from, startAge: start, monthlyPay, year: at, income } = examples.standardCase, flat = { averagePay: () => 1, prices: () => 1 };
  // The income index of a year shows the pay of the year before.
  const averagePay = (year: number): number => (12 * monthlyPay * incomeIndex(year + 1, flat)) / incomeIndex(at + 1, flat);
  const mine = country.pensionOf(steadyLife("standard case", born, from, start * 12), start * 12, { ...economy, averagePay, yearsToLive: yearsToLive() }).parts.income!;
  assert.ok(Math.abs(mine / income - 1) < 0.01, `${mine}`);
});

test("each half of the system within 2 points for the average earner, so no gap hides another large one", () => {
  const { income, premium, works } = country.pensionOf(lifeAt(1), startAge, economy).parts, last = economy.averagePay(birthYear + startAge / 12) / 12;
  near((income! + premium!) / last, oecd("replacement_gross", "public/pay-1/men"), 2, "public");
  near(works! / last, oecd("replacement_gross", "private-mandatory/pay-1/men"), 2, "works pension");
});

test("with every year on the account the public pension is the OECD's within half a point", () => {
  const { income, premium } = pensionOf(lifeAt(1), startAge, economy, { complete: true }).parts;
  near((12 * (income! + premium!)) / economy.averagePay(birthYear + startAge / 12), oecd("replacement_gross", "public/pay-1/men"), 0.5, "public");
});

test("the OECD's other assumptions: pay 0.75% and savings 2% above prices, prices 1% (page 189 of the report)", () => {
  const slow = oecdEconomy({ pay: 0.0075, prices: 0.01, savings: 0.02 });
  near(ofLastPay(country.pensionOf(lifeAt(1), startAge, slow), lifeAt(1), slow), oecd("replacement_gross", "mandatory/pay-1/men/low-growth"), 2, "low growth");
});

test("divisors from the deaths Eurostat has counted lie within 0.1 of the official ones, which rest on Statistics Sweden's tables", () => {
  const counted = yearsToLive();
  for (const [born, age, divisor] of examples.incomeDivisors.table as [number, number, number][]) {
    const middle = born + rule("target_age", born) - 4, mine = incomeDivisor(riskFrom((a) => counted(a, middle)), age, 2025);
    assert.ok(Math.abs(mine - divisor) < 0.1, `born ${born}, at ${age}: ${mine.toFixed(2)} and not ${divisor}`);
  }
});

test("the formula of the law gives the decided age of 2032 and the forecast for this life", () => {
  const counted = yearsToLive(), in1994 = counted(65, 1994);
  assert.equal(targetAgeFrom(counted(65, 2023), in1994, 2026), rule("target_age", 1965));
  assert.equal(targetAgeFrom(economy.yearsToLive(65, birthYear + 70 - 6 - 3), in1994, 2026), rule("target_age", birthYear));
});

test("a later start pays more, more pay pays more", () => {
  const month = (pension: Pension): number => total(pension.parts), life = lifeAt(1);
  const starts = [67, 68, 69, 70, 71].map((age) => month(country.pensionOf({ ...life, pay: life.pay.slice(0, age - 22) }, age * 12, economy)));
  assert.deepEqual(starts, starts.toSorted((a, b) => a - b));
  const pays = [0.25, 0.5, 1, 1.5, 2].map((pay) => month(country.pensionOf(lifeAt(pay), startAge, economy)));
  assert.deepEqual(pays, pays.toSorted((a, b) => a - b));
});

test("lives the law does not know are refused", () => {
  const life = lifeAt(1);
  assert.throws(() => country.pensionOf(life, 66 * 12, economy), /earliest age is 67/);
  assert.throws(() => country.pensionOf(life, NaN, economy), /earliest age/);
  assert.throws(() => country.pensionOf({ ...life, birthYear: 1950 }, 70 * 12, economy), /1950/);
  assert.throws(() => country.regularAge(2030), /2030/);
  assert.throws(() => country.pensionOf({ ...life, pay: [-1] }, startAge, economy), /not a working life/);
  assert.throws(() => country.pensionOf({ ...life, from: 22.5 }, startAge, economy), /not a working life/);
  assert.throws(() => country.pensionOf({ ...life, births: [NaN] }, startAge, economy), /not a working life/);
  assert.throws(() => country.pensionOf({ ...life, births: [-3] }, startAge, economy), /not a working life/);
  assert.throws(() => country.pensionOf({ ...life, birthYear: 1998.5 }, startAge, economy), /not a working life/);
  assert.throws(() => country.pensionOf(life, 131 * 12, economy), /not worked out/);
});

test("paid in on average pay", () => {
  const { employee, employer } = country.contributions(2026);
  assert.deepEqual([employee, employer], [{ public: 0.07 }, { public: 0.1021, works: 0.045 }]);
});
