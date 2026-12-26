// One household: what comes in, every tax, contribution and benefit, what is left, and what a question changes. Euros a month.
//   node views/household.ts '{"adults":2,"pay":[3200,900],"children":[4,9],"rent":900,"heating":120,"rentLevel":4,"year":2027}'
//   node views/household.ts '{"adults":1,"pay":2100,"rent":520,"heating":90}' questions/de/programme-2025-spd.json
//   node views/household.ts '{"adults":1,"pensions":[1250],"pensionSince":2019,"insured33Years":true,"rent":480,"heating":90}'
//   node views/household.ts tables        the tables of views/HOUSEHOLDS.md
import { readFileSync } from "node:fs";
import { householdChanges, NOT_COUNTED, notesOf, outcomesFor, taxedPeople, type HouseholdOutcome, type MonthlyIncome } from "../cases/de/households.ts";
import { read } from "../cases/de/what-if.ts";
import type { Question } from "../packages/questions/index.ts";
import { householdIncome, type Adult, type Household, type HouseholdIncome } from "../rules/de/benefits/household.ts";
import benefitFigures from "../rules/de/benefits/law.json" with { type: "json" };
import { householdLaw, type HouseholdLaw } from "../rules/de/benefits/law.ts";
import { agesFor } from "../rules/de/pension/points.ts";
import { contributionsOf } from "../rules/de/tax/contributions.ts";

const [FIRST, LAST] = [benefitFigures.days.first, benefitFigures.days.last].map((day) => Number(day.slice(0, 4))) as [number, number];
const THIS_YEAR = 2026, RENT_LEVEL = 3, DRAWS = { draws: 200, seed: 1 };
const FIELDS = ["adults", "pay", "children", "maintenance", "rent", "heating", "rentLevel", "year", "pensions", "pensionSince", "insured33Years", "ages",
  "saxony"] as const;

// --- What a person hands in ---

export class NotPossible extends Error {}
const stop = (reason: string): never => {
  throw new NotPossible(reason);
};

/** The household and the year, or every reason why it cannot be worked out. */
export function readHousehold(text: string): { readonly household: Household; readonly year: number } {
  const given = parsed(text), unknown = Object.keys(given).filter((name) => !FIELDS.some((field) => field === name));
  if (unknown.length > 0) stop(`${unknown.join(", ")} is not known. Known are: ${FIELDS.join(", ")}`);
  const { adults, year = THIS_YEAR } = given, rentLevel = given.rentLevel === undefined ? RENT_LEVEL : one(given, "rentLevel");
  if (adults !== 1 && adults !== 2) return stop('"adults" has to be 1 or 2');
  if (!Number.isInteger(year) || (year as number) < FIRST || (year as number) > LAST) stop(`"year" has to be ${FIRST} to ${LAST}: we have no other law`);
  const pay = numbers(given, "pay"), pensions = numbers(given, "pensions"), children = numbers(given, "children"), maintenance = numbers(given, "maintenance");
  const ages = numbers(given, "ages"), since = numbers(given, "pensionSince"), old = pensions.length > 0;
  for (const [name, { length }] of Object.entries({ pay, pensions, ages, pensionSince: since })) {
    if (length > adults) stop(`"${name}" has ${length} entries, but "adults" is ${adults}`);
  }
  if (maintenance.length > children.length) stop(`"maintenance" has ${maintenance.length} entries for ${children.length} children`);
  if (pay.length + pensions.length === 0) stop('"pay" or "pensions" is missing. Without any income write "pay": 0');
  if (!old && (since.length > 0 || yes(given, "insured33Years"))) stop('"pensionSince" and "insured33Years" need "pensions"');
  if (old && since.length === 0) stop('"pensionSince" is missing: the year in which the pension started decides how much of it is taxed');
  if (since.some((start) => !Number.isInteger(start) || start > (year as number))) stop(`"pensionSince" has to be a year up to ${String(year)}`);
  if (old && pensions.length < adults) stop('"pensions" needs one entry for each adult: a pensioner with a partner of working age is not covered');
  for (const age of ages) checkAge(age, year as number, old);
  const people = Array.from({ length: adults }, (_, i): Adult => ({
    pay: pay[i] ?? 0, ...(old ? { pension: { amount: pensions[i]!, since: since[i] ?? since[0]! }, insured33Years: yes(given, "insured33Years") } : {}),
    ...(ages[i] === undefined ? {} : { age: ages[i] }),
  }));
  const household: Household = {
    adults: people as unknown as Household["adults"], children: children.map((age, i) => ({ age, ...(maintenance[i] ? { maintenance: maintenance[i] } : {}) })),
    rent: one(given, "rent"), heating: one(given, "heating"), rentLevel, saxony: yes(given, "saxony"),
  };
  return { household, year: year as number };
}

