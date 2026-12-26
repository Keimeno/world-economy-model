// What a change of the income tax or the solidarity surcharge brings or costs the state in a full year if nobody works, earns or marries differently.
// Taxpayers come from the income tax statistics by class of taxable income (data/facts/de-income-tax/), carried on to the year asked for with the growth of
// pay and jobs. Laws come from the levers of a question. How it was chosen and tested: replays/tax-laws/. All money in million euros a year.
// SIGN, here and everywhere in this file: plus is more money for the state, minus is less.
import {
  carried, deductionChange, inOrder, moneyOf, pointsOf, type Deduction, type Point, type Spread,
} from "../../blocks/tax-money/index.ts";
import type { Value } from "../../packages/questions/index.ts";
import type { Ledger } from "../../packages/records/index.ts";
import { cornersOf, incomeTax, solidaritySurcharge } from "../../rules/de/tax/tariff.ts";
import { plannedBenefits } from "./levers/benefits.ts";
import { LEVERS } from "./levers/index.ts";
import type { PensionLever as NotedLever } from "./levers/steps.ts";
import { plannedLaw, taxLever } from "./levers/tax.ts";
import type { Change, Setting } from "./levers/types.ts";
import {
  childrenWithBenefit, classesOf, expensesOf, growthBetween, moneyLawOf, openGrowth, openTaxFacts, otherTaxesWithSurcharge, TABLES,
  type Expenses, type MoneyLaw, type PayClass, type Step, type TaxClass,
} from "./tax-money-facts.ts";
import { settingOn } from "./what-if.ts";

const MILLION = 10 ** 6, MONTHS = 12;

// --- What was chosen on laws passed up to 2020 (replays/tax-laws/README.md) ---

export type Choice = {
  readonly spread: Spread;
  /** Points for each part of a class. */
  readonly steps: number;
  /** How incomes and people are carried on. */
  readonly growth: "pay and jobs" | "pay only";
};
export const CHOICE: Choice = { spread: "two flat parts", steps: 12, growth: "pay and jobs" };
/** The newest statistic. */
export const NEWEST = 2022;
/** The statistics by class print single parents, reductions of the tax and employment since this year, work expenses since the second one. */
const DETAILS_SINCE = 2018, EXPENSES_SINCE = 2021;

// --- The taxpayers of a year ---

type Group = { readonly couple: boolean; readonly points: readonly Point[]; /** Share of the tax that reductions take away. */ readonly reduced: number };
/** `points` hold the taxable income before the allowances for `children`, a number with a fraction because it is an average. */
type Family = Group & { readonly children: number };
/** Everybody again, with the share who are single parents and the employees among them (more than one for couples). */
type Deducting = Group & { readonly singleParents: number; readonly employees: number; readonly work: Deduction };
export type Taxpayers = {
  readonly year: number;
  readonly statistic: number;
  readonly families: readonly Family[];
  readonly deducting: readonly Deducting[];
  /** Relief for one child that is already taken off in the statistic. */
  readonly reliefBefore: number;
  readonly children: number;
  /** Tax on dividends, interest and company profits, on which the surcharge is due from the first euro. */
  readonly otherTaxes: number;
};

export type Sources = { readonly facts: Ledger; readonly growth: Ledger };
export const openSources = (): Sources => ({ facts: openTaxFacts(), growth: openGrowth() });

