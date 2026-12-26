// Official worked examples, met to the last cent they print, and the things the law does that an example does not show.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Economy, WorkingLife } from "../../../packages/lives/index.ts";
import { accountOf, balances, baseOf, credit } from "./account.ts";
import examples from "./examples.json" with { type: "json" };
import { averageOfBest, firstCredit } from "./first-credit.ts";
import law from "./law.json" with { type: "json" };
import { childBase, earlyWork, inLaw, priced, revaluation, uninsuredUpTo, yearlyCeiling } from "./law.ts";
import { insuredMonths, raisingMonths, workedMonths, workedOrRaising, yearsOf } from "./months.ts";
import { earlyWorkBonus, payment, pensionOf, regularAge, regularAgeOfWomen, startFactor, supplements } from "./pension.ts";

/** Pay grows by 3% and prices by 2% a year; 60,000 euros in 2024. */
const economy: Economy = {
  averagePay: (year) => 60_000 * 1.03 ** (year - 2024),
  prices: (year) => 1.02 ** (year - 2024),
  savingsReturn: () => 0,
  yearsToLive: () => 20,
};
const life = (birthYear: number, from: number, pay: readonly number[], births: readonly number[] = []): WorkingLife =>
  ({ name: "test", birthYear, from, pay, births });
const years = (count: number, pay = 1): number[] => Array<number>(count).fill(pay);
const near = (actual: number, expected: number, by: number): void => assert.ok(Math.abs(actual - expected) <= by, `${actual} instead of ${expected}`);

test("the account of the pension office, 2023 to 2025", () => {
  const { bases, credits, first, start, balances: printed } = examples.account;
  const own = bases.map((base) => credit(base, Infinity));
  assert.deepEqual(own, credits);
  assert.deepEqual(balances(first, own, 0, start, (year) => revaluation(year, economy)), printed);
});

test("credits printed by the ministry, with and without a small child", () => {
  for (const { what, work, raisingMonths: raising, credit: printed, payment: monthly } of examples.credits.rows) {
    const pay = work / economy.averagePay(2026);
    const base = baseOf({ year: 2026, pay, months: 12, worked: work > 0 ? 12 : 0, raising }, economy);
    assert.equal(credit(base, yearlyCeiling(2026, economy)), printed, what);
    assert.equal(payment(base * inLaw("accountRate", 2026)), monthly, `${what}: the ministry divides the credit before rounding it`);
  }
  const { before, number, base, credit: earned, balance, payment: monthly } = examples.oneYearMore;
  assert.equal(credit(base, Infinity), earned);
  assert.deepEqual(balances(2026, [earned], before, 2030, () => number), [balance]);
  assert.equal(payment(balance), monthly);
});

test("the highest credit of 2027", () => {
  const { year, ceiling, credit: most } = examples.highestCredit;
  assert.equal(yearlyCeiling(year, economy), ceiling);
  assert.equal(credit(10 ** 6, ceiling), most);
});

test("a pension at 65 and half a pension at 63", () => {
  assert.equal(payment(examples.regular.account), examples.regular.payment);
  const { account, share, age, payment: printed } = examples.corridor;
  assert.equal(payment(account * share, startFactor(1967, age, { insured: 504, worked: 504, longCareer: 504, since: 0 })), printed);
});

test("months for two children, the second before the first is four", () => {
  const months = [...raisingMonths([24, 26 + 7 / 12], 780)], second = (26 + 7 / 12) * 12;
  assert.deepEqual([months.filter((month) => month <= second).length, months.filter((month) => month > second).length], examples.raising.months);
  assert.deepEqual(raisingMonths([26 + 7 / 12, 24], 780).size, months.length);
  assert.equal(raisingMonths([30, 30], 780).size, 60);
});

test("yearly amounts that the law derives meet the published ones", () => {
  for (const [year, amount] of Object.entries(examples.childBase.byYear)) assert.equal(childBase(Number(year), economy), amount);
  // 7,410 euros = 231 a day times 1.046, plus 5, in full euros, times 30 (§ 108 (3) as of 2027).
  assert.equal(yearlyCeiling(2027, economy), Math.round(231 * revaluation(2027, economy) + 5) * 420);
  assert.equal(earlyWork(2026, economy), examples.earlyWork.aMonth);
  assert.equal(earlyWorkBonus(80, 500, examples.earlyWork.aMonth), examples.earlyWork.most);
  assert.equal(priced("supplementLevel", 2027, economy), Math.round(inLaw("supplementLevel", 2026) * 1.033 * 100) / 100);
  // Between 2006 and 2027 the ceiling follows the revaluation number as well, but in some years parliament added a few euros.
  for (const year of [2018, 2019, 2020, 2023, 2024, 2025, 2026]) {
    assert.equal(yearlyCeiling(year, economy) / 420, Math.round((yearlyCeiling(year - 1, economy) / 420) * revaluation(year, economy)), `${year}`);
  }
});