/** Our rules know people of working age without a pension and people past the regular age with one. Who reaches that age this year may be either. */
function checkAge(age: number, year: number, old: boolean): void {
  if (!old && 12 * age >= agesFor(year - age).regular) stop(`"ages": work past the regular retirement age is not covered, and at ${age} it has passed`);
  if (old && 12 * (age + 1) <= agesFor(year - age - 1).regular) {
    stop(`"ages": a pension before the regular retirement age is not covered, and ${age} is before it`);
  }
}

type Given = Readonly<Record<string, unknown>>;
function parsed(text: string): Given {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Given;
  } catch { /* said below */ }
  return stop(`this is not a household: ${text}. Write it like {"adults":1,"pay":2100,"rent":520,"heating":90}`);
}
function numbers(given: Given, name: string): number[] {
  const value = given[name], list = value === undefined ? [] : Array.isArray(value) ? value : [value];
  if (!list.every((x) => typeof x === "number" && Number.isFinite(x) && x >= 0)) stop(`"${name}" needs numbers from 0 on`);
  return list as number[];
}
function one(given: Given, name: string): number {
  const [value, ...more] = numbers(given, name);
  if (more.length > 0) stop(`"${name}" is one number for the whole household`);
  return value ?? stop(`"${name}" is missing. Without such costs write 0`);
}
const yes = (given: Given, name: string): boolean =>
  given[name] === undefined || typeof given[name] === "boolean" ? given[name] === true : stop(`"${name}" has to be true or false`);

// --- One month, line by line ---

type Part = "Comes in" | "Goes out" | "Left";
/** `apply`: paid only to those who apply for it, with the paragraph that says so. */
type Line = { readonly part: Part; readonly name: string; readonly value: number; readonly apply?: string };

const paidOut = (name: string, value: number, apply: string): Line => ({ part: "Comes in", name, value, apply });
function linesOf(law: HouseholdLaw, household: Household, income: MonthlyIncome): Line[] {
  const { adults } = household, people = taxedPeople(law, household).map((person) => contributionsOf(law.tax, person).paid);
  const insurance = (branch: keyof (typeof people)[number]) => people.reduce((sum, paid) => sum + paid[branch], 0) / 12;
  const gross = adults.flatMap(({ pay, pension }, i): Line[] => {
    const whose = adults.length === 1 ? "" : `, adult ${i + 1}`;
    return [{ part: "Comes in", name: `pay${whose}`, value: pay }, { part: "Comes in", name: `pension${whose}`, value: pension?.amount ?? 0 }];
  });
  return [
    ...gross,
    { part: "Comes in", name: "maintenance from the other parent", value: income.maintenance },
    paidOut("child benefit (Kindergeld)", income.childBenefit, "section 67 EStG"),
    paidOut("advance on maintenance (Unterhaltsvorschuss)", income.maintenanceAdvance, "section 9 UhVorschG"),
    paidOut("housing benefit (Wohngeld)", income.housingBenefit, "section 22 WoGG"),
    paidOut("child supplement (Kinderzuschlag)", income.childSupplement, "section 9 BKGG"),
    income.route === "basic support in old age" ? paidOut("basic support in old age (Grundsicherung im Alter)", income.basicSupport, "section 44 SGB XII")
      : paidOut("basic support (Bürgergeld, since July 2026 Grundsicherungsgeld)", income.basicSupport, "section 37 SGB II"),
    { part: "Comes in", name: "bonus for children on basic support", value: income.childBonus },
    { part: "Comes in", name: "tax allowances for children, back with the tax return", value: income.childTaxRelief },
    { part: "Comes in", name: "payment to everybody", value: income.paymentPerPerson },
    { part: "Goes out", name: "income tax", value: -income.incomeTax },
    { part: "Goes out", name: "solidarity surcharge", value: -income.solidarity },
    { part: "Goes out", name: "pension insurance", value: -insurance("pension") },
    { part: "Goes out", name: "unemployment insurance", value: -insurance("unemployment") },
    { part: "Goes out", name: "health insurance", value: -insurance("health") },
    { part: "Goes out", name: "care insurance", value: -insurance("care") },
    { part: "Left", name: "left in a month", value: income.disposable },
    { part: "Left", name: "left after rent and heating", value: income.afterHousing },
  ];
}