/** The taxpayers of the statistic of one year with the incomes of another one. */
export function taxpayersOf({ facts, growth }: Sources, year: number, statistic = NEWEST, choice = CHOICE): Taxpayers {
  const details = Math.max(statistic, DETAILS_SINCE), expenseYear = Math.max(statistic, EXPENSES_SINCE);
  const grown = (from: number) => {
    const { pay, jobs } = growthBetween(growth, from, year);
    return { income: pay, people: choice.growth === "pay only" ? 1 : jobs };
  };
  const detailed = classesOf(facts, details), classes = statistic === details ? detailed : classesOf(facts, statistic);
  const expenses = expensesOf(facts, expenseYear, moneyLawOf(facts, expenseYear).tax.employeeLumpSum);
  const cases = (expenses.cases * countOf(detailed)) / countOf(expenseYear === details ? detailed : classesOf(facts, expenseYear));
  const spread = (c: TaxClass, from: number) => carried(pointsOf(c, choice.spread, choice.steps), grown(from));
  const law = moneyLawOf(facts, statistic), lawThen = { ...law, childBenefit: benefitThen(classes, law) };
  return {
    year, statistic, reliefBefore: moneyLawOf(facts, details).singleParentRelief, children: childrenWithBenefit(facts, year),
    otherTaxes: year >= NEWEST ? otherTaxesWithSurcharge(facts, year) : NaN,
    families: TABLES.flatMap((table) =>
      familiesOf(classes.filter((c) => c.table === table), detailed, lawThen, (c) => spread(c, statistic), grown(statistic).income)),
    deducting: withDeductions(detailed, expenses, cases, (c) => spread(c, details), growthBetween(growth, expenseYear, year).pay),
  };
}
const countOf = (classes: readonly TaxClass[]): number => classes.reduce((sum, { count }) => sum + count, 0);

/** Child benefit as the tax office set it against the allowances in that year, with a bonus or a rise in summer. Euros a month for a child. */
function benefitThen(classes: readonly TaxClass[], law: MoneyLaw): number {
  const sum = (get: (c: TaxClass) => number | undefined) => classes.reduce((soFar, c) => soFar + (get(c) ?? 0), 0), added = sum((c) => c.benefitAdded);
  return added === 0 ? law.childBenefit : (added / sum((c) => c.withAllowance * c.allowance)) * (law.childAllowance / MONTHS);
}

/**
 * Splits each class into those who have the tax allowances for children, parents who are better off with child benefit, and all others. The statistic counts
 * only the first kind. How many parents there are below them is taken from the lowest class that lies above the point where the allowances begin to pay.
 */
function familiesOf(classes: readonly TaxClass[], detailed: readonly TaxClass[], law: MoneyLaw, spread: (c: TaxClass) => Point[], grown: number): Family[] {
  const couple = classes[0]!.table === "couple", halves = couple ? 1 : 0.5, each = law.childAllowance * halves;
  const worth = (income: number) => taxOf(law, couple, income + each) - taxOf(law, couple, income);
  const pays = classes.find((c) => c.from > 0 && c.withAllowance > 0 && worth(c.from) > MONTHS * law.childBenefit * halves)!;
  const parents = pays.withAllowance / pays.count, usual = pays.allowance / each;
  return classes.flatMap((c) => {
    const points = spread(c), reduced = reducedLike(c, detailed), having = c.withAllowance / c.count;
    const benefit = c.to <= pays.from ? Math.max(0, parents - having) : 0;
    const part = (share: number, before: number, children: number): Family[] => (share > 0
      ? [{ couple, reduced, children, points: points.map(({ income, count }) => ({ income: income + before * grown, count: count * share })) }] : []);
    return [...part(1 - having - benefit, 0, 0), ...part(benefit, 0, usual), ...part(having, c.allowance, c.allowance / each)];
  });
}

/** Older statistics do not print the reductions by class: the class with the nearest mean income in the first one that does stands in. */
function reducedLike(c: TaxClass, detailed: readonly TaxClass[]): number {
  if (c.reduced !== undefined) return c.reduced;
  const distance = (other: TaxClass) => Math.abs(other.sum / other.count - c.sum / c.count);
  return detailed.filter(({ table }) => table === c.table).reduce((best, other) => (distance(other) < distance(best) ? other : best)).reduced!;
}

/**
 * Work expenses are printed by the pay of one person, not by taxable income. So each class gets the shares that belong to the average pay of its earners.
 * `cases`: people with pay. Those who are not taxed alone belong to couples, which gives the number of earners in a couple.
 */
