// Does the loop say what the government's own calculation says, if both start from the same accounts, pay and volumes? Here the reports that are met in every
// single year; replays/de-pensions/REPRODUCE.md has all 22 and says why the others are not.
// Volumes come from the report's tables, so what is tested is the rate, the value, the level, the federal money and how they work on each other, not how many
// people pay or draw a pension.
import assert from "node:assert/strict";
import { test } from "node:test";
import { run } from "../../blocks/pension-money/index.ts";
import type { ValueInputs, YearRow } from "../../rules/de/pension/types.ts";
import { openLedger } from "./facts.ts";
import { reportCase, rules } from "./report.ts";

const ledger = openLedger();
const federalOf = ({ accounts: { income } }: YearRow) => income.federalGeneral + income.federalAdditional + income.federalRaised;

for (const year of [2010, 2012, 2013, 2017, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]) {
  test(`the report of ${year}: rate, level, value and federal money of every year`, () => {
    const input = reportCase(ledger, year);
    const rows = run({ ...input, rules });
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

// Volumes are worked out of money, and the ageing factor that the reports print is never looked at. The report of 2024 prints none.
test("the ageing factor of every year as the reports print it", () => {
  for (const year of [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2025, 2026]) {
    const allowed = year < 2019 ? 0.0025 : year < 2022 ? 0.0012 : 0.0006;
    const input = reportCase(ledger, year);
    const factors = new Map<number, number>();
    const pensionValue = (inputs: ValueInputs) => {
      const result = rules.pensionValue(inputs);
      factors.set(inputs.year, result.ageingFactor);
      return result;
    };
    run({ ...input, rules: { ...rules, pensionValue } });
    const printed = ledger.from(`rvb-${year}`).filter((f) => f.figure === "ageing_factor" && f.year > year);
    assert.equal(printed.length, 14);
    for (const f of printed) within(factors.get(f.year)!, f.value, allowed, `ageing factor ${f.year} in the report of ${year}`);
  }
});

test("the report of 2026: what the guaranteed level costs", () => {
  const input = reportCase(ledger, 2026);
  const rows = run({ ...input, rules });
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
    const rows = run({ ...input, path, rules });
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
