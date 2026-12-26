// Small cases with a law made up for the purpose. Whether the loop says what the government's own calculation says is tested in cases/.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as finance from "../../rules/de/pension/finance.ts";
import type { PensionLaw, YearRow } from "../../rules/de/pension/types.ts";
import * as value from "../../rules/de/pension/value.ts";
import { type LoopInput, run } from "./index.ts";

const rules = { ...value, ...finance };

const plainLaw: PensionLaw = {
  knownOn: "2026-01-01",
  valueRules: () => ({ ageingWeight: 0.25, insuredPayCorrection: true, guarantee: "no cut at all", catchUp: "halve rises" }),
  saving: () => 0.04,
  setByLaw: () => ({}),
  floorLevel: () => undefined,
  reserveMonths: () => ({ lowest: 0.2, highest: 1.5 }),
  rateLimits: () => ({}),
  rateFixed: () => undefined,
  federalSpecial: () => 0,
  federalSpecialStays: () => 0,
  federalSpecialGeneral: () => 0,
  notionalRate: () => false,
  firstRise: () => undefined,
  reserveNotCounted: () => 0,
  preliminaryPay: () => false,
  healthExtraShared: () => true,
  rehabFactor: () => 1,
  rehabLimit: () => undefined,
  federalRefundsFloor: () => false,
  levelByFormula: () => true,
  eastSubsidyFollowsPensions: () => false,
  contributionsOnce: () => 0,
  contributionsLost: () => 0,
  retirementAge: () => 804,
  longInsuredAge: () => 780,
  earliestAge: () => 756,
  extraVolume: () => 0,
};

/** A country in which nothing changes: income equals spending, pay stands still. */
function standstill(change: Partial<LoopInput> = {}): LoopInput {
  const still = (x: number) => Array.from({ length: 12 }, () => x);
  const income = {
    compulsory: 300, unemployed: 5, children: 20, otherContributions: 10, federalGeneral: 60, federalAdditional: 15, federalRaised: 16,
    floorRefund: 0, mothersRefund: 0, otherRefunds: 1, fromMiners: 0, interest: 0, other: 0,
  };
  const spending = { pensions: 365, health: 32, rehab: 9, toMiners: 10, minersBalance: 4, refunds: 1, admin: 6, other: 0 };
  const thousand = <T extends Record<string, number>>(items: T) => Object.fromEntries(Object.entries(items).map(([k, v]) => [k, v * 1000])) as T;
  const books = { income: thousand(income), spending: thousand(spending) };
  return {
    accounts: { year: 2030, rate: 0.2, ...books, reserve: 30_000, monthOwnSpending: finance.monthOwnSpending(books) },
    history: {
      value: { before: 40, now: 40, nowWithoutFloor: 40 },
      catchUp: 1,
      following: false,
      netPay: 39_420, // makes the level 48%
      pay: { last: 50_000, beforeLast: 50_000 },
      rateBefore: 0.2,
      ratio: { before: 0.55, now: 0.55 },
      employeesGrowth: { 2029: 0, 2030: 0 },
      childrenGrowth: { 2028: 0, 2029: 0, 2030: 0 },
    },
    volumes: { from: 2030, contributors: still(1), points: still(1), childrenUnder3: still(1), unemployed: still(1) },
    path: {
      from: 2029, pay: still(0), insuredPay: still(0), prices: still(0), valueAddedTax: still(0),
      health: still(0.146), healthExtra: still(0.03), care: still(0.036), unemployment: still(0.026),
    },
    law: plainLaw,
    rules,
    to: 2036,
    ...change,
  };
}

const sum = (items: object): number => Object.values(items).reduce((total: number, item: number) => total + item, 0);

test("where nothing changes, nothing changes", () => {
  const rows = run(standstill());
  assert.deepEqual(rows.map((r) => r.year), [2030, 2031, 2032, 2033, 2034, 2035, 2036]);
  for (const row of rows) {
    assert.equal(row.value, 40);
    assert.equal(row.accounts.rate, 0.2);
    assert.ok(Math.abs(row.accounts.reserve - 30_000) < 1e-3, `reserve ${row.accounts.reserve}`);
  }
});