function withDeductions(classes: readonly TaxClass[], expenses: Expenses, cases: number, spread: (c: TaxClass) => Point[], grown: number): Deducting[] {
  const employed = (table: string) => classes.filter((c) => c.table === table).reduce((sum, c) => sum + c.employed!, 0);
  const earners = { alone: 1, couple: (cases - employed("alone")) / employed("couple") };
  if (!(earners.couple >= 1 && earners.couple <= 2)) throw new Error(`${earners.couple} earners in a couple`);
  return classes.map((c) => {
    const people = c.employed! * earners[c.table], pay = c.employmentIncome! / people + expenses.flat;
    const { flatShare, higherShare, excess } = sharesAt(expenses.classes, pay);
    return { couple: c.table === "couple", points: spread(c), reduced: c.reduced!, singleParents: c.singleParents! / c.count, employees: people / c.count,
      work: { flat: expenses.flat, flatShare, higherShare, excess: excess * grown } };
  });
}

function sharesAt(classes: readonly PayClass[], pay: number): PayClass {
  const next = classes.findIndex((c) => c.pay >= pay);
  if (next <= 0) return classes.at(next)!;
  const [low, high] = [classes[next - 1]!, classes[next]!], way = (pay - low.pay) / (high.pay - low.pay);
  const mix = (get: (c: PayClass) => number) => get(low) + (get(high) - get(low)) * way;
  return { pay, cases: 0, flatShare: mix((c) => c.flatShare), higherShare: mix((c) => c.higherShare), excess: mix((c) => c.excess) };
}

// --- Tax of one taxpayer, and the money of all ---

/** Income tax with further steps of the rate. A couple pays twice the tax on half of its income. */
function taxOf({ tax, steps }: MoneyLaw, couple: boolean, income: number): number {
  const persons = couple ? 2 : 1, each = income / persons;
  return incomeTax(tax, income, couple) + persons * steps.reduce((sum, { from, to, rate }) => sum + rate * Math.max(0, Math.min(each, to) - from), 0);
}
const surchargeOf = ({ tax }: MoneyLaw, couple: boolean, on: number, reduced: number): number => solidaritySurcharge(tax, on * (1 - reduced), couple);

/** Tax and surcharge with a number of children. As in rules/de/tax/children.ts the office compares allowance and child benefit child by child. */
function familyDue(law: MoneyLaw, { couple, reduced }: Group, children: number, income: number): [tax: number, surcharge: number] {
  const halves = couple ? 1 : 0.5, allowance = law.childAllowance * halves, benefit = MONTHS * law.childBenefit * halves;
  const taxes = Array.from({ length: children + 1 }, (_, n) => taxOf(law, couple, Math.max(0, income - n * allowance)));
  const gains = taxes.slice(1).map((tax, i) => Math.max(0, taxes[i]! - tax - benefit));
  return [taxes[0]! - gains.reduce((sum, gain) => sum + gain, 0), surchargeOf(law, couple, taxes[children]!, reduced)];
}

export type Money = { readonly incomeTax: number; readonly surcharge: number; /** Minus what is paid out. */ readonly childBenefit: number };
const NOTHING: Money = { incomeTax: 0, surcharge: 0, childBenefit: 0 };
const plus = (a: Money, b: Money, sign = 1): Money =>
  ({ incomeTax: a.incomeTax + sign * b.incomeTax, surcharge: a.surcharge + sign * b.surcharge, childBenefit: a.childBenefit + sign * b.childBenefit });
export const totalOf = ({ incomeTax: tax, surcharge, childBenefit }: Money): number => tax + surcharge + childBenefit;

/** All income tax and the surcharge on it, less child benefit, by one law. */
export function moneyBy(people: Taxpayers, law: MoneyLaw): Money {
  const euros = [...people.families.map((group) => familyMoney(law, group)), ...people.deducting.map((group) => deductionMoney(people, law, group))]
    .reduce((sum, money) => plus(sum, money), NOTHING);
  return { incomeTax: euros.incomeTax / MILLION, surcharge: euros.surcharge / MILLION, childBenefit: (-people.children * MONTHS * law.childBenefit) / MILLION };
}

