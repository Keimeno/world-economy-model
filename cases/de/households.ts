// What a change of tax, child or benefit law does to households: what they have left by today's law and with the changes, everything else as it was.
// The second calculator behind the format of questions/README.md, next to the one for pensions in what-if.ts. Rules: rules/de/tax/ and rules/de/benefits/.
import { yearOf, type CheckedChange, type Question } from "../../packages/questions/index.ts";
import { draws, pair, rangeOf, type Draw, type Model, type Range } from "../../packages/runner/index.ts";
import { householdIncome, type Household, type HouseholdIncome } from "../../rules/de/benefits/household.ts";
import type { HouseholdLaw } from "../../rules/de/benefits/law.ts";
import { familyTax } from "../../rules/de/tax/children.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { pensionTaxableShare } from "../../rules/de/tax/law.ts";
import { solidaritySurcharge } from "../../rules/de/tax/tariff.ts";
import { lawFor, plannedBenefits, unitsOf, type PlannedBenefits } from "./levers/benefits.ts";
import { LEVERS } from "./levers/index.ts";
import { JULY } from "./levers/steps.ts";
import { plannedLaw, type PlannedLaw } from "./levers/tax.ts";
import type { Setting } from "./levers/types.ts";
import { leftOut, readingInputs, settingOn, withChanges, type Grade } from "./what-if.ts";

/** A household in the words of the studies. Pay is in euros a year; rent, heating and pensions are in euros a month. */
export type Home = {
  readonly adults: 1 | 2;
  readonly pay: number;
  /** Of the partner. */
  readonly secondPay?: number;
  readonly ages?: readonly number[];
  readonly rent?: number;
  readonly heating?: number;
  readonly rentLevel?: number;
  /** One entry for each adult past the pension age. */
  readonly pensions?: readonly { readonly amount: number; readonly since: number }[];
};

/** Rent, heating and rent level that the ZEW study of 2025 gives to people without children (data/facts/zew-2025). */
const ALONE = { rent: 430, heating: 80, rentLevel: 3 }, TWO = { rent: 530, heating: 100, rentLevel: 3 };
/** The households on the page of a question: from the ZEW study, without children and with too much pay for any benefit. */
export const HOMES: readonly Home[] = [
  ...[40_000, 60_000, 80_000, 120_000].map((pay) => ({ adults: 1, pay, ...ALONE }) as const),
  ...[60_000, 80_000, 120_000, 180_000].map((pay) => ({ adults: 2, pay, ...TWO }) as const),
];

export function typeOf({ adults, secondPay = 0, ages = [], pensions = [] }: Home): string {
  const who = adults === 2 ? "couple" : ages.length > 0 ? "single parent" : "single";
  const earns = pensions.length > 0 ? "with a pension" : adults === 1 ? "" : secondPay > 0 ? "two earners" : "one earner";
  return [who, earns, ages.length > 0 ? `${ages.length} ${ages.length === 1 ? "child" : "children"}` : ""].filter(Boolean).join(", ");
}

export function householdOf({ adults, pay, secondPay = 0, ages = [], rent = 0, heating = 0, rentLevel = 1, pensions = [] }: Home): Household {
  const grownUps = [pay, secondPay].slice(0, adults).map((amount, i) => ({ pay: amount / 12, ...(pensions[i] ? { pension: pensions[i] } : {}) }));
  return { adults: grownUps as unknown as Household["adults"], children: ages.map((age) => ({ age })), rent, heating, rentLevel };
}

// --- Taxes, contributions and benefits of one household ---

/** Everything that a household gets and pays in a month, with the payment to everybody that a question may bring. */
export type MonthlyIncome = HouseholdIncome & { readonly paymentPerPerson: number };

/** The law of one year with everything a question changes in it. */
export type PlannedRules = { readonly taxes: PlannedLaw; readonly benefits: PlannedBenefits };
export const plannedRules = (setting: Setting, year: number): PlannedRules =>
  ({ taxes: plannedLaw(setting.households, year), benefits: plannedBenefits(setting, year) });

