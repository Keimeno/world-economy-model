// Compares our entries with the pension regulations, which other hands read from other papers, and shows how well three quarters foretell a year.
//   node --test data/facts/de-pensions/extract/pay-now.test.ts
//   node data/facts/de-pensions/extract/pay-now.test.ts show     prints the table
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { open } from "../../../../packages/records/index.ts";

const ledger = open(join(dirname(fileURLToPath(import.meta.url)), ".."));
const look = { place: "DE", world: "2026-12-25" };
const known = (figure: string, about: string | number, doc?: string): number => {
  const found = ledger.known(figure, about, { ...look, doc });
  assert.ok(found, `${figure} ${about} ${doc ?? ""} is missing`);
  return found.value;
};
const years = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

test("contribution rates are those the regulations print, and half of their sum is the employee's part", () => {
  for (const y of years(2019, 2026)) {
    let sum = known("contribution_rate", y);
    for (const rate of ["health_rate", "health_extra_rate", "care_rate", "unemployment_insurance_rate"]) {
      const ours = known(rate, y, `contributions-${y}`);
      assert.equal(ours, known(rate, y, `rwb-${y}`), `${rate} ${y}`);
      sum += ours;
    }
    assert.ok(Math.abs(sum / 2 - known("social_contribution_employee", y)) < 1e-9, `employee's part ${y}`);
  }
});

test("every rate has a value for every year", () => {
  for (const y of years(1996, 2027)) for (const rate of ["health_rate", "care_rate", "unemployment_insurance_rate"]) known(rate, y);
  for (const y of years(2015, 2027)) known("health_extra_rate", y);
});

test("four quarters add up to the year, and pay is within 0.3% of the regulation of 2026", () => {
  for (const y of years(2005, 2025)) {
    const sum = ["01", "04", "07", "10"].reduce((s, m) => s + known("gross_pay_quarter", `${y}-${m}-01`), 0);
    assert.ok(Math.abs(sum - known("gross_pay", y)) <= 2, `${y}: ${sum}`);
  }
  for (const [y, figure] of [[2025, "pay_last"], [2024, "pay_before_last_now"]] as const)
    assert.ok(Math.abs(known("pay_per_employee", y) / known(figure, y, "rwb-2026") - 1) < 0.003, String(y));
});

test("the first three quarters come within one point of the year", () => {
  const gaps = years(2006, 2025).map((y) => known("pay_growth_domestic", y) - known("pay_growth_three_quarters", y));
  assert.ok(Math.max(...gaps.map(Math.abs)) < 0.01);
  if (process.argv.includes("show")) {
    const mean = gaps.reduce((a, b) => a + b) / gaps.length;
    years(2006, 2025).forEach((y, i) => console.log(y, known("pay_growth_three_quarters", y), known("pay_growth_domestic", y), gaps[i]?.toFixed(5)));
    console.log("2026", known("pay_growth_three_quarters", 2026), "mean gap", mean.toFixed(5), "typical gap", Math.sqrt(gaps.reduce((s, g) => s + g * g, 0) / gaps.length).toFixed(5));
  }
});