test("ages of the tables", () => {
  for (const [birth, age] of examples.womensAges.rows as unknown as readonly (readonly [string, number])[]) {
    assert.equal(regularAgeOfWomen(Number(birth.slice(0, 4)), birth.endsWith("07-01") ? "07-01" : "01-01"), age * 12, birth);
  }
  for (const [birthYear, age, months] of examples.corridorAges.rows as unknown as readonly (readonly [number, number, number])[]) {
    const at = (start: number, insured: number) => startFactor(birthYear, start, { insured, worked: insured, longCareer: insured, since: 0 });
    near(at(age, months)!, 1 - (780 - age) * 0.00425, 1e-12);
    assert.equal(at(age - 1, months), undefined);
    assert.equal(at(age, months - 1), undefined);
  }
  assert.equal(regularAge(2002), 780);
});

test("45 years of work open the door at 62 with a smaller deduction, waiting is rewarded for three years", () => {
  const months = { insured: 540, worked: 540, longCareer: 540, since: 0 };
  near(startFactor(1980, 744, months)!, 1 - 36 * 0.0035, 1e-12);
  assert.equal(startFactor(1980, 744, { ...months, longCareer: 539 }), undefined);
  near(startFactor(1980, 792, months)!, 1.051, 1e-12);
  near(startFactor(1980, 840, months)!, 1.153, 1e-12);
  assert.equal(startFactor(1980, 792, { ...months, since: 792 }), 1);
});

test("an average earner: the account lags one yearly rise behind pay", () => {
  const { parts } = pensionOf(life(1995, 22, years(43)), 780, economy);
  // The revaluation numbers up to 2027 are the published ones and not 1.03, which moves the first ten credits by a few per cent.
  near((parts.account! * 12) / economy.averagePay(1995 + 65), (0.0178 * 43) / 1.03, 0.02);
  assert.equal(parts.supplement! + parts.longWorkBonus! + parts.earlyWork!, 0);
});

test("a small child adds the same credit to low pay, and nothing above the ceiling", () => {
  const with_ = (pay: number, births: readonly number[]) => pensionOf(life(1995, 22, years(43, pay), births), 780, economy).parts.account!;
  const extra = with_(0.5, [30]) - with_(0.5, []);
  assert.ok(extra > 0);
  near(with_(0.8, [30]) - with_(0.8, []), extra, 0.05);
  assert.equal(with_(3, [30]), with_(3, []));
});

test("a small pension is lifted to the level for one person, with a bonus after 30 and 40 years of work", () => {
  const level = inLaw("supplementLevel", 2026), income = (worked: number, pension: number): number => {
    const { supplement, bonus } = supplements(pension, worked, 2026, economy);
    return Math.round((pension + supplement + bonus) * 100) / 100;
  };
  assert.equal(income(200, 700), level);
  assert.equal(income(360, 700), 1423.63);
  assert.equal(income(480, 700), 1700.76);
  assert.equal(income(480, 1650), 1700.76);
  assert.equal(income(480, 1800), 1800);
});

test("part of a year: only months before the start count, and the last balance is not revalued", () => {
  const early = yearsOf(life(1995, 22, years(50)), 780, economy), later = yearsOf(life(1995, 22, years(50)), 786, economy);
  assert.equal(workedMonths(later) - workedMonths(early), 6);
  const atStart = accountOf(early, 2060, economy).get(2059)!, half = accountOf(later, 2060, economy).get(2060)!;
  near(half - atStart, 0.0178 * 0.5 * economy.averagePay(2060), 0.02);
});

test("the first credit of 2014", () => {
  assert.equal(averageOfBest(years(336, 3920)), 3360);
  assert.equal(averageOfBest([...years(336, 3920), ...years(100, 10)]), 3360);
  assert.equal(averageOfBest(years(12, 1400)), 1200);
  // Pay of 2013 alone: 12 months at 1.78% of it, the same as in the account.
  const one = yearsOf(life(1991, 22, years(43)), 780, economy);
  near(firstCredit(one, economy), 0.0178 * economy.averagePay(2013), 0.2);
  // A child without any work counts with 1.22 times the supplement level of 2014.
  const child = yearsOf(life(1985, 27, years(38), [22]), 780, economy).filter(({ year }) => year < 2011);
  near(firstCredit(child, economy), 0.0178 * 4 * 14 * 1.22 * 857.73 * (insuredMonths(child) / 48), 0.1);
});

test("work before 20 brings the early bonus", () => {
  const { parts } = pensionOf(life(2000, 18, years(47)), 780, economy);
  near(parts.earlyWork!, (24 * earlyWork(2065, economy) * 14) / 12, 0.01);
});

test("second reader: the insurance of the self-employed, half and three quarters of a pension, a bonus after three years, one month of a child", () => {
  const { corridor, part, quarters, waiting, childMonth, firstCreditChild } = examples.secondReader;
  const months = { insured: 504, worked: 504, longCareer: 504, since: 0 };
  assert.equal(payment(corridor.account), corridor.whole);
  assert.equal(payment(corridor.account, startFactor(1967, corridor.age, months)), corridor.payment);
  assert.equal(payment(corridor.whole * part.share * inLaw("paymentsAYear", 2005), startFactor(1967, corridor.age, months)), part.payment);
  assert.equal(payment(quarters.account * quarters.share), quarters.payment);
  near((waiting.at61 + waiting.earned) * startFactor(1964, 732 + 36, months, 732)!, waiting.at64, 1);
  assert.equal(Math.round(childBase(2026, economy) * inLaw("accountRate", 2026) * 100) / 100, childMonth.credit);
  const level = inLaw("supplementLevel", 2014);
  assert.deepEqual([inLaw("childFloor2014", 2014), inLaw("childTop2014", 2014)].map((times) => Math.round(level * times * 100) / 100), firstCreditChild.limits);
});

