import assert from "node:assert/strict";
import { test } from "node:test";
import { moneyOf, pointsOf } from "../../blocks/tax-money/index.ts";
import { familyTax } from "../../rules/de/tax/children.ts";
import { incomeTax, tariffFrom, cornersOf } from "../../rules/de/tax/tariff.ts";
import { classesOf, moneyLawOf } from "./tax-money-facts.ts";
import { CHOICE, fromForm, lawWith, moneyBetween, moneyBy, openSources, taxMoney, taxpayersOf, totalOf } from "./tax-money.ts";

const sources = openSources(), { facts } = sources, near = (a: number, b: number, share: number) => Math.abs(a / b - 1) <= share;
const YEARS = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022];

test("the classes of every statistic add up to its printed totals", () => {
  for (const year of YEARS) for (const table of ["alone", "couple"]) {
    const rows = facts.from(`lest-${year}`).filter((f) => f.year === year && f.variant.startsWith(`${table} `));
    for (const [figure, ofFigure] of Map.groupBy(rows, (f) => f.figure)) {
      const total = ofFigure.find((f) => f.variant.endsWith("total"))!.value, sum = ofFigure.reduce((soFar, f) => soFar + (f.variant.endsWith("total") ? 0 : f.value), 0);
      // The office leaves out single classes of the relief for single parents where they would show single people.
      assert.ok(Math.abs(sum - total) <= (figure.startsWith("single_parent") ? 100 : 0.05), `${year} ${table} ${figure}: ${sum}, printed ${total}`);
    }
  }
});

test("both tables together give the main lines that the newest statistic prints for all years", () => {
  for (const year of YEARS.filter((y) => y >= 2014)) for (const figure of ["taxable_income", "child_allowances", "tax_due"]) {
    const printed = facts.known(figure, year, { place: "DE", world: "2026-12-26", variant: "all taxpayers", doc: "lest-2022" })!.value;
    const sum = facts.from(`lest-${year}`).filter((f) => f.year === year && f.figure === figure && /^(alone|couple) total$/.test(f.variant)).reduce((s, f) => s + f.value, 0);
    assert.ok(near(sum, printed, 0.004), `${year} ${figure}: ${sum}, printed ${printed}`); // taxpayers with an income of exactly 0 are missing in the tables
  }
});

test("the curve on the classes gives the statistic's own income tax to within 2%", () => {
  for (const year of [2018, 2019, 2020, 2021, 2022]) {
    const { tax } = moneyLawOf(facts, year), classes = classesOf(facts, year), printed = classes.reduce((sum, c) => sum + c.curveTax!, 0);
    const ours = classes.reduce((sum, c) => sum + moneyOf(pointsOf(c, CHOICE.spread, CHOICE.steps), (income) => incomeTax(tax, income, c.table === "couple")), 0);
    assert.ok(near(ours, printed, 0.02), `${year}: ${ours / printed - 1}`);
  }
});

test("the corners of earlier years give the amount that the law prints for the zone of the top rate", () => {
  for (const { year, value } of facts.series("curve_taken_off_top", { place: "DE", world: "2026-12-26" })) {
    const [, takenOff] = tariffFrom(cornersOf(moneyLawOf(facts, year).tax)).zone4;
    assert.ok(Math.abs(takenOff - value) < 1, `${year}: ${takenOff}, printed ${value}`); // the rate of 23.97% is rounded
  }
});

test("by hand: one point more on the highest rate, incomes of 2022", () => {
  // One percent of what lies above 277,825 euros for one person and 555,650 for a couple. All of them are in the classes from there on.
  const from = 277_825, persons = (c: { table: string }) => (c.table === "couple" ? 2 : 1), high = classesOf(facts, 2022).filter((c) => c.from >= from * persons(c));
  assert.equal(high.filter((c) => c.table === "alone").reduce((sum, c) => sum + c.count, 0), 72_882); // the office prints this number in its text
  const byHand = high.reduce((sum, c) => sum + 0.01 * (c.sum - c.count * from * persons(c)), 0) / 1e6;
  const people = taxpayersOf(sources, 2022, 2022), law = moneyLawOf(facts, 2022);
  const more = { ...law, tax: { ...law.tax, ...tariffFrom({ ...cornersOf(law.tax), highestRate: 0.46 }) } };
  const [curve] = moneyBetween(people, law, more);
  assert.ok(near(curve!.incomeTax, byHand, 0.02), `${curve!.incomeTax}, by hand ${byHand}`); // allowances for children bring a few back under the limit
});

test("by hand: 10 euros more child benefit cost 120 euros for each child, less what parents with the allowances give back", () => {
  const people = taxpayersOf(sources, 2025), law = lawWith([], 2025), [, children] = moneyBetween(people, law, { ...law, childBenefit: law.childBenefit + 10 });
  assert.ok(near(children!.childBenefit, (-17_929_000 * 120) / 1e6, 1e-9));
  assert.ok(children!.incomeTax > 0 && children!.incomeTax < -children!.childBenefit / 2);
});