test("more pensions raise the rate, and the reserve ends at or above its limit", () => {
  const start = standstill();
  const points = start.volumes.points.map((_, i) => 1.02 ** i);
  const rows = run({ ...start, volumes: { ...start.volumes, points } });
  assert.ok(rows.at(-1)!.accounts.rate > 0.21);
  for (const row of rows.slice(1)) assert.ok(row.reserveMonths >= 0.2 - 1e-9, `${row.year}: ${row.reserveMonths} months`);
});

test("the books balance in every year, with interest and wear of buildings", () => {
  const start = standstill();
  const path = { ...start.path, interest: start.path.pay.map(() => 0.03), fromOtherAssets: start.path.pay.map(() => 0.002) };
  const rows = run({ ...start, path });
  for (const [i, { accounts }] of rows.slice(1).entries()) {
    const before = rows[i]!.accounts.reserve;
    assert.ok(Math.abs(accounts.reserve - before - sum(accounts.income) + sum(accounts.spending) * 0.998) < 0.01);
    assert.ok(Math.abs(accounts.income.interest - (0.03 * (before + accounts.reserve)) / 2) < 0.01);
  }
});

test("it stops with a reason: missing years, nonsense amounts", () => {
  const start = standstill();
  assert.throws(() => run({ ...start, to: 2050 }), /no .* for 20\d\d: the series runs from/);
  assert.throws(() => run({ ...start, path: { ...start.path, pay: start.path.pay.map(() => NaN) } }), /2031: .* is not a number|straight line/);
  const spending = { ...start.accounts.spending, admin: -5 };
  assert.throws(() => run({ ...start, accounts: { ...start.accounts, spending } }), /2031: admin is below zero/);
});

test("a guaranteed level: the budget pays its cost, first by averages of the year, after its end by the last distance", () => {
  const start = standstill();
  const points = start.volumes.points.map((_, i) => 1.03 ** i);
  const pay = start.path.pay.map(() => 0.03);
  const law: PensionLaw = {
    ...plainLaw,
    valueRules: (year) => ({ ...plainLaw.valueRules(year), catchUp: year <= 2033 ? "in full" : "halve rises" }),
    floorLevel: (year) => (year <= 2033 ? 0.48 : undefined),
    federalRefundsFloor: () => true,
  };
  const history = { ...start.history, pay: { last: 50_000, beforeLast: 50_000 / 1.03 }, ratio: { before: 0.534, now: 0.55 }, following: true };
  const rows = run({ ...start, history, volumes: { ...start.volumes, points }, path: { ...start.path, pay, insuredPay: pay }, law });
  const share = ({ accounts: { income, spending } }: YearRow) => income.floorRefund / (spending.pensions + spending.health + spending.toMiners);
  for (const row of rows.slice(1, 4)) assert.equal(row.rule, "floor");
  assert.ok(share(rows[1]!) > 0 && share(rows[1]!) < share(rows[2]!) && share(rows[2]!) < share(rows[3]!));
  const after = rows.slice(4).map(share);
  // The rate rises in the last guaranteed year and lowers the guaranteed value at once, the formula a year later: the distance of 1 July is not the average.
  assert.ok(after[0]! > 0 && Math.abs(after[0]! - share(rows[3]!)) > 1e-6);
  for (const later of after) assert.ok(Math.abs(later - after[0]!) < 1e-12);
  assert.ok(rows[4]!.level < 0.48);
});

/** `usual`, but `special` in one year. */
const yearly = (from: number, usual: number, year: number, special: number) => Array.from({ length: 12 }, (_, i) => (from + i === year ? special : usual));

test("contributors are counted with pay of the national accounts, not with insured pay (section 68 (4) and 69 (2))", () => {
  const start = standstill();
  // One percent less insured pay each, one percent more people: the same contributions and the same average pay, so the same ratio and no rise in 2032.
  const insuredPay = yearly(2029, 0, 2031, -0.01);
  const contributors = start.volumes.contributors.map((_, i) => (i === 0 ? 1 : 1 / 0.99));
  const rows = run({ ...start, path: { ...start.path, insuredPay }, volumes: { ...start.volumes, contributors }, to: 2032 });
  assert.equal(rows.at(-1)!.value, 40);
});