test("the formula 65, 45, 80: 45 years to the age of 65 bring 80% of average pay over the life", () => {
  const { age, years: count, share } = examples.secondReader.formula;
  // Pay of the last year but one, because the account is one yearly rise behind. Late birth, so that the published numbers of 2024 to 2027 do not matter.
  const { parts } = pensionOf(life(2010, age - count, years(count)), age * 12, economy);
  near((parts.account! * 12) / economy.averagePay(2010 + age - 1), share, 0.002);
});

test("raising children counts for the 45 years of work, up to 60 months of it", () => {
  const born = (births: readonly number[]) => life(1990, 17, [...years(8), ...years(5, 0), ...years(32)], births);
  // 40 years of work, five without: two children fill all five, one child only four.
  const both = pensionOf(born([25 - 1 / 12, 28]), 744, economy);
  assert.ok(both.parts.account! > 0);
  assert.throws(() => pensionOf(born([25 - 1 / 12]), 744, economy), /no pension at 744/);
  const long = life(1990, 17, [...years(7), ...years(9, 0), ...years(29)], [24, 28]);
  assert.equal(workedOrRaising(yearsOf(long, 744, economy), 60), 36 * 12 + 60);
});

test("first credit only for people insured before 2005; all others have an account from the first year on", () => {
  const start = (from: number) => yearsOf(life(1983, from, years(65 - from)), 780, economy);
  const older = accountOf(start(21), 2048, economy), younger = accountOf(start(22), 2048, economy);
  assert.equal(older.get(2013), firstCredit(start(21), economy));
  assert.equal(younger.get(2005), credit(economy.averagePay(2005), Infinity));
  assert.equal(younger.get(2006), Math.round((credit(economy.averagePay(2006), Infinity) + Math.round(younger.get(2005)! * 1.024 * 100) / 100) * 100) / 100);
  assert.ok(firstCredit(start(22), economy) / younger.get(2013)! > 1.01, "the two ways differ, so the choice matters");
});

test("pay up to the limit is not insured", () => {
  const chained = (year: number): number => Math.round(uninsuredUpTo(year - 1, economy) * revaluation(year, economy) * 100) / 100;
  for (const year of [2023, 2024, 2025]) assert.equal(uninsuredUpTo(year, economy), chained(year), "the chain from 2005 meets the printed amounts");
  assert.deepEqual([2025, 2026, 2027].map((year) => uninsuredUpTo(year, economy)), [551.1, 551.1, 551.1]);
  const worked = (pay: number): number => yearsOf(life(2004, 20, [(pay * 14) / economy.averagePay(2024)]), 780, economy)[0]!.worked;
  assert.deepEqual([worked(518.4), worked(518.5)], [0, 12]);
  assert.throws(() => pensionOf(life(2002, 22, years(43, 0.1)), 780, economy), /no pension at 780 months of age after 0 insured months/);
});

test("impossible lives are refused", () => {
  const refused = (made: WorkingLife, age: number, why: RegExp) => assert.throws(() => pensionOf(made, age, economy), why);
  refused(life(1950, 20, years(45)), 780, /born 1950/);
  refused(life(1990, 22, years(43, -1)), 780, /zero or more/);
  refused(life(1990, 22, years(43, NaN)), 780, /zero or more/);
  refused(life(1990, 10, years(43)), 780, /15 or later/);
  refused(life(1990, 22, years(43), [-3]), 780, /birth/);
  refused(life(1990, 22, years(14)), 780, /no pension at 780/);
  refused(life(1990, 22, years(38)), 720, /no pension at 720/);
  refused(life(1990, 22, years(41)), 756, /no pension at 756/);
  refused(life(1955, 20, years(45)), 780, /before 2024/);
  refused(life(1990, 22, years(43)), 780.5, /months of age on/);
});

test("law.json: every number has its paragraph, source and page, and no two hold on the same day", () => {
  for (const { what, from, to, value, unit, moves, paragraph, source, page } of law) {
    assert.ok(what && unit && moves && /§/.test(paragraph) && Number.isFinite(value) && page > 0, `${what} ${from}`);
    assert.match(source, /^https:\/\/([a-z]+\.)*(bka\.gv\.at|pv\.at|sozialministerium\.gv\.at)\//);
    assert.ok(to === null || from <= to, `${what} ${from}`);
  }
  for (const [what, list] of Map.groupBy(law, (entry) => entry.what)) {
    const sorted = list.toSorted((a, b) => a.from.localeCompare(b.from));
    sorted.slice(1).forEach(({ from }, i) => assert.ok(sorted[i]!.to !== null && sorted[i]!.to! < from, `${what} ${from}`));
  }
});
