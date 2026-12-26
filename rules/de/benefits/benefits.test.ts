// The benefit rules against published results, to the cent or to the euro as they are printed.
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "./law.json" with { type: "json" };
import examples from "./benefits.examples.json" with { type: "json" };
import {
  basicSupport, countedIncomeOfAdult, cutForBreach, earnedIncomeAllowance, needOfAdults, singleParentShare, standardNeedOfChild,
  type NeedyAdult, type NeedyHousehold,
} from "./basic-support.ts";
import { childSupplement, maintenanceAdvance, reduction, type SupplementFamily } from "./child-supplement.ts";
import { housingBenefit, type HousingCase } from "./housing-benefit.ts";
import { benefitLaw, householdLaw, type BenefitLaw } from "./law.ts";
import { wholeEuros } from "./money.ts";
import { oldAgeSupport, type OldPerson } from "./old-age-support.ts";

const near = (actual: number, expected: number, what: string, tolerance = 0.0051): void =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${what}: ${actual} instead of ${expected}`);
const lawOf = (year: number): BenefitLaw =>
  year === 2023 ? { ...benefitLaw("2024-01-01"), standardNeeds: examples.standardNeeds2023.value } : benefitLaw(`${year}-01-01`);
const nobody: NeedyAdult = { grossPay: 0, netPay: 0, otherIncome: 0 };
const adults = (count: number, first: NeedyAdult = nobody) => [first, ...Array(count - 1).fill(nobody)] as unknown as NeedyHousehold["adults"];
const now = benefitLaw("2026-07-01");

test("the part of pay that is not counted", () => {
  for (const [doc, page, gross, parent, free] of examples.earnedIncomeAllowance.rows as [string, number, number, boolean, number][]) {
    near(earnedIncomeAllowance(now, gross, parent), free, `${doc}, page ${page}, ${gross} euros`);
  }
  for (const [doc, page, grossPay, netPay, counted] of examples.countedPay.rows as [string, number, number, number, number][]) {
    near(countedIncomeOfAdult(now, { grossPay, netPay, otherIncome: 0 }, false).pay, counted, `${doc}, page ${page}, ${grossPay} euros`);
  }
});

test("other income: the lump sum for insurance comes off as far as low pay has not used it up", () => {
  for (const [doc, page, pay, otherIncome, costs, left] of examples.lumpSumLeft.rows as [string, number, number, number, number, number][]) {
    const { other } = countedIncomeOfAdult({ ...now, insuranceLumpSum: costs }, { grossPay: pay, netPay: pay, otherIncome }, false);
    near(otherIncome - other, left, `${doc}, page ${page}`);
  }
  const other = (pay: number) => countedIncomeOfAdult(now, { grossPay: pay, netPay: pay, otherIncome: 200 }, false).other;
  assert.deepEqual([0, 1, 29, 30, 31, 100, 1_000].map(other), [170, 171, 199, 200, 200, 200, 200]);
});

test("needs of a household on basic support", () => {
  for (const [doc, page, year, count, ages, housing, need] of examples.needs.rows as [string, number, number, number, number[], number, number][]) {
    const law = lawOf(year);
    const ofChildren = ages.reduce((sum, age) => sum + standardNeedOfChild(law, age), 0);
    near(needOfAdults(law, count, ages) + ofChildren + housing, need, `${doc}, page ${page}, ${count} with ${ages}`);
  }
  for (const [doc, page, ages, extra] of examples.singleParentNeed.rows as [string, number, number[], number][]) {
    const share = singleParentShare(now, ages);
    near(extra < 1 ? share : needOfAdults(now, 1, ages) - now.standardNeeds[0]!, extra, `${doc}, page ${page}, children of ${ages}`);
  }
});

test("standard needs at every age, and the bonus for children", () => {
  const { singleParent, couple, children, bonusForTwo2024 } = examples.smallAmounts;
  for (const day of ["2024-01-01", "2025-01-01", "2026-01-01", "2027-01-01"]) {
    const law = benefitLaw(day);
    assert.deepEqual([needOfAdults(law, 1, []), needOfAdults(law, 2, [])], [singleParent, couple]);
    for (const [age, need] of children) assert.equal(standardNeedOfChild(law, age!), need, `${day}, child of ${age}`);
    assert.throws(() => standardNeedOfChild(law, 25), /household of its parents/);
  }
  const two = [5, 13].map((age) => ({ age, childBenefit: 250, otherIncome: 0 }));
  assert.equal(basicSupport(benefitLaw("2024-01-01"), { adults: adults(1), children: two, housing: 830 }).childBonus, bonusForTwo2024);
});

test("payments of basic support", () => {
  for (const row of examples.basicSupport.rows as [string, number, number, number, [number, number][], number, number, number, number, number][]) {
    const [doc, page, year, count, children, childBenefit, housing, otherIncome, otherNeeds, payment] = row;
    const kids = children.map(([age, other]) => ({ age, childBenefit, otherIncome: other }));
    const result = basicSupport(lawOf(year), { adults: adults(count, { ...nobody, otherIncome }), children: kids, housing, otherNeeds });
    // The ministry's web page takes the rent as a whole. The orders round the part of every head to cents, as the code does.
    near(result.payment, payment, `${doc}, page ${page}`, doc === "BMAS needs page 2026" ? 0.0151 : undefined);
  }
});

test("a breach of duty costs more since July 2026", () => {
  const cut = (day: string, nth: number) => cutForBreach(benefitLaw(day), 563, nth);
  const before = [[56.3, 1], [112.6, 2], [168.9, 3], [168.9, 3]].map(([perMonth, months]) => ({ perMonth, months }));
  assert.deepEqual([1, 2, 3, 4].map((nth) => cut("2026-06-30", nth)), before);
  for (const nth of [1, 2, 3]) assert.deepEqual(cut("2026-07-01", nth), { perMonth: 168.9, months: 3 });
});

test("basic support in old age, with the allowance after 33 years", () => {
  for (const { doc, page, year, housing, people, payments } of examples.oldAge.rows) {
    const paid = oldAgeSupport(lawOf(year), people as unknown as [OldPerson], housing);
    assert.equal(paid.length, payments.length);
    paid.forEach(({ payment }, i) => near(payment, payments[i]!, `${doc}, page ${page}, person ${i + 1}`));
  }
});

test("housing benefit from gross income and rent, to the euro", () => {
  assert.equal(examples.housingBenefit.rows.length, 21);
  for (const { doc, page, example, countedIncome, payment, ...home } of examples.housingBenefit.rows) {
    // The amounts of 2023 were in force until the end of 2024.
    const { benefits, tax } = householdLaw(doc === "BMWSB 2023" ? "2024-01-01" : "2025-01-01");
    const result = housingBenefit(benefits, tax, home as HousingCase);
    near(result.countedIncome, countedIncome, `${doc}, example ${example} on page ${page}, income`);
    assert.equal(result.payment, payment, `${doc}, example ${example} on page ${page}`);
  }
});

test("housing benefit for 14 people, and for pensioners in Hannover", () => {
  const { benefits, tax } = householdLaw("2025-01-01");
  for (const { doc, page, payment, ...home } of examples.housingBenefitMore.rows) {
    assert.equal(housingBenefit(benefits, tax, home as HousingCase).payment, payment, `${doc}, page ${page}, rent ${home.rent}`);
  }
  const { countedRent } = housingBenefit(benefits, tax, examples.housingBenefitMore.rows[0] as HousingCase);
  near(countedRent, 2018.6, "rent of 14 people: the amounts for 12 count");
});

test("housing benefit ends at the income that Munich prints, for 1 to 6 people", () => {
  const { rows, rentLevel } = examples.housingIncomeLimits2025;
  for (const day of ["2025-01-01", "2026-12-31"]) {
    const { benefits, tax } = householdLaw(day);
    for (const [size, limit, pension, pay] of rows as [number, number, number | null, number][]) {
      const home = (first: object): HousingCase => ({ people: [first, ...Array(size - 1).fill({})], rent: 5_000, rentLevel });
      const paid = (income: number) => housingBenefit(benefits, tax, home({ other: income })).payment;
      assert.ok(paid(limit) >= benefits.housingLeastPayment && paid(limit + 1) === 0, `${day}, ${size} people: ${paid(limit)}, ${paid(limit + 1)}`);
      const incomeOf = (first: object) => housingBenefit(benefits, tax, home(first)).countedIncome;
      if (pension !== null) assert.ok(Math.abs(incomeOf({ pension, paysHealthInsurance: true }) - limit) < 1, `${size} people, pension`);
      assert.ok(Math.abs(incomeOf({ pay, paysIncomeTax: true, paysHealthInsurance: true, paysPensionInsurance: true }) - limit) < 1, `${size} people, pay`);
    }
  }
});

test("housing benefit is never more than the rent that counts: from 2027 the act says so for every home, before only above 12 people", () => {
  const paid = (day: string, size: number, rent: number) => {
    const { benefits, tax } = householdLaw(day);
    return housingBenefit(benefits, tax, { people: Array(size).fill({}), rent, rentLevel: 1 });
  };
  for (let size = 1; size <= 15; size += 1) {
    for (let rent = 0; rent <= 2_000; rent += 20) {
      const [before, after] = [paid("2026-12-31", size, rent), paid("2027-01-01", size, rent)];
      assert.ok(after.payment <= after.countedRent && (size <= 12 || before.payment <= before.countedRent), `${size} people, rent ${rent}`);
      assert.equal(after.payment, Math.min(before.payment, Math.floor(after.countedRent)), `${size} people, rent ${rent}`);
    }
  }
  assert.deepEqual([paid("2026-12-31", 12, 200).payment, paid("2027-01-01", 12, 200).payment].map((payment) => payment > 618), [true, false]);
});

test("tables of housing benefit: printed sums of 2027, and the same growth in every cell from 2024 to 2025", () => {
  const [before, after, last] = ["2024-01-01", "2025-01-01", "2027-01-01"].map(benefitLaw) as [BenefitLaw, BenefitLaw, BenefitLaw];
  const { rents, prices } = examples.riseOf2025;
  const rows = [...last.rentCeilings, last.rentCeilingEachMore], climate = [...last.climatePart, last.climatePartEachMore];
  examples.highestRentWithClimatePart2027.rows.forEach((printed, i) =>
    printed.forEach((total, j) => near(rows[i]![j]! + climate[i]!, total, `row ${i}, level ${j + 1}`)));
  const same = ["rentCeilings", "rentCeilingEachMore", "housingA", "housingB", "housingC", "leastRent", "leastIncome", "housingEachAbove12"] as const;
  for (const name of same) assert.deepEqual(last[name], after[name], `${name}: the rise of 2027 was skipped`);
  for (const name of ["climatePart", "climatePartEachMore", "housingA"] as const) assert.deepEqual(last[name], before[name], name);
  for (const name of ["heatingRelief", "heatingReliefEachMore"] as const) assert.deepEqual(last[name], before[name], name);
  assert.deepEqual(before.rentCeilings.map((row) => row.map((rent) => wholeEuros(rent * rents))), after.rentCeilings);
  assert.deepEqual(before.rentCeilingEachMore.map((rent) => wholeEuros(rent * rents)), after.rentCeilingEachMore);
  assert.deepEqual(before.leastRent.map((rent) => wholeEuros(rent * rents)), after.leastRent);
  assert.deepEqual(before.leastIncome.map((income) => wholeEuros(income * prices)), after.leastIncome);
  assert.equal(wholeEuros(before.housingEachAbove12 * prices), after.housingEachAbove12);
  // b and c are cut after the seventh place, not rounded.
  const places = (x: number) => Math.floor(x * 10 ** 7 + 10 ** -6);
  assert.deepEqual(before.housingB.map((b) => places(b / rents)), after.housingB.map(places));
  assert.deepEqual(before.housingC.map((c) => places(c / prices)), after.housingC.map(places));
});

test("housing benefit of 2027: same amounts as 2026, but less than 15 euros is not paid", () => {
  const pay = (day: string, income: number) => {
    const { benefits, tax } = householdLaw(day);
    return housingBenefit(benefits, tax, { people: [{ other: income }], rent: 400, rentLevel: 3 }).payment;
  };
  let least = Infinity;
  for (let income = 0; income < 2_000; income += 1) {
    const [before, after] = [pay("2026-12-31", income), pay("2027-01-01", income)];
    assert.equal(after, before < 15 ? 0 : before, `income ${income}`);
    if (before > 0) least = Math.min(least, before);
  }
  assert.equal(least, 10);
});

/** Net pay is worked back from the counted amount that is printed. The gross pay only has to be high enough for the full allowance. */
const earner = ([pay, other]: readonly number[]): NeedyAdult => ({
  ...(pay! > 0 ? { grossPay: 3000, netPay: pay! + earnedIncomeAllowance(now, 3000, true) } : nobody), otherIncome: other!,
});

test("child supplement from the income of parents and children", () => {
  for (const { doc, page, countedOfAdults, children, housing, payment, ...rest } of examples.childSupplement.rows) {
    const family = { adults: countedOfAdults.map(earner), children: children.map(([age, otherIncome]) => ({ age, otherIncome })), housing };
    const result = childSupplement(now, family as unknown as SupplementFamily);
    assert.equal(result.payment, payment, `${doc}, page ${page}`);
    if ("needOfParents" in rest) near(result.needOfParents, rest.needOfParents as number, `${doc}, page ${page}, need of the parents`);
  }
  for (const [doc, page, ...step] of examples.childSupplementSteps.rows as [string, number, ...number[]][]) {
    const [needOfParents, countedPay, countedOther, before, after] = step as [number, number, number, number, number];
    near(before - reduction(now, { needOfParents, countedPay, countedOther }), after, `${doc}, page ${page}`);
  }
});

test("the part of the housing costs of the parents, and how the supplement is shared between children", () => {
  for (const [doc, page, housing, others, part] of examples.housingOfParents.rows as [string, number, number, number, number][]) {
    const children = [{ age: 8, otherIncome: 0 }, { age: 10, otherIncome: 0 }, ...Array(others).fill({ age: 17, otherIncome: 5_000 })];
    near(childSupplement(now, { adults: adults(2), children, housing }).needOfParents - 1_012, part, `${doc}, page ${page}`);
  }
  // DA-KiZ 2026, page 58: 504 euros, of them 231.34 for the child with income of its own and 272.65 for the other.
  const family = { adults: [earner([1538, 0]), nobody] as const, children: [{ age: 8, otherIncome: 100 }, { age: 5, otherIncome: 0 }], housing: 600 };
  const { payment, ofChildren } = childSupplement(now, family);
  assert.equal(payment, 504);
  assert.deepEqual(ofChildren.map(wholeEuros), [231, 273]);
});

test("a child that can live on 45% of its income gets no supplement, and child benefit it does not need counts for the parent", () => {
  type Row = [string, number, number, number, number, boolean, number | null];
  for (const [doc, page, age, otherIncome, housing, counts, left] of examples.childOnItsOwn.rows as Row[]) {
    const family = { adults: [earner([700, 0])] as const, children: [{ age, otherIncome }], housing };
    const result = childSupplement(now, family as unknown as SupplementFamily);
    assert.equal(result.payment > 0, counts, `${doc}, page ${page}, income ${otherIncome}`);
    if (left !== null) near(result.countedOther, left, `${doc}, page ${page}, child benefit for the parent`);
  }
});

test("the three families of the leaflet: needs covered, not covered, covered but for 31 euros", () => {
  const children = [11, 16].map((age) => ({ age, childBenefit: 259, otherIncome: 0 }));
  const missing = (examples.needsCovered.rows as [string, number, number, number, number, boolean][]).map(([doc, page, , pay, housingPaid, covered]) => {
    const family = { adults: [earner([pay, 0]), nobody] as const, children, housing: 900 };
    const left = basicSupport(now, family).payment - housingPaid - childSupplement(now, family).payment;
    assert.equal(left <= 0, covered, `${doc}, page ${page}`);
    return left;
  });
  near(missing[2]!, 31, "the third family");
  assert.ok(missing[2]! <= now.supplementGap && missing[1]! > now.supplementGap);
});

test("the child supplement asks for a least income: 900 euros gross for couples, 600 for single parents", () => {
  const children = [{ age: 8, otherIncome: 0 }], housing = 700;
  const paid = (count: 1 | 2, grossPay: number) =>
    childSupplement(now, { adults: adults(count, { grossPay, netPay: grossPay, otherIncome: 0 }), children, housing }).payment;
  assert.deepEqual([paid(2, 899), paid(2, 900), paid(1, 599), paid(1, 600)], [0, 297, 0, 297]);
  assert.deepEqual(["2024-01-01", "2025-01-01", "2026-01-01"].map((day) => benefitLaw(day).childSupplement), [292, 297, 297]); // DA-KiZ 2026, page 31
  assert.equal(now.supplementGap, 100); // leaflet of 2026, page 12
});

test("the part of the housing costs that counts for parents follows one ratio between the needs of adults and of a child", () => {
  for (const parts of [now.supplementHousingSingle, now.supplementHousingCouple]) {
    const fits = (ratio: number) => parts.every((part, i) => Math.round(100 / (1 + (i + 1) * ratio)) === Math.round(100 * part));
    assert.ok(Array.from({ length: 4_000 }, (_, i) => i / 10_000).some(fits), `${parts}`);
  }
});

test("housing benefit leaves free 1,200 euros a year of a child's own pay, and part of the pension after 33 years", () => {
  const { benefits, tax } = householdLaw("2026-01-01");
  const income = (person: object) => housingBenefit(benefits, tax, { people: [person], rent: 400, rentLevel: 3 }).countedIncome;
  near(income({ other: 250, childWithPay: true }), 150, "pay of a child");
  near(income({ pension: 308.5, insured33Years: true }), 300 - (100 + 0.3 * 208.5), "pension");
});

test("the highest child supplement of 2027 follows from the subsistence minimum", () => {
  const { subsistenceMinimum, schoolAndActivities, bonus } = examples.childSupplement2027;
  const law = benefitLaw("2027-01-01");
  assert.equal(wholeEuros((subsistenceMinimum - schoolAndActivities) / 12) - law.childBenefit + bonus, law.childSupplement);
});

test("advance on maintenance", () => {
  for (const [doc, , year, amounts] of examples.maintenanceAdvance.rows as [string, number, number, number[]][]) {
    const law = benefitLaw(`${year}-01-01`);
    assert.deepEqual([0, 5, 6, 11, 12, 17].map((age) => maintenanceAdvance(law, age, 0)), amounts.flatMap((amount) => [amount, amount]), doc);
    assert.equal(maintenanceAdvance(law, 3, 100), amounts[0]! - 100);
    assert.equal(maintenanceAdvance(law, 18, 0), 0);
  }
});

test("law.json: every figure names a listed source and says how it moves on, and its steps are in order", () => {
  for (const [name, { about, unit, moves, steps }] of Object.entries(data.figures)) {
    assert.ok(about && unit, name);
    assert.match(moves, /^(with |by decision$|not at all$)/, name);
    assert.equal(steps[0]!.from, data.days.first, name);
    steps.forEach(({ from }, i) => assert.ok(i === 0 || from > steps[i - 1]!.from, `${name}: ${from}`));
    for (const { source } of steps) assert.ok(source in data.sources, `${name}: ${source} is not listed`);
  }
});

test("days without law and days that do not exist are refused", () => {
  for (const day of ["2023-12-31", "2028-01-01", "2026", "2026-13-01"]) assert.throws(() => benefitLaw(day), /not a day|no German benefit law/);
});