test("payment to the miners' insurance for lost contributors: follows average pay, not insured pay (section 223 (6))", () => {
  const start = standstill();
  const rows = run({ ...start, path: { ...start.path, insuredPay: yearly(2029, 0, 2031, 0.05) }, to: 2031 });
  assert.equal(rows[1]!.accounts.spending.minersBalance / rows[1]!.accounts.rate, 4000 / 0.2);
});

test("the value without the guaranteed level follows section 68 alone: it falls where section 68a keeps the real one", () => {
  const start = standstill();
  const law: PensionLaw = {
    ...plainLaw,
    valueRules: (year) => ({ ...plainLaw.valueRules(year), catchUp: "in full" }),
    floorLevel: () => 0.4,
    federalRefundsFloor: () => true,
  };
  const path = { ...start.path, pay: yearly(2029, 0, 2031, -0.02), insuredPay: yearly(2029, 0, 2031, -0.02) };
  const [, , row] = run({ ...start, path, law, to: 2032 });
  const { income, spending } = row!.accounts;
  assert.equal(row!.value, 40);
  // 39.20 for the second half of the year.
  const share = income.floorRefund / (spending.pensions + spending.health + spending.toMiners);
  assert.ok(Math.abs(share - 0.01) < 1e-4, `${share}`);
});

test("the value stays with the guaranteed level even after a year in which it only did not fall (section 255i)", () => {
  const start = standstill();
  const law: PensionLaw = { ...plainLaw, valueRules: (year) => ({ ...plainLaw.valueRules(year), catchUp: "in full" }), floorLevel: () => 0.48 };
  const pay = start.path.pay.map((_, i) => ({ 2031: -0.02, 2032: 0.01 })[2029 + i] ?? 0);
  const rows = run({ ...start, history: { ...start.history, following: true }, path: { ...start.path, pay, insuredPay: pay }, law, to: 2033 });
  assert.deepEqual(rows.slice(2).map(({ value, rule }) => [value, rule]), [[40, "no cut"], [40, "no cut"]]);
});

test("a law may set net pay and the cuts to make up anew for one year", () => {
  const start = standstill();
  const pay = yearly(2029, 0, 2030, 0.03);
  const valueWith = (byLaw: { catchUpBefore?: number; netPayBefore?: number }, floor?: number) => {
    const law: PensionLaw = { ...plainLaw, setByLaw: (year) => (year === 2031 ? byLaw : {}), floorLevel: () => floor };
    return run({ ...start, path: { ...start.path, pay, insuredPay: pay }, law, to: 2031 })[1]!.value;
  };
  assert.equal(valueWith({}), 41.2);
  assert.equal(valueWith({ catchUpBefore: 0.9 }), 40.6);
  assert.ok(valueWith({ netPayBefore: 41_000 }, 0.48) > 41.6);
});

test("half of the additional health rate counts only from the year the law shares it", () => {
  const start = standstill();
  const rows = run({ ...start, law: { ...plainLaw, healthExtraShared: (year) => year >= 2032 }, to: 2032 });
  const health = rows.map(({ accounts }) => accounts.spending.health);
  assert.ok(Math.abs(health[1]! - 32_000) < 1e-6);
  assert.ok(Math.abs(health[2]! / 32_000 - 0.176 / 0.146) < 1e-12);
});

