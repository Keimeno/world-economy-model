// Does the loop say what the government's own calculation says, if both start from the same accounts, pay and volumes? First small cases with a law made up for
// the purpose, then six pension reports from 2019 to 2026. Volumes come from the report's tables, so what is tested is the rate, the value, the level, the
// federal money and how they work on each other, not how many people pay or draw a pension.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { open } from "../../packages/records/index.ts";
import * as finance from "../../rules/de/pension/finance.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import type { ValueInputs, YearRow } from "../../rules/de/pension/types.ts";
import * as value from "../../rules/de/pension/value.ts";
import { type LoopInput, type LoopLaw, run } from "./index.ts";
import { lawExtras, reportCase, type ReportCase } from "./report-case.test-helper.ts";

const rules = { ...value, ...finance };
const ledger = open(fileURLToPath(new URL("../../data/facts/de-pensions", import.meta.url)));

const plainLaw: LoopLaw = {
  knownOn: "2026-01-01",
  valueRules: () => ({ ageingWeight: 0.25, insuredPayCorrection: true, guarantee: "no cut at all", catchUp: "halve rises" }),
  saving: () => 0.04,
  setByLaw: () => ({}),
  floorLevel: () => undefined,
  reserveMonths: () => ({ lowest: 0.2, highest: 1.5 }),
  rateLimits: () => ({}),
  rateFixed: () => undefined,
  federalSpecial: () => 0,
  federalRefundsFloor: () => false,
  retirementAge: () => 804,
  longInsuredAge: () => 780,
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
  const law: LoopLaw = {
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
  const law: LoopLaw = {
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
  const law: LoopLaw = { ...plainLaw, valueRules: (year) => ({ ...plainLaw.valueRules(year), catchUp: "in full" }), floorLevel: () => 0.48 };
  const pay = start.path.pay.map((_, i) => ({ 2031: -0.02, 2032: 0.01 })[2029 + i] ?? 0);
  const rows = run({ ...start, history: { ...start.history, following: true }, path: { ...start.path, pay, insuredPay: pay }, law, to: 2033 });
  assert.deepEqual(rows.slice(2).map(({ value, rule }) => [value, rule]), [[40, "no cut"], [40, "no cut"]]);
});

test("a law may set net pay and the cuts to make up anew for one year", () => {
  const start = standstill();
  const pay = yearly(2029, 0, 2030, 0.03);
  const valueWith = (byLaw: { catchUpBefore?: number; netPayBefore?: number }, floor?: number) => {
    const law: LoopLaw = { ...plainLaw, setByLaw: (year) => (year === 2031 ? byLaw : {}), floorLevel: () => floor };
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
  const law: LoopLaw = { ...plainLaw, reserveMonths: () => ({ lowest: 0.3, highest: 1.5 }), firstRise: { above: 0.186, lowestMonths: 0.2 } };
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

/** The law of the day with the bills the report counts, and what PensionLaw does not carry. */
const lawOf = ({ published }: ReportCase): LoopLaw => ({ ...lawKnownOn(published, { withBills: true }), ...lawExtras(published) });
const federalOf = ({ accounts: { income } }: YearRow) => income.federalGeneral + income.federalAdditional + income.federalRaised;

for (const year of [2019, 2021, 2022, 2023, 2025, 2026]) {
  test(`the report of ${year}: rate, level, value and federal money of every year`, () => {
    const input = reportCase(ledger, year);
    const rows = run({ ...input, law: lawOf(input), rules });
    assert.equal(input.expected.length, 14);
    for (const expected of input.expected) {
      const row = rows.find((r) => r.year === expected.year)!;
      within(row.accounts.rate, expected.rate!, 0.002, `rate ${row.year}`);
      within(row.level, expected.level!, 0.003, `level ${row.year}`);
      within(row.value / expected.value!, 1, 0.004, `value ${row.year}`);
      within(federalOf(row) / expected.federal!, 1, 0.015, `federal money ${row.year}`);
    }
  });
}

// The helper works volumes out of money and never looks at the ageing factor, which the reports print. Until 2021 it swings with the preliminary average pay.
test("the ageing factor of every year as the reports print it", () => {
  for (const [year, allowed] of [[2019, 0.002], [2020, 0.002], [2021, 0.002], [2022, 0.0006], [2023, 0.0006], [2025, 0.0006], [2026, 0.0006]] as const) {
    const input = reportCase(ledger, year);
    const factors = new Map<number, number>();
    const pensionValue = (inputs: ValueInputs) => {
      const result = value.pensionValue(inputs);
      factors.set(inputs.year, result.ageingFactor);
      return result;
    };
    run({ ...input, law: lawOf(input), rules: { ...rules, pensionValue } });
    const printed = ledger.from(`rvb-${year}`).filter((f) => f.figure === "ageing_factor" && f.year > year);
    assert.equal(printed.length, 14);
    for (const f of printed) within(factors.get(f.year)!, f.value, allowed, `ageing factor ${f.year} in the report of ${year}`);
  }
});

test("the report of 2026: what the guaranteed level costs", () => {
  const input = reportCase(ledger, 2026);
  const rows = run({ ...input, law: lawOf(input), rules });
  const printed = ledger.from("rvb-2026").filter((f) => f.figure === "income_floor_refund" && f.year > 2026);
  assert.equal(printed.length, 14);
  for (const { year, value: amount } of printed) {
    const refund = rows.find((r) => r.year === year)!.accounts.income.floorRefund;
    // One cent of the pension value moves the refund by 100 million, and from 2029 on we are up to four cents off.
    within(refund / amount, 1, year <= 2028 ? 0.002 : 0.02, `refund ${year}`);
  }
});

// Volumes were worked out from the middle calculation. These two were not used for anything, so they show whether the loop reacts to pay as the report does.
for (const [report, variant, change] of [[2025, "pay-low", -0.01], [2025, "pay-high", 0.01], [2026, "pay-low", -0.01], [2026, "pay-high", 0.01]] as const) {
  test(`the report of ${report} with other pay (${variant}), volumes unchanged`, () => {
    const input = reportCase(ledger, report);
    const shifted = (growth: readonly number[]) => growth.map((g, i) => (input.path.from + i > report ? g + change : g));
    const { pay, insuredPay, valueAddedTax } = input.path;
    const path = { ...input.path, pay: shifted(pay), insuredPay: shifted(insuredPay), valueAddedTax: shifted(valueAddedTax) };
    const rows = run({ ...input, path, law: lawOf(input), rules });
    const figures = ledger.from(`rvb-${report}`).filter((f) => f.variant === `${variant}/work-middle`);
    for (const row of rows.slice(1)) {
      const printed = (figure: string) => figures.find((f) => f.figure === figure && f.year === row.year)!.value;
      within(row.accounts.rate, printed("contribution_rate"), 0.002, `rate ${row.year}`);
      within(row.level, printed("level_before_tax"), 0.003, `level ${row.year}`);
      within(row.value / printed("pension_value"), 1, 0.005, `value ${row.year}`);
    }
  });
}

/** Rates and levels are printed in tenths of a point: the last bit of a binary number is not a miss. */
function within(is: number, should: number, tolerance: number, what: string): void {
  assert.ok(Math.abs(is - should) <= tolerance + 1e-9, `${what}: ${is.toFixed(4)} instead of ${should.toFixed(4)}`);
}
