// The comparison between child benefit and the tax allowances for children, against tables 2.8.2 and 2.8.3 of the finance ministry's tax data.
import { test } from "node:test";
import assert from "node:assert/strict";
import examples from "../benefits/benefits.examples.json" with { type: "json" };
import { householdLaw } from "../benefits/law.ts";
import { familyTax, type FamilyIncome } from "./children.ts";
import { householdTaxes, type Person } from "./household.ts";
import type { TaxLaw } from "./law.ts";

const FAMILIES = ["single parent", "couple with one earner"] as const;
const near = (actual: number, expected: number, tolerance: number, what: string): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} instead of ${expected}`);

/** The table takes all allowances for the single parent, as if the other parent were dead. */
const family = (name: (typeof FAMILIES)[number], children: number, taxableIncome: number): FamilyIncome =>
  name === "single parent" ? { taxableIncome, children, parents: "one parent, all allowances", singleParent: true }
  : { taxableIncome, children, parents: "couple", singleParent: false };

/**
 * Taxable income as the tax return finds it. The wage tax differs in three ways: it takes the reduced rate of health insurance instead of 4% off
 * the contribution, and a couple with one earner gets the lump sum for special expenses and the cap for other insurance only once.
 */
function taxableIncome(tax: TaxLaw, name: (typeof FAMILIES)[number], gross: number, children: number): number {
  const { sickPayShare } = examples.taxReturn, count = name === "single parent" ? 1 : 2;
  const person: Person = { salary: gross, monthlyPay: gross / 12, pension: 0, childless: false, childrenUnder25: children, pensionTaxableShare: 0 };
  const { pension, unemployment, health, care } = householdTaxes(tax, [person]).contributions[0]!;
  const healthAndCare = (1 - sickPayShare) * health + care;
  const insurance = pension + Math.max(healthAndCare, Math.min(count * tax.otherInsuranceCap, healthAndCare + unemployment));
  return Math.max(0, gross - tax.employeeLumpSum - count * tax.specialExpensesLumpSum - insurance);
}

for (const [year, table] of [[2025, examples.childTaxRelief2025], [2026, examples.childTaxRelief2026]] as const)
test(`child benefit, extra relief and surcharge of 48 families with one and two children in ${year}, within 2 euros a year`, () => {
  const { tax, benefits } = householdLaw(`${year}-01-01`);
  const perChild = 12 * benefits.childBenefit;
  for (const name of FAMILIES) {
    const rows = table[name];
    assert.equal(rows.length, 24);
    for (const row of rows) {
      const gross = row[0]!;
      for (const children of [1, 2]) {
        const [benefit, support, lessSurcharge, extra, total] = row.slice(children === 1 ? 1 : 6);
        const income = family(name, children, taxableIncome(tax, name, gross, children));
        const result = familyTax(tax, benefits, income);
        const without = familyTax(tax, { ...benefits, childAllowance: 0, childCareAllowance: 0 }, income);
        const what = `${name}, ${children} children, ${gross} euros`;
        assert.equal(children * perChild, benefit);
        near(result.worthOfAllowances.reduce((sum, worth) => sum + Math.max(0, perChild - worth), 0), support!, 2, `${what}, support`);
        near(without.solidarity - result.solidarity, lessSurcharge!, 2, `${what}, surcharge`);
        near(result.reliefBeyondBenefit, extra!, 2, `${what}, extra relief`);
        near(children * perChild + result.reliefBeyondBenefit + without.solidarity - result.solidarity, total!, 2, `${what}, total`);
      }
    }
  }
});

test("taxable income from which the allowances are better for good, to the euro, and the gross pay that leads to it", () => {
  for (const year of [2024, 2025, 2026] as const) {
    const { tax, benefits } = householdLaw(`${year}-01-01`);
    for (const name of FAMILIES) {
      for (const children of [1, 2]) {
        const relief = name === "single parent" ? benefits.singleParentTaxRelief + (children - 1) * benefits.singleParentTaxReliefEachMore : 0;
        const allBetter = (taxable: number) => familyTax(tax, benefits, family(name, children, taxable + relief)).childrenWithAllowance === children;
        const last = Array.from({ length: 60_000 }, (_, i) => 100_000 - i).find((taxable) => !allBetter(taxable))!;
        const [gross, taxable] = examples.allowancesPayFrom[year][name].slice(children === 1 ? 0 : 2) as [number, number];
        near(last + 1, taxable, 0, `${year}, ${name}, ${children} children`);
        near(taxableIncome(tax, name, gross, children) - relief, taxable, 1, `${year}, ${name}, ${children} children, from gross pay`);
      }
    }
  }
});

test("a parent alone with half the allowances counts half of child benefit", () => {
  const { tax, benefits } = householdLaw("2026-01-01");
  const at = (parents: FamilyIncome["parents"]) => familyTax(tax, benefits, { taxableIncome: 200_000, children: 1, parents, singleParent: true });
  const [half, all] = [at("one parent, half the allowances"), at("one parent, all allowances")];
  assert.equal(half.childrenWithAllowance, 1);
  near(2 * half.reliefBeyondBenefit, all.reliefBeyondBenefit, 2, "half of the relief");
  assert.throws(() => familyTax(tax, benefits, { taxableIncome: 0, children: 0, parents: "one parent, all allowances", singleParent: true }), /single parents/);
  assert.throws(() => familyTax(tax, benefits, { taxableIncome: 0, children: 1.5, parents: "couple", singleParent: false }), /number of children/);
});