/** An average of 1.6 children stands for some parents with one and some with two. */
function familyMoney(law: MoneyLaw, group: Family): Money {
  const fewer = Math.floor(group.children), share = group.children - fewer;
  const due = (which: 0 | 1) => (income: number) => (1 - share) * familyDue(law, group, fewer, income)[which]
    + (share > 0 ? share * familyDue(law, group, fewer + 1, income)[which] : 0);
  return { incomeTax: moneyOf(group.points, due(0)), surcharge: moneyOf(group.points, due(1)), childBenefit: 0 };
}

/** What it changes that deductions are not those of the statistic: relief for single parents and the flat deduction for work expenses. */
function deductionMoney({ reliefBefore }: Taxpayers, law: MoneyLaw, group: Deducting): Money {
  const { couple, reduced, points, singleParents, employees, work } = group, move = deductionChange(work, law.tax.employeeLumpSum);
  const off: readonly (readonly [share: number, more: number])[] = [
    [singleParents, law.singleParentRelief - reliefBefore], [employees * work.flatShare, move.flat], [employees * work.higherShare, move.higher],
  ];
  const due = (income: number): readonly [number, number] => {
    const tax = taxOf(law, couple, Math.max(0, income));
    return [tax, surchargeOf(law, couple, tax, reduced)];
  };
  const moved = off.filter(([share, more]) => share > 0 && more !== 0);
  const change = (which: 0 | 1) => (income: number) => moved.reduce((sum, [share, more]) => sum + share * (due(income - more)[which] - due(income)[which]), 0);
  return { incomeTax: moneyOf(points, change(0)), surcharge: moneyOf(points, change(1)), childBenefit: 0 };
}

// --- The change of a law, part by part ---

export const PARTS = ["curve", "children", "single parents", "work expenses", "surcharge"] as const;
export type PartName = (typeof PARTS)[number];
/** Each part of a new law on top of those before it. */
const TAKEN: Readonly<Record<PartName, (now: MoneyLaw, then: MoneyLaw) => MoneyLaw>> = {
  "curve": (now, then) => ({ ...now, steps: then.steps, tax: { ...then.tax, employeeLumpSum: now.tax.employeeLumpSum, solidarityRate: now.tax.solidarityRate,
    solidarityPhaseInRate: now.tax.solidarityPhaseInRate, solidarityExemptionSingle: now.tax.solidarityExemptionSingle,
    solidarityExemptionJoint: now.tax.solidarityExemptionJoint } }),
  "children": (now, { childBenefit, childAllowance }) => ({ ...now, childBenefit, childAllowance }),
  "single parents": (now, { singleParentRelief }) => ({ ...now, singleParentRelief }),
  "work expenses": (now, { tax: { employeeLumpSum } }) => ({ ...now, tax: { ...now.tax, employeeLumpSum } }),
  "surcharge": (_, then) => then,
};

export type MoneyPart = Money & {
  readonly part: PartName | "surcharge on companies and capital income";
  /** Million euros a year, plus is more money for the state. */
  readonly total: number;
};

/** What a new law brings against an old one with the incomes of a year. The parts add up to the whole; the curve's part holds the surcharge on it. */
export function moneyBetween(people: Taxpayers, before: MoneyLaw, after: MoneyLaw): MoneyPart[] {
  let law = before;
  const steps = PARTS.map((name) => ({ name, law: (law = TAKEN[name](law, after)) }));
  const parts = inOrder(before, steps, (one) => moneyBy(people, one), (a, b) => plus(a, b, -1))
    .map(({ name, money }): MoneyPart => ({ part: name, ...money, total: totalOf(money) }));
  const more = after.tax.solidarityRate - before.tax.solidarityRate;
  if (more === 0) return parts;
  const surcharge = (more * people.otherTaxes) / MILLION;
  return [...parts, { part: "surcharge on companies and capital income", ...NOTHING, surcharge, total: surcharge }];
}

// --- Changes in the form of a question ---

/** One change. The fields of a question that are missing here do not matter: everything counts in full and for the whole year. */
export type LawChange = { readonly lever: string; readonly to: Value };