export function monthOf({ taxes, benefits }: PlannedRules, household: Household): MonthlyIncome {
  const law = lawFor(taxes.law, benefits, household), before = householdIncome(law, household);
  const income = taxes.step.rate === 0 ? before : withExtraStep(law, taxes.step, unitsOf(household, benefits.splitWeight), household, before);
  // The payment does not count as income for any benefit.
  const paymentPerPerson = ((household.adults.length + household.children.length) * taxes.paymentPerPerson) / 12;
  return { ...income, paymentPerPerson, disposable: income.disposable + paymentPerPerson, afterHousing: income.afterHousing + paymentPerPerson };
}

/**
 * The curve of the law has no room for one more step, so its tax is added here, also where the tax office compares child benefit and allowances.
 * The step lies above the top rate, far beyond the income up to which benefits are paid. So benefits stay as they were.
 */
function withExtraStep(law: HouseholdLaw, step: PlannedLaw["step"], units: number, household: Household, income: HouseholdIncome): HouseholdIncome {
  const { adults, children } = household, couple = adults.length === 2, { tax, benefits } = law, halves = couple ? 2 : 1;
  const relief = couple || children.length === 0 ? 0 : benefits.singleParentTaxRelief + (children.length - 1) * benefits.singleParentTaxReliefEachMore;
  const taxable = Math.max(0, taxableIncomeOf(law, household) - relief), allowance = halves * (benefits.childAllowance + benefits.childCareAllowance);
  const extra = (count: number) => units * step.rate * Math.max(0, Math.min((taxable - count * allowance) / units, step.to) - step.from);
  if (extra(0) === 0) return income;
  const parents = couple ? "couple" : "one parent, half the allowances";
  const usual = familyTax(tax, benefits, { taxableIncome: taxable, children: children.length, parents, singleParent: false });
  const withAllowances = usual.incomeTax - total(usual.worthOfAllowances) + extra(children.length);
  const gains = usual.worthOfAllowances.map((worth, child) => worth + extra(child) - extra(child + 1) - (12 * benefits.childBenefit * halves) / 2);
  const more = extra(0) / 12, solidarity = solidaritySurcharge(tax, withAllowances, couple) / 12;
  const childTaxRelief = total(gains.map((gain) => Math.max(0, gain))) / 12;
  const net = income.net - more - (solidarity - income.solidarity), change = net - income.net + childTaxRelief - income.childTaxRelief;
  return { ...income, incomeTax: income.incomeTax + more, solidarity, childTaxRelief, net, disposable: income.disposable + change,
    afterHousing: income.afterHousing + change };
}

/** The adults as the tax code sees them, in euros a year. Pay of a small job (Minijob) is free of tax and contributions. */
export const taxedPeople = ({ tax }: HouseholdLaw, { adults, children, saxony = false }: Household): Person[] =>
  adults.map(({ pay, pension, age, childless = children.length === 0 }): Person => ({
    salary: pay > tax.minijobLimitMonthly ? 12 * pay : 0, monthlyPay: pay, pension: 12 * (pension?.amount ?? 0), childless, saxony,
    pensionTaxableShare: pension ? pensionTaxableShare(pension.since) : 0, childrenUnder25: children.length, ...(age === undefined ? {} : { age }),
  }));

/** Taxable income a year before anything for children. */
function taxableIncomeOf(law: HouseholdLaw, household: Household): number {
  const people = taxedPeople(law, household), paid = people.some(({ salary, pension }) => salary + pension > 0);
  return paid ? householdTaxes(law.tax, people as unknown as [Person] | [Person, Person]).taxableIncome : 0;
}

const total = (amounts: readonly number[]): number => amounts.reduce((sum, amount) => sum + amount, 0);