const euros = (x: number): string => (Math.round(x) === 0 ? 0 : Math.round(x)).toLocaleString("en-US");
const change = (x: number): string => (Math.round(x) > 0 ? `+${euros(x)}` : euros(x));
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string => {
  const wide = head.map((_, i) => Math.max(...[head, ...rows].map((cells) => cells[i]!.length)));
  return [head, wide.map((width) => "-".repeat(width)), ...rows]
    .map((cells) => `| ${cells.map((cell, i) => (i === 0 ? cell.padEnd(wide[i]!) : cell.padStart(wide[i]!))).join(" | ")} |`).join("\n");
};

/** The words of the rules, without their technical start. */
function worked<T>(work: () => T): T {
  try {
    return work();
  } catch (error) {
    if (error instanceof Error && /not covered|no part of the housing costs/.test(error.message)) throw new NotPossible(error.message);
    throw error;
  }
}

export const lawOfYear = (year: number): HouseholdLaw => householdLaw(`${year}-07-01`);
const monthBy = (law: HouseholdLaw, household: Household): MonthlyIncome => ({ ...householdIncome(law, household), paymentPerPerson: 0 });
/** What is left of 100 euros more: of the pay of the first adult, or of the pension. */
export function leftOf100(law: HouseholdLaw, household: Household): number {
  const [first, ...others] = household.adults, more = first.pension ? { ...first, pension: { ...first.pension, amount: first.pension.amount + 100 } }
    : { ...first, pay: first.pay + 100 };
  const richer: Household = { ...household, adults: [more, ...others] as unknown as Household["adults"] };
  return householdIncome(law, richer).disposable - householdIncome(law, household).disposable;
}

/** What one household gets, pays and keeps by the law of a year. */
export function monthPage(household: Household, year: number): string {
  const law = lawOfYear(year), income = worked(() => monthBy(law, household)), lines = linesOf(law, household, income).filter(isThere);
  const apply = lines.filter((line) => line.apply), old = household.adults[0].pension !== undefined;
  return [
    `Left in a month: ${euros(income.disposable)} euros, ${euros(income.afterHousing)} after rent and heating.`,
    `By the law of ${year}, as we knew it on 25 December 2026.`,
    table(["", "Euros a month"], lines.map(({ name, value, apply: section }) => [section ? `${name} *` : name, euros(value)])),
    apply.length === 0 ? "No benefit is due." : `* Only on application: ${apply.map(({ name, apply: section }) => `${name}, ${section}`).join("; ")}.`,
    ...(household.children.length > 0 && year > THIS_YEAR ? [BILL] : []),
    moreSentence(law, household, old ? "pension" : "pay"),
    "Taken for granted: every benefit is claimed, savings are too small to shut one out, the office accepts the rent, the year has twelve equal months.",
  ].join("\n\n");
}
/** With more pay a benefit may end, and then less is left than before. Or the household becomes one that the rules do not cover. */
function moreSentence(law: HouseholdLaw, household: Household, what: string): string {
  try {
    const left = worked(() => leftOf100(law, household));
    return Math.round(left) < 0 ? `With 100 euros more ${what} a month ${euros(-left)} euros less are left, because a benefit ends or falls by more.`
      : `Of 100 euros more ${what} a month ${euros(left)} are left.`;
  } catch (error) {
    if (!(error instanceof NotPossible)) throw error;
    return `What is left of 100 euros more ${what} cannot be worked out: ${error.message}.`;
  }
}
const isThere = ({ part, value }: Line): boolean => part === "Left" || Math.abs(value) >= 0.5;
const BILL = "Not in it, because it was not law on that day: the higher child benefit of a bill for 2027 (Bundesrat 507/26).";

/** What a question changes for this household. */
export function questionPage(question: Question, household: Household): string {
  const changes = householdChanges(question), start = question.known.slice(0, 4);
  if (changes.length === 0) return stop("this question changes nothing about taxes, children or benefits. What it does to pensions: node views/what-if.ts");
  const outcomes = worked(() => outcomesFor(question, [household], DRAWS));
  return [
    question.question,
    `The question starts from the law of ${start}, so both columns are worked out with the law of that year. Only the change belongs to the question.`,
    ...outcomes.map((outcome) => changeTable(outcome, lawOfYear(Number(start)))),
    ...(changes.length < question.changes.length ? ["The question also changes pensions. For that: node views/what-if.ts <question file>."] : []),
    ["Taken for granted:", ...notesOf(changes)].join("\n- "), ["Not counted:", ...NOT_COUNTED].join("\n- "),
  ].join("\n\n");
}