test("a family pays what rules/de/tax/children.ts says", () => {
  const law = moneyLawOf(facts, 2025), { tax } = law, point = [{ income: 98_765, count: 1e6 }];
  const people = { ...taxpayersOf(sources, 2025), deducting: [], children: 0, families: [{ couple: true, children: 2, reduced: 0, points: point }] };
  const benefits = { childAllowance: law.childAllowance / 2, childCareAllowance: 0, singleParentTaxRelief: 0, singleParentTaxReliefEachMore: 0, childBenefit: law.childBenefit };
  const family = familyTax(tax, benefits, { taxableIncome: 98_765, children: 2, parents: "couple", singleParent: false }), money = moneyBy(people, law);
  assert.ok(Math.abs(money.incomeTax - (family.incomeTax - family.reliefBeyondBenefit)) < 1e-6);
  assert.ok(Math.abs(money.surcharge - family.solidarity) < 1e-6);
});

const CHANGES = [
  { lever: "basic_allowance", to: 13_000 }, { lever: "top_rate", to: 0.43 }, { lever: "work_expenses", to: 1300 }, { lever: "child_tax_allowance", to: 9700 },
  { lever: "child_benefit_each_child", to: 260 }, { lever: "single_parent_tax_relief", to: 4300 }, { lever: "solidarity_rate", to: 0.05 },
  { lever: "capital_income_tax_rate", to: 0.3 },
];
test("the parts add up to the whole, in any order of the changes, and what is not counted is named", () => {
  const people = taxpayersOf(sources, 2025), answer = taxMoney(CHANGES, { law: 2025, people }), turned = taxMoney(CHANGES.toReversed(), { law: 2025, people });
  const whole = totalOf(moneyBy(people, lawWith(CHANGES.slice(0, 7), 2025))) - totalOf(moneyBy(people, lawWith([], 2025)));
  const elsewhere = answer.parts.find(({ part }) => part === "surcharge on companies and capital income")!.total;
  assert.ok(Math.abs(answer.total - whole - elsewhere) < 1e-6);
  assert.ok(near(elsewhere, -0.005 * (31_850 + 24_200 + 39_000), 1e-9)); // half a point on three taxes, in millions
  assert.ok(Math.abs(answer.total - turned.total) < 1e-6);
  assert.deepEqual(answer.notCounted.map(({ lever }) => lever), ["capital_income_tax_rate"]);
});

test("no change, no money; more tax is plus and less is minus", () => {
  const people = taxpayersOf(sources, 2025), total = (lever: string, to: number | "none") => taxMoney([{ lever, to }], { law: 2025, people }).total;
  assert.equal(taxMoney([], { law: 2025, people }).total, 0);
  for (const [lever, up] of [["top_rate", 0.43], ["highest_rate", 0.46], ["second_zone_rate", 0.25], ["lowest_income_tax_rate", 0.15], ["solidarity_rate", 0.06]] as const)
    assert.ok(total(lever, up) > 0, lever);
  for (const [lever, less] of [["basic_allowance", 12_200], ["second_zone_from", 18_000], ["top_rate_from", 70_000], ["highest_rate_from", 300_000], ["solidarity_rate", "none"],
    ["solidarity_free_tax", 21_000], ["work_expenses", 1500], ["child_tax_allowance", 10_000], ["child_benefit_each_child", 260], ["single_parent_tax_relief", 5000]] as const)
    assert.ok(total(lever, less) < 0, lever);
});

test("a further step of the rate adds to the rate before it, and the form of the programmes is turned into that", () => {
  const people = taxpayersOf(sources, 2025), form = [{ lever: "extra_rate_from", to: 300_000 }, { lever: "extra_rate", to: 0.48 },
    { lever: "extra_rate_from_2", to: 1_000_000 }, { lever: "extra_rate_2", to: 0.5 }];
  const added = fromForm(form, 2025);
  assert.deepEqual(added.map(({ to }) => to), [300_000, 0.03, 1_000_000, 0.02]);
  const both = taxMoney(added, { law: 2025, people }).total, first = taxMoney(added.slice(0, 2), { law: 2025, people }).total;
  assert.ok(both > first && first > 0);
  // The same as moving the highest rate itself, for incomes above both starts.
  const moved = taxMoney([{ lever: "highest_rate", to: 0.48 }], { law: 2025, people }).total, step = taxMoney([{ lever: "extra_rate_from", to: 277_825 }, { lever: "extra_rate", to: 0.03 }],
    { law: 2025, people }).total;
  assert.ok(near(step, moved, 1e-3), `${step}, ${moved}`);
});

test("steps above one million euros follow Pareto's rule in the open classes, to within 5% up to two million", () => {
  // Each open class by the formula: from the mean follows the power, from the power what lies above any income.
  const people = taxpayersOf(sources, 2022, 2022), open = classesOf(facts, 2022).filter(({ to }) => to === Infinity);
  const above = (from: number) => open.reduce((all, c) => {
    const persons = c.table === "couple" ? 2 : 1, mean = c.sum / c.count, power = mean / (mean - c.from);
    return all + (c.count * persons * (c.from / persons / from) ** power * from) / (power - 1);
  }, 0);
  for (const from of [1_000_000, 2_000_000]) {
    const step = [{ lever: "extra_rate_from", to: from }, { lever: "extra_rate", to: 0.01 }], formula = (0.01 * above(from)) / 1e6;
    const { incomeTax } = taxMoney(step, { law: 2025, people }).parts[0]!;
    assert.ok(near(incomeTax, formula, 0.05), `${from}: ${incomeTax}, by the formula ${formula}`);
  }
});