test("a highest rate: the budget fills the reserve up to its lowest level and carries nothing on (section 287 (2))", () => {
  const start = standstill();
  const points = start.volumes.points.map((_, i) => 1.03 ** i);
  const rows = run({ ...start, volumes: { ...start.volumes, points }, law: { ...plainLaw, rateLimits: () => ({ highest: 0.2 }) }, to: 2034 });
  const [filled, next] = rows.slice(-2);
  for (const row of [filled!, next!]) {
    assert.equal(row.accounts.rate, 0.2);
    assert.ok(Math.abs(row.reserveMonths - 0.2) < 1e-9 && row.accounts.income.federalAdditional > 15_000, `${row.year}: ${row.reserveMonths} months`);
    // Only what is missing in this very year: spending and the reserve explain the amount, last year's payment does not come back.
    const { income, spending, reserve } = row.accounts;
    const before = rows.find(({ year }) => year === row.year - 1)!.accounts.reserve;
    assert.ok(Math.abs(income.federalAdditional - (reserve - before + sum(spending) - sum({ ...income, federalAdditional: 0 }))) < 0.01);
  }
});

test("the lower rate for federal money counts once, and only for a rise above the limit (section 287h)", () => {
  const start = standstill();
  const law: PensionLaw = { ...plainLaw, reserveMonths: () => ({ lowest: 0.3, highest: 1.5 }), firstRise: () => ({ above: 0.186, lowestMonths: 0.2 }) };
  const poor = { ...start.accounts, reserve: 5000 };
  const childrenPerRate = (rate: number) => {
    const accounts = { ...poor, rate };
    const rows = run({ ...start, accounts, history: { ...start.history, rateBefore: rate }, law, to: 2031 });
    return { rate: rows[1]!.accounts.rate, share: rows[1]!.accounts.income.children / 20_000 / (rows[1]!.accounts.rate / rate) };
  };
  const low = childrenPerRate(0.17);
  assert.ok(low.rate > 0.17 && low.rate <= 0.186 && Math.abs(low.share - 1) < 1e-12, `below the limit: ${JSON.stringify(low)}`);
  const first = childrenPerRate(0.186);
  assert.ok(first.rate > 0.186 && first.share < 0.999, `first rise: ${JSON.stringify(first)}`);
  // Above the limit in 2031, back in 2032, above it again in 2033: the second rise is no first one.
  const rateFixed = (year: number) => ({ 2031: 0.19, 2032: 0.186 })[year];
  const rows = run({ ...start, accounts: { ...poor, rate: 0.186 }, law: { ...law, rateFixed }, to: 2033 });
  const [, fixed, back, again] = rows.map(({ accounts }) => accounts);
  assert.deepEqual([fixed!.rate, back!.rate], [0.19, 0.186]);
  assert.ok(again!.rate > 0.186 && Math.abs(again!.income.children / back!.income.children - again!.rate / back!.rate) < 1e-12);
});

test("a cut of the general subsidy comes off the general one, for its year only", () => {
  const start = standstill();
  const cut = (year: number) => (year === 2031 ? -1000 : 0);
  const rows = run({ ...start, law: { ...plainLaw, federalSpecial: cut, federalSpecialGeneral: cut }, to: 2032 });
  assert.deepEqual(rows.map(({ accounts }) => accounts.income.federalGeneral), [60_000, 59_000, 60_000]);
  assert.deepEqual(rows.map(({ accounts }) => accounts.income.federalRaised), [16_000, 16_000, 16_000]);
});

test("contributions of one year only do not stay, and the ratio of the formula does not count them", () => {
  const plain = run(standstill());
  const once = run(standstill({ law: { ...plainLaw, contributionsOnce: (year) => (year === 2032 ? 9_500 : 0) } }));
  const extra = (year: number) => once[year - 2030]!.accounts.income.compulsory - plain[year - 2030]!.accounts.income.compulsory;
  assert.deepEqual([2031, 2032, 2033].map((year) => Math.round(extra(year))), [0, 9_500, 0]);
  assert.deepEqual(once.map((row) => row.value), plain.map((row) => row.value));
});

test("contributions that a law takes away stay away, and nobody is counted as out of work for it", () => {
  const lost = run(standstill({ law: { ...plainLaw, contributionsLost: (year) => (year === 2032 ? -2_000 : 0) } }));
  assert.deepEqual([2031, 2032, 2036].map((year) => Math.round(lost[year - 2030]!.accounts.income.compulsory)), [300_000, 298_000, 298_000]);
  assert.ok(lost.every((row) => row.value === 40));
});