/** Levers of the curve that no question could move so far, because only this calculator needs them. */
const HERE: Readonly<Record<string, NotedLever>> = { lowest_income_tax_rate: taxLever("entryRate") };
const SECOND_STEP: Readonly<Record<string, string>> = { extra_rate_from_2: "extra_rate_from", extra_rate_2: "extra_rate" };
const COUNTED: Readonly<Record<string, PartName>> = {
  basic_allowance: "curve", lowest_income_tax_rate: "curve", second_zone_from: "curve", second_zone_rate: "curve", top_rate_from: "curve", top_rate: "curve",
  highest_rate_from: "curve", highest_rate: "curve", extra_rate_from: "curve", extra_rate: "curve", extra_rate_from_2: "curve", extra_rate_2: "curve",
  child_tax_allowance: "children", child_benefit_each_child: "children", single_parent_tax_relief: "single parents", work_expenses: "work expenses",
  solidarity_rate: "surcharge", solidarity_free_tax: "surcharge",
};
export const COUNTED_LEVERS: readonly string[] = Object.keys(COUNTED);

/** Why the open tables cannot carry a lever. */
const NOT_COUNTED: Readonly<Record<string, string>> = {
  couples_taxed: "The statistic shows the income of a couple together, not how it falls on the two. The finance ministry prints only what joint taxation costs "
    + "as a whole (splitting_effect in data/facts/de-income-tax/).",
  tax_split_weight_child: "The statistic counts children only for parents with the tax allowances, above about 75,000 euros for a couple. "
    + "Below that it does not say how many there are.",
  tax_curve_follows_prices: "A rule for later years. In the year it starts it moves nothing by itself.",
  commuter_allowance_near: "Costs of the way to work are printed by pay, but not by distance, and only for those above the flat deduction.",
  commuter_allowance_far: "Costs of the way to work are printed by pay, but not by distance, and only for those above the flat deduction.",
  childcare_deduction_most: "The statistic does not print the costs of child care.",
  childcare_deduction_share: "The statistic does not print the costs of child care.",
  tax_credit_per_worker: "The statistic counts employees and the self-employed in separate rows that overlap, so nobody knows how many people work in a class.",
  tax_free_pay_after_pension_age: "Pay is not printed by age.",
  overtime_extra_tax_free: "Extra pay for overtime is not in the statistic.",
  capital_income_tax_rate: "Banks withhold most of the tax on capital income without a name, so the statistic holds only a small part of it by income.",
  capital_income_by_curve: "Banks withhold most of the tax on capital income without a name, so the statistic holds only a small part of it by income.",
  saver_allowance: "Income below the allowance is in no statistic.",
};
const ELSEWHERE = "Not a lever of the income tax or the surcharge that this calculator knows.";

export type Answer = {
  /** Million euros in a full year, plus is more money for the state. */
  readonly total: number;
  readonly parts: readonly MoneyPart[];
  readonly lawOf: number;
  readonly incomesOf: number;
  readonly statistic: number;
  readonly notCounted: readonly { readonly lever: string; readonly reason: string }[];
  readonly notes: readonly string[];
};
export type Options = { readonly law: number; readonly incomes?: number; readonly sources?: Sources; readonly people?: Taxpayers };

/** The answer for changes in the form of a question, against the law of the year `law` with the incomes of the year `incomes`. */
export function taxMoney(changes: readonly LawChange[], { law: lawOf, incomes = lawOf, sources = openSources(), people }: Options): Answer {
  const counted = changes.filter(({ lever }) => lever in COUNTED), others = changes.filter(({ lever }) => !(lever in COUNTED));
  const taxpayers = people ?? taxpayersOf(sources, incomes), before = lawWith([], lawOf), after = lawWith(counted, lawOf);
  const parts = moneyBetween(taxpayers, before, after);
  return {
    total: parts.reduce((sum, { total }) => sum + total, 0), parts, lawOf, incomesOf: taxpayers.year, statistic: taxpayers.statistic,
    notCounted: others.map(({ lever }) => ({ lever, reason: NOT_COUNTED[lever] ?? ELSEWHERE })), notes: notesOf(counted, before, after),
  };
}

