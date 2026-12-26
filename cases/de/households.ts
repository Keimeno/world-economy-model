// What a change of tax law does to typical households: their take-home income a year by today's law and with the changes, everything else as it was.
// The second calculator behind the format of questions/README.md, next to the one for pensions in what-if.ts.
import { yearOf, type CheckedChange, type Question } from "../../packages/questions/index.ts";
import { draws, pair, rangeOf, type Draw, type Model, type Range } from "../../packages/runner/index.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { solidaritySurcharge } from "../../rules/de/tax/tariff.ts";
import { LEVERS } from "./levers/index.ts";
import { JULY } from "./levers/steps.ts";
import { plannedLaw, type PlannedLaw } from "./levers/tax.ts";
import type { Setting } from "./levers/types.ts";
import { readingInputs, settingOn, withChanges, type Grade } from "./what-if.ts";

/** Adults without children who live on the pay of one job. */
export type Home = { readonly adults: 1 | 2; readonly pay: number };

/** Pay levels of the ZEW study of 2025 (data/facts/zew-2025). The lowest level of the study is missing: there benefits decide, and they are not joined yet. */
export const HOMES: readonly Home[] = [
  ...[40_000, 60_000, 80_000, 120_000].map((pay) => ({ adults: 1, pay }) as const),
  ...[60_000, 80_000, 120_000, 180_000].map((pay) => ({ adults: 2, pay }) as const),
];
export const typeOf = ({ adults }: Home): string => (adults === 2 ? "couple, one earner" : "single");

/** From 23 on people without children pay more for care insurance. No other rule used here looks at the age. */
const AGE = 40;
const employee = (salary: number): Person => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true, age: AGE });

/**
 * What a household has left in a year. HERE BENEFITS WILL BE JOINED: rules/de/benefits/household.ts as one more part of this sum. They look at income after
 * tax and need rent, heating and the ages of children, which `Home` does not hold yet. Then the lowest pay level can go into `HOMES`, and `NOT_COUNTED` gets
 * shorter.
 */
export function incomeOf(planned: PlannedLaw, home: Home): number {
  return afterTax(planned, home) + home.adults * planned.paymentPerPerson;
}

function afterTax({ law, step }: PlannedLaw, { adults, pay }: Home): number {
  const couple = adults === 2, taxes = householdTaxes(law, couple ? [employee(pay), employee(0)] : [employee(pay)]);
  // As in the rest of the curve a couple pays twice the tax on half of its income.
  const extra = adults * step.rate * Math.max(0, Math.min(taxes.taxableIncome / adults, step.to) - step.from);
  return extra === 0 ? taxes.takeHome : taxes.takeHome - extra + taxes.solidarity - solidaritySurcharge(law, taxes.incomeTax + extra, couple);
}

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

const keyOf = ({ adults, pay }: Home, year: number): string => `${adults} ${pay} ${year}`;

const modelFor = (before: Setting, years: readonly number[]): Model<readonly CheckedChange[]> => (changes, draw: Draw) => {
  const { households } = withChanges(before, changes, draw);
  return Object.fromEntries(years.flatMap((year) => {
    const planned = plannedLaw(households, year);
    return HOMES.map((home) => [keyOf(home, year), incomeOf(planned, home)]);
  }));
};

export function answerHouseholds(question: Question, { draws: n, seed }: { readonly draws: number; readonly seed: number }): HouseholdAnswer {
  const { known, until } = question, changes = question.changes.filter(({ lever }) => LEVERS.get(lever)!.part === "households");
  const inputs = readingInputs(changes), names = Object.keys(inputs), years = yearsOf(changes, until), model = modelFor(settingOn(known), years);
  const middle: Draw = (name) => (inputs[name]!.input as Range).middle, [before, after] = [model([], middle), model(changes, middle)];
  const rangesOf = (together: boolean) => {
    const themes = { "readings": Object.fromEntries(names.map((name) => [name, 1 as const])) };
    return pair(model, [], changes, draws(Object.fromEntries(names.map((name) => [name, inputs[name]!.input])), { seed, n, together, themes }));
  };
  const drawn = names.length > 0 ? { apart: rangesOf(false), together: rangesOf(true) } : undefined;
  const outcomes = years.flatMap((year) => HOMES.map((home): HomeOutcome => {
    const key = keyOf(home, year), [now, then] = [before[key]!, after[key]!];
    const ranges = drawn && { apart: rangeOf(drawn.apart[key]!.change), together: rangeOf(drawn.together[key]!.change) };
    return { home, year, before: now, after: then, change: then - now, ...(ranges ? { ranges } : {}) };
  }));
  const grades = gradesOf(changes), grade = (["weak", "fair", "good"] as const).find((mark) => grades.some((part) => part.mark === mark))!;
  const notes = [...new Set([STANDS_STILL, ...changes.flatMap(({ lever }) => LEVERS.get(lever)!.notes)])];
  return { question, lawOf: yearOf(known), outcomes, notes, notCounted: NOT_COUNTED, grades, grade };
}

/** The years in which something new holds for the first time or in full, up to the last year of the question. */
function yearsOf(changes: readonly CheckedChange[], until: number): number[] {
  const taxYear = (day: string) => yearOf(day) + (day.slice(5) > JULY ? 1 : 0);
  const years = [...new Set(changes.flatMap(({ starts, fullFrom }) => [taxYear(starts), taxYear(fullFrom)]))].filter((year) => year <= until);
  return years.length > 0 ? years.sort((a, b) => a - b) : [until];
}

const STANDS_STILL = "Pay, contributions and every amount that the question does not name stay as in the year whose law is the starting point, later too.";
const NOT_COUNTED = [
  "Benefits: basic support, housing benefit, child supplement, child benefit, and tax credits in their place. "
    + "They change when tax or pay changes, above all at low pay, so lower pay is not shown.",
  "Children, lone parents, couples with two earners, pensioners, civil servants and the self-employed.",
  "Taxes on interest, wealth, inheritance and consumption, church tax, and the minimum wage.",
  "Who pays for the change, and how work, pay and prices react to it.",
];

function gradesOf(changes: readonly CheckedChange[]): Grade[] {
  const vague = changes.filter(({ reading }) => reading).map(({ lever }) => lever), assumed = changes.filter(({ source }) => source.startsWith("assumption"));
  const fit: Grade = vague.length > 0
    ? { part: "fit", mark: "weak", why: `The text is vague about ${vague.join(", ")}. Until a person has decided the reading, this grade stays the lowest.` }
    : { part: "fit", mark: "fair", why: "Tax and contributions of employees without children are complete, benefits are missing."
      + (assumed.length > 0 ? ` Our own assumption: ${assumed.map(({ lever }) => lever.replaceAll("_", " ")).join(", ")}.` : "") };
  return [
    { part: "data", mark: "good", why: "Every amount of the law with its official source." },
    { part: "checks", mark: "good", why: "The law gives official examples to the euro. For these households six of the seven programmes of 2025 come out "
      + "within 46 euros a year of what ZEW printed. "
      + "For the seventh ZEW also raises basic support, which is missing here, and leaves one corner of the curve open." },
    { part: "replays", mark: "fair", why: "Nothing is forecast here, so nothing can be replayed. How people react to a tax has not been tested." },
    fit,
  ];
}