/** Taxes alone, a year, for employees without children: a second way to the same number, for the tests. */
export function incomeOf({ law, step, paymentPerPerson }: PlannedLaw, { adults, pay }: Home): number {
  const employee = (salary: number): Person => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true });
  const couple = adults === 2, taxes = householdTaxes(law, couple ? [employee(pay), employee(0)] : [employee(pay)]);
  // As in the rest of the curve a couple pays twice the tax on half of its income.
  const extra = adults * step.rate * Math.max(0, Math.min(taxes.taxableIncome / adults, step.to) - step.from);
  const surcharge = extra === 0 ? taxes.solidarity : solidaritySurcharge(law, taxes.incomeTax + extra, couple);
  return taxes.takeHome - extra + taxes.solidarity - surcharge + adults * paymentPerPerson;
}

// --- The answer to a question ---

export type HomeOutcome = {
  readonly home: Home;
  readonly year: number;
  /** Euros a year. */
  readonly before: number;
  readonly after: number;
  readonly change: number;
  /** Ranges of the change, only if the question holds readings: nothing else is uncertain here. */
  readonly ranges?: { readonly apart: Range; readonly together: Range };
};
export type HouseholdAnswer = {
  readonly question: Question;
  /** The year whose law and contributions are the starting point, and whose euros these are. */
  readonly lawOf: number;
  readonly outcomes: readonly HomeOutcome[];
  readonly notes: readonly string[];
  readonly notCounted: readonly string[];
  readonly grades: readonly Grade[];
  /** The lowest of the grades. */
  readonly grade: Grade["mark"];
};
/** One household by the law the question starts from and with its changes. `ranges` are of the change of what is left, euros a month. */
export type HouseholdOutcome = Pick<HomeOutcome, "year" | "ranges"> &
  { readonly household: Household; readonly before: MonthlyIncome; readonly after: MonthlyIncome };
export type DrawOptions = { readonly draws: number; readonly seed: number };

/** Any household, for every year in which something new holds. Outcomes of a year stand together, in the order of the households. */
export function outcomesFor(question: Question, households: readonly Household[], { draws: n, seed }: DrawOptions): HouseholdOutcome[] {
  const { known, until } = question, changes = householdChanges(question), setting = settingOn(known), years = yearsOf(changes, until);
  const inputs = readingInputs(changes), names = Object.keys(inputs), middle: Draw = (name) => (inputs[name]!.input as Range).middle;
  const cases = years.flatMap((year) => households.map((household, i) => ({ key: `${year} ${i}`, year, household })));
  const months = (plan: readonly CheckedChange[], draw: Draw): Record<string, MonthlyIncome> => {
    const changed = withChanges(setting, plan, draw), rules = new Map(years.map((year) => [year, plannedRules(changed, year)]));
    return Object.fromEntries(cases.map(({ key, year, household }) => [key, monthOf(rules.get(year)!, household)]));
  };
  const model: Model<readonly CheckedChange[]> = (plan, draw) =>
    Object.fromEntries(Object.entries(months(plan, draw)).map(([key, { disposable }]) => [key, disposable]));
  const rangesOf = (together: boolean) => {
    const themes = { "readings": Object.fromEntries(names.map((name) => [name, 1 as const])) };
    return pair(model, [], changes, draws(Object.fromEntries(names.map((name) => [name, inputs[name]!.input])), { seed, n, together, themes }));
  };
  const drawn = names.length > 0 ? { apart: rangesOf(false), together: rangesOf(true) } : undefined;
  const [before, after] = [months([], middle), months(changes, middle)];
  return cases.map(({ key, year, household }) => {
    const ranges = drawn && { apart: rangeOf(drawn.apart[key]!.change), together: rangeOf(drawn.together[key]!.change) };
    return { household, year, before: before[key]!, after: after[key]!, ...(ranges ? { ranges } : {}) };
  });
}