/** The law of a year with changes, all of them in force from the first day and in full. The code of the levers applies them. */
export function lawWith(changes: readonly LawChange[], year: number): MoneyLaw {
  const day = `${year}-01-01`, start = settingOn(`${year}-12-31`), first = changes.filter(({ lever }) => !(lever in SECOND_STEP));
  const apply = (setting: Setting, list: readonly LawChange[]) => list.reduce((soFar, { lever, to }) => {
    const known = HERE[lever] ?? LEVERS.get(lever);
    if (!known) throw new Error(`no lever is called "${lever}"`);
    const change: Change = { lever, place: "DE", from: known.now(soFar, day), to, starts: day, fullFrom: day };
    return known.apply(soFar, change);
  }, setting);
  const setting = apply(start, first), planned = plannedLaw(setting.households, year), { law } = plannedBenefits(setting, year);
  const second = changes.filter(({ lever }) => lever in SECOND_STEP).map(({ lever, to }) => ({ lever: SECOND_STEP[lever]!, to }));
  const steps: Step[] = [planned.step, ...(second.length > 0 ? [plannedLaw(apply(setting, second).households, year).step] : [])];
  return { tax: planned.law, steps: steps.filter(({ rate }) => rate !== 0), childBenefit: law.childBenefit, singleParentRelief: law.singleParentTaxRelief,
    childAllowance: 2 * (law.childAllowance + law.childCareAllowance) };
}

/**
 * The form of the party programmes writes a further step of the rate as the rate that holds from there; the levers want what it adds to the rate before it.
 * Two steps are `extra_rate_from`, `extra_rate` and the same names with `_2`. A step below the start of the highest rate ends there.
 */
export function fromForm(rows: readonly LawChange[], lawOf: number): LawChange[] {
  const isRate = ({ lever }: LawChange) => lever === "extra_rate" || lever === "extra_rate_2";
  const valueOf = (name: string) => rows.find(({ lever }) => lever === name)?.to;
  const curve = cornersOf(lawWith(rows.filter(({ lever }) => COUNTED[lever] === "curve" && !lever.startsWith("extra_rate")), lawOf).tax);
  const steps = ["", "_2"].flatMap((nth) => {
    const from = valueOf(`extra_rate_from${nth}`), rate = valueOf(`extra_rate${nth}`);
    return typeof from === "number" && typeof rate === "number" ? [{ name: `extra_rate${nth}`, from, rate }] : [];
  }).sort((a, b) => a.from - b.from);
  const top = (from: number) => from < curve.highestRateFrom, added: { from: number; name: string; to: number }[] = [];
  for (const { name, from, rate } of steps) {
    const earlier = added.filter((step) => top(step.from) === top(from)).reduce((sum, step) => sum + step.to, 0);
    const before = (top(from) ? curve.topRate : curve.highestRate) + earlier;
    added.push({ name, from, to: Math.round((rate - before) * 10 ** 9) / 10 ** 9 });
  }
  return rows.map((row) => (isRate(row) ? { ...row, to: added.find(({ name }) => name === row.lever)?.to ?? row.to } : row));
}

function notesOf(changes: readonly LawChange[], before: MoneyLaw, after: MoneyLaw): string[] {
  const has = (part: PartName) => changes.some(({ lever }) => COUNTED[lever] === part);
  return [
    "Nobody works, earns, marries or moves income differently. Every change counts for a whole year and in full.",
    ...(has("children") ? ["Child benefit: what other benefits save or cost because of it is not in the number."] : []),
    ...(after.tax.employeeLumpSum < before.tax.employeeLumpSum
      ? ["A lower flat deduction: the number is the most it can bring, because nobody knows who has expenses below the old amount."] : []),
    ...(after.tax.solidarityRate !== before.tax.solidarityRate
      ? ["The surcharge on dividends, interest and company profits is its rate times the cash receipts of these taxes in that year."] : []),
  ];
}