/** Contributions do not depend on anything that a question can change here, so the law of the start gives them for both columns. */
function changeTable({ household, year, before, after, ranges }: HouseholdOutcome, law: HouseholdLaw): string {
  const [now, then] = [linesOf(law, household, before), linesOf(law, household, after)];
  const rows = [...new Set([...now, ...then].map(({ name }) => name))].flatMap((name) => {
    const [a, b] = [now, then].map((lines) => lines.find((line) => line.name === name)) as [Line | undefined, Line | undefined];
    const [x, y] = [a?.value ?? 0, b?.value ?? 0], shown = [a, b].some((line) => line && isThere(line));
    return shown ? [[(a ?? b)!.apply ? `${name} *` : name, euros(x), euros(y), change(y - x)]] : [];
  });
  const range = ranges ? `\nThe change of what is left lies between ${change(ranges.apart.low)} and ${change(ranges.apart.high)} in 8 of 10 readings drawn `
    + `separately, ${change(ranges.together.low)} to ${change(ranges.together.high)} if they move together.` : "";
  return `${year}: ${change(after.disposable - before.disposable)} euros a month\n${table(["Euros a month", "Without", "With", "Change"], rows)}${range}\n`
    + "* Only on application.";
}

// --- The tables of HOUSEHOLDS.md ---

/** Our own examples. Rents are examples too, at the middle rent level. `pay` is that of the first adult. */
const home = (adults: 1 | 2, children: readonly number[], rent: number, heating: number, second = 0) => (pay: number): Household => ({
  adults: (adults === 1 ? [{ pay }] : [{ pay }, { pay: second * pay }]) as unknown as Household["adults"],
  children: children.map((age) => ({ age })), rent, heating, rentLevel: RENT_LEVEL,
});
export const EXAMPLES: Readonly<Record<string, (pay: number) => Household>> = {
  "Single": home(1, [], 500, 90),
  "Couple, the second earns half": home(2, [], 600, 110, 0.5),
  "Single parent, child of 5": home(1, [5], 600, 110),
  "Couple, one earner, children of 5 and 9": home(2, [5, 9], 800, 150),
  "Couple, the second earns half, children of 5 and 9": home(2, [5, 9], 800, 150, 0.5),
};
const PENSIONER: Household = {
  adults: [{ pay: 0, pension: { amount: 1200, since: 2020 }, insured33Years: true }], children: [], rent: 500, heating: 90, rentLevel: RENT_LEVEL,
};
const PAY = [1000, 1500, 2000, 2500, 3000, 4000, 5000];

const besideChildBenefit = ({ maintenanceAdvance, route }: HouseholdIncome): string =>
  [...(maintenanceAdvance > 0 ? ["advance on maintenance"] : []), ...(route === "no benefit" ? [] : [route])].join(", ") || "nothing";

export function tables(): readonly { readonly title: string; readonly rows: readonly string[] }[] {
  const line = (cells: readonly string[]) => `| ${cells.join(" | ")} |`, law = lawOfYear(THIS_YEAR);
  const kept = Object.entries(EXAMPLES).map(([name, of]) => line([name, ...PAY.map((pay) => euros(leftOf100(law, of(pay))))]));
  const cases = [...Object.entries(EXAMPLES).flatMap(([name, of]) => [2000, 3500].map((pay) => [name, pay, of(pay)] as const)),
    ["Single pensioner, 33 years insured", 1200, PENSIONER] as const];
  const years = cases.map(([name, pay, household]) => {
    const [now, next] = [THIS_YEAR, THIS_YEAR + 1].map((year) => householdIncome(lawOfYear(year), household)) as [MonthlyIncome, MonthlyIncome];
    return line([name, euros(pay), euros(now.net), euros(now.disposable - now.net), besideChildBenefit(now), euros(now.disposable), euros(next.disposable),
      change(next.disposable - now.disposable)]);
  });
  return [{ title: `of 100 euros more pay, law of ${THIS_YEAR}, at a pay of ${PAY.join(", ")}`, rows: kept }, { title: "two years", rows: years }];
}

function questionIn(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return stop(`${file} is no question file. The questions are in questions/de/`);
  }
}

function main([first, file]: readonly string[]): string {
  if (!first) return stop('which household? node views/household.ts \'{"adults":1,"pay":2100,"rent":520,"heating":90}\'');
  if (first === "tables") return tables().map(({ title, rows }) => [title, ...rows].join("\n")).join("\n\n");
  const { household, year } = readHousehold(first), page = monthPage(household, year);
  if (!file) return page;
  const result = read(questionIn(file));
  if (!result.ok) return stop(`${file} is refused: ${result.reasons.map(({ text }) => text).join("; ")}`);
  return `${page}\n\n---\n\n${questionPage(result.question, household)}`;
}

if (import.meta.main) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (error) {
    if (!(error instanceof NotPossible)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