/** The answer as a page shows it, in euros a year. Without `homes` it shows employees without children who get no benefit. */
export function answerHouseholds(question: Question, options: DrawOptions, homes: readonly Home[] = HOMES): HouseholdAnswer {
  const changes = householdChanges(question), inYear = ({ low, middle, high }: Range): Range => ({ low: 12 * low, middle: 12 * middle, high: 12 * high });
  const outcomes = outcomesFor(question, homes.map(householdOf), options).map(({ year, before, after, ranges }, i): HomeOutcome => {
    const [now, then] = [12 * before.disposable, 12 * after.disposable], home = homes[i % homes.length]!;
    return { home, year, before: now, after: then, change: then - now,
      ...(ranges ? { ranges: { apart: inYear(ranges.apart), together: inYear(ranges.together) } } : {}) };
  });
  const grades = gradesOf(changes), grade = (["weak", "fair", "good"] as const).find((mark) => grades.some((part) => part.mark === mark))!;
  const notCounted = [...leftOut(question.id), ...(homes === HOMES ? [ELSEWHERE] : []), ...NOT_COUNTED];
  return { question, lawOf: yearOf(question.known), outcomes, notes: notesOf(changes), notCounted, grades, grade };
}

/** The changes that this calculator can follow: taxes, children and benefits. */
export const householdChanges = ({ changes }: Question): CheckedChange[] => changes.filter(({ lever }) => LEVERS.get(lever)!.part === "households");
export const notesOf = (changes: readonly CheckedChange[]): string[] =>
  [...new Set([STANDS_STILL, ...changes.flatMap(({ lever }) => LEVERS.get(lever)!.notes)])];

/** The years in which something new holds for the first time or in full, up to the last year of the question. */
function yearsOf(changes: readonly CheckedChange[], until: number): number[] {
  const taxYear = (day: string) => yearOf(day) + (day.slice(5) > JULY ? 1 : 0);
  const years = [...new Set(changes.flatMap(({ starts, fullFrom }) => [taxYear(starts), taxYear(fullFrom)]))].filter((year) => year <= until);
  return years.length > 0 ? years.sort((a, b) => a - b) : [until];
}

const STANDS_STILL = "Pay, contributions and every amount that the question does not name stay as in the year whose law is the starting point, later too.";
const ELSEWHERE = "Benefits: they are worked out, but no household on this page gets any. For low pay, children, single parents, two earners or a pension ask "
  + "for one household: node views/household.ts '<household>' <question file>. All 25 households of the ZEW study are in views/HOUSEHOLDS.md.";
export const NOT_COUNTED: readonly string[] = [
  "Civil servants, the self-employed, people without work who get unemployment benefit, parental benefit, student aid, and savings that shut out a benefit.",
  "Taxes on interest, wealth, inheritance and consumption, church tax, and the minimum wage.",
  "Who pays for the change, and how work, pay, rents and prices react to it.",
];

function gradesOf(changes: readonly CheckedChange[]): Grade[] {
  const vague = changes.filter(({ reading }) => reading).map(({ lever }) => lever), assumed = changes.filter(({ source }) => source.startsWith("assumption"));
  const fit: Grade = vague.length > 0
    ? { part: "fit", mark: "weak", why: `The text is vague about ${vague.join(", ")}. Until a person has decided the reading, this grade stays the lowest.` }
    : { part: "fit", mark: "fair", why: "Tax, contributions and the main benefits are complete. How people react is missing."
      + (assumed.length > 0 ? ` Our own assumption: ${assumed.map(({ lever }) => lever.replaceAll("_", " ")).join(", ")}.` : "") };
  return [
    { part: "data", mark: "good", why: "Every amount of the law with its official source." },
    { part: "checks", mark: "fair", why: EXAM },
    { part: "replays", mark: "fair", why: "Nothing is forecast here, so nothing can be replayed. How people react to a tax has not been tested." },
    fit,
  ];
}
/** zew.test.ts holds these numbers against the exam itself. */
export const EXAM = "The law gives official examples to the euro. For the seven programmes of 2025 we compared 175 results with those of ZEW: "
  + "128 lie within 25 euros a year. One of five household types passes, couples without children, and only with two readings of ours.";
