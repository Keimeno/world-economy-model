// Published results first (sources in tax.examples.json), then what must hold for any figures. Random households are in households.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import examples from "./tax.examples.json" with { type: "json" };
import data from "./law.json" with { type: "json" };
import { householdTaxes, type Person } from "./household.ts";
import { pensionTaxableShare, taxLaw, type TaxLaw } from "./law.ts";
import { cornersOf, incomeTax, tariffFrom } from "./tariff.ts";

const near = (actual: number, expected: number, tolerance: number, what = ""): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} instead of ${expected}`);
const employee = (salary: number): Person => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 });
const pensioner = (pension: number, share: number): Person => ({ salary: 0, pension, pensionTaxableShare: share, childless: false, age: 70 });
const withOneEarner = (adults: number, pay: number): readonly [Person] | readonly [Person, Person] =>
  adults === 2 ? [employee(pay), employee(0)] : [employee(pay)];

test("wage tax of 2026: the finance ministry's own table, to the euro", () => {
  const law = taxLaw(2026);
  for (const [pay, single, couple] of examples.wageTax2026.rows as [number, number, number][]) {
    assert.equal(householdTaxes(law, [employee(pay)]).incomeTax, single, `single, ${pay}`);
    assert.equal(householdTaxes(law, withOneEarner(2, pay)).incomeTax, couple, `couple, ${pay}`);
  }
});

test("tax-free pensions of 2026: no tax at the ministry's limit, tax soon above it", () => {
  // The ministry's table leaves out the extra contribution of the health insurers.
  const law = { ...taxLaw(2026), healthExtraRate: 0 };
  for (const [start, share, pension, taxed] of examples.taxFreePensions2026.rows as [number, number, number, number][]) {
    assert.equal(pensionTaxableShare(start), share);
    assert.equal(householdTaxes(law, [pensioner(pension, taxed / pension)]).incomeTax, 0, `started ${start}`);
    assert.ok(householdTaxes(law, [pensioner(pension + 20, (taxed + 20) / (pension + 20))]).incomeTax > 0, `started ${start}, 20 euros more`);
  }
});

test("five party programmes of 2025: 3 euros a year from ZEW on average, never more than 50", () => {
  const today = taxLaw(2024);
  const { households, programmes } = examples.zew2025;
  const misses = programmes.flatMap(({ name, corners, law, paymentPerPerson, extraStep, results }) => {
    const plan: TaxLaw = { ...today, ...tariffFrom({ ...cornersOf(today), ...corners }), ...law };
    return households.flatMap(({ adults, pay }, i) => pay.map((salary, j) => {
      const people = withOneEarner(adults, salary);
      const { takeHome, taxableIncome } = householdTaxes(plan, people);
      const extraTax = extraStep ? adults * Math.max(0, taxableIncome / adults - extraStep.from) * extraStep.rate : 0;
      const change = takeHome - extraTax + adults * paymentPerPerson - householdTaxes(today, people).takeHome;
      const miss = Math.abs(change - results[i]![j]!);
      assert.ok(miss < 50, `${name}, ${adults} adults, ${salary}: ${change} instead of ${results[i]![j]}`);
      return miss;
    }));
  });
  assert.equal(misses.length, 40);
  const average = misses.reduce((a, b) => a + b) / misses.length;
  assert.ok(average < 3, `average miss ${average}`);
});

test("the cap of 1,900 euros: below it unemployment insurance comes off income, above it no longer", () => {
  const law = taxLaw(2024);
  const cutBy = (salary: number): number => {
    const withoutRoom = householdTaxes({ ...law, otherInsuranceCap: 0 }, [employee(salary)]).taxableIncome;
    return withoutRoom - householdTaxes(law, [employee(salary)]).taxableIncome;
  };
  near(cutBy(15_000), 15_000 * 0.013, 0.001);
  assert.equal(cutBy(25_000), 0);
});

test("a curve drawn from its corners is the printed one, and impossible brackets are refused", () => {
  for (const year of [2024, 2025, 2026, 2027]) {
    const law = taxLaw(year);
    const drawn = tariffFrom(cornersOf(law));
    for (let income = 0; income < 400_000; income += 997) near(incomeTax(drawn, income, false), incomeTax(law, income, false), 1, `${year}, ${income}`);
  }
  const corners = cornersOf(taxLaw(2024));
  const refused = (change: Partial<typeof corners>, reason: RegExp): void => assert.throws(() => tariffFrom({ ...corners, ...change }), reason);
  refused({ secondZoneFrom: 70_000 }, /the top rate begins at 66,760 euros, below the start of the second zone at 70,000 euros/);
  refused({ basicAllowance: 20_000 }, /the second zone begins at 17,005 euros/);
  refused({ highestRateFrom: 60_000 }, /the highest rate begins/);
  refused({ basicAllowance: -1 }, /taxed income begins at -1/);
  refused({ topRate: 42 }, /42 is not a share/);
  refused({ topRateFrom: NaN }, /impossible tax brackets/);
  // Corners on the same spot are a jump in the rate, not a contradiction.
  assert.ok(Number.isFinite(incomeTax(tariffFrom({ ...corners, secondZoneFrom: corners.topRateFrom }), 90_000, false)));
});

test("years without law and households without income are refused", () => {
  assert.throws(() => taxLaw(2023), /no German tax law for 2023/);
  assert.throws(() => taxLaw(2028), /no German tax law for 2028/);
  assert.throws(() => householdTaxes(taxLaw(2026), [employee(0)]), /nobody in this household/);
});

test("law.json: every figure names a listed source and says how it moves on", () => {
  for (const [name, { about, unit, moves, steps }] of Object.entries(data.figures)) {
    assert.ok(about && unit, name);
    assert.ok(["with pay", "by decision", "not at all"].includes(moves), `${name} moves ${moves}`);
    assert.equal(steps[0]!.from, data.years.first, name);
    for (const { source } of steps) assert.ok(source in data.sources, `${name}: ${source} is not listed`);
  }
});