test("a second area that catches up: more pensions, more of the general subsidy where the law says so, the same ratio", () => {
  const start = standstill();
  const index = start.volumes.points.map((_, i) => 1.005 ** i);
  const volumes = { ...start.volumes, points: index, contributors: index, secondArea: { pensions: index, contributions: index, perFirstArea: index } };
  const [plain, follows] = [false, true].map((yes) => run({ ...start, volumes, law: { ...plainLaw, eastSubsidyFollowsPensions: () => yes } }));
  assert.ok(plain!.every((row) => row.value === 40));
  assert.equal(plain![1]!.accounts.income.federalGeneral, 60_000);
  assert.ok(Math.abs(follows![1]!.accounts.income.federalGeneral - 60_300) < 1e-6);
});

test("the level before 2019: value of the whole year, all pay, and only the part of the rates that employees pay in fact", () => {
  const start = standstill();
  // Pay rises by 3% in 2031, the value a year later; insured pay stands still, so the formula of 2033 sees more than all pay.
  const path = { ...start.path, pay: start.path.pay.map((_, i) => (i === 2 ? 0.03 : 0)) };
  const law = { ...plainLaw, levelByFormula: () => false };
  const rows = run({ ...start, path, law, history: { ...start.history, paidOfRates: 0.8 } });
  const [first, second, third] = rows as [YearRow, YearRow, YearRow];
  assert.ok(Math.abs(first.level / second.level - 1.03) < 0.0002);
  assert.ok(Math.abs(third.level / second.level - (1 + third.value / second.value) / 2) < 0.0002);
});

test("pensions in payment that rise less than the value: worked out by hand", () => {
  const start = standstill(), pay = start.path.pay.map((_, i) => (i < 2 ? 0 : 0.03)), path = { ...start.path, pay, insuredPay: pay, valueAddedTax: pay };
  const byStart = Array.from({ length: 5 }, (_, i) => [90 - 10 * i, ...Array<number>(i + 1).fill(10)]);
  const ruled = (rise: (year: number) => number | undefined) => run({ ...start, path, ownRise: { from: 2032, rise, byStart } });
  const plain = run({ ...start, path }), same = ruled(() => undefined), still = ruled(() => 0);
  plain.forEach((row, i) => {
    assert.ok(Math.abs(row.accounts.spending.pensions - same[i]!.accounts.spending.pensions) < 1e-6);
    assert.ok(Math.abs(same[i]!.inPayment! - 1) < 1e-12);
  });
  assert.deepEqual(still.slice(0, 2).map(({ inPayment }) => inPayment), [1, 1]);
  const [before, first, second] = [still[1]!.value, still[2]!.value, still[3]!.value];
  assert.ok(second > first);
  // 2032: nine tenths keep the value of 2031 all year, one tenth starts at the values of the year. 2033: the start of 2032 keeps that of 2032.
  assert.ok(Math.abs(still[2]!.inPayment! - (0.9 * 2 * before + 0.1 * (before + first)) / (before + first)) < 1e-12);
  assert.ok(Math.abs(still[3]!.inPayment! - (0.8 * 2 * before + 0.1 * 2 * first + 0.1 * (first + second)) / (first + second)) < 1e-12);
  assert.ok(still.at(-1)!.accounts.rate < plain.at(-1)!.accounts.rate);
  assert.equal("inPayment" in plain[0]!, false);
});

test("more contributors who were at work before do not raise the federal amount that follows wages", () => {
  const start = standstill(), more = start.volumes.contributors.map((_, i) => 1 + 0.01 * i), still = start.volumes.contributors;
  const raised = (volumes: Partial<LoopInput["volumes"]>) => run({ ...start, volumes: { ...start.volumes, contributors: more, ...volumes } }).at(-1)!.accounts;
  assert.ok(raised({}).income.federalRaised > 16_000 + 100);
  assert.ok(Math.abs(raised({ workers: still }).income.federalRaised - 16_000) < 1e-6);
});
