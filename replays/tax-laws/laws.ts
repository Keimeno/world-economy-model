// Runs earlier laws through cases/de/tax-money.ts in the steps in which the finance ministry priced them (data/facts/de-income-tax/estimates.csv).
import { readFileSync } from "node:fs";
import { readTable } from "../../packages/questions/index.ts";
import { averageBenefit, moneyLawOf, type MoneyLaw } from "../../cases/de/tax-money-facts.ts";
import { CHOICE, moneyBetween, moneyBy, taxpayersOf, totalOf, type Choice, type Sources, type Taxpayers } from "../../cases/de/tax-money.ts";
import { cornersOf, tariffFrom, type TariffCorners } from "../../rules/de/tax/tariff.ts";

const FACTS = new URL("../../data/facts/de-income-tax/", import.meta.url);
const table = (file: string) => readTable(readFileSync(new URL(file, FACTS), "utf8"));

export type Estimate = {
  readonly id: string; readonly group: string; readonly law: string; readonly year: number; readonly part: string;
  /** Only in the first step of a law: the year whose law it changes, and what was different then from that year's law in the end. */
  readonly lawBefore: number; readonly before: string;
  readonly changes: string; readonly printed: number; readonly source: string;
};
export const estimates = (group: "open" | "locked" | "draft"): Estimate[] => table("estimates.csv").filter((row) => row["group"] === group).map((row) => ({
  id: row["id"]!, group, law: row["law"]!, year: Number(row["year"]), part: row["part"]!, lawBefore: Number(row["law_before"]), before: row["before"]!,
  changes: row["changes"]!, printed: Number(row["million_euros"]), source: `${row["doc"]}, page ${row["page"]}`,
}));

/** `miss`: ours against the printed number, 0.05 is 5% more money moved than printed. */
export type Result = Estimate & { readonly ours: number; readonly miss: number };
type Known = Pick<Sources, "facts">;

/** The statistic a law is calculated with: three years older than the incomes, as the one of 2022 is for 2025. That of 2012 is incomplete. */
const AGE = 3, OLDEST = 2013;
export const statisticFor = (year: number, age = AGE): number => Math.min(2022, Math.max(OLDEST, year - age));

/** Every step on top of the step before it, with the incomes of the year it holds from. */
export function run(list: readonly Estimate[], sources: Sources, choice: Choice = CHOICE, age = AGE): Result[] {
  const people = new Map<number, Taxpayers>();
  const inYear = (year: number) => people.get(year) ?? people.set(year, taxpayersOf(sources, year, statisticFor(year, age), choice)).get(year)!;
  let law: MoneyLaw | undefined;
  return list.map((estimate) => {
    const { year, lawBefore, before, changes, printed } = estimate;
    if (lawBefore) law = changed(moneyLawOf(sources.facts, lawBefore), before, year, sources);
    const start = law!, next = changed(start, changes, year, sources), ours = totalOf(moneyBy(inYear(year), next)) - totalOf(moneyBy(inYear(year), start));
    law = next;
    return { ...estimate, ours, miss: ours / printed - 1 };
  });
}

/** "basic_allowance=9000;other_corners_up=0.0165" applied to a law. */
export function changed(law: MoneyLaw, changes: string, year: number, sources: Known): MoneyLaw {
  return changes.split(";").filter(Boolean).reduce((soFar, change) => {
    const [name, value] = change.split("=") as [string, string], apply = CHANGES[name];
    if (!apply) throw new Error(`no such change: ${name}`);
    return apply(soFar, value, year, sources);
  }, law);
}

type Apply = (law: MoneyLaw, value: string, year: number, sources: Known) => MoneyLaw;
const curve = (move: (corners: TariffCorners, value: number) => Partial<TariffCorners>): Apply => (law, value) => {
  const corners = cornersOf(law.tax);
  return { ...law, tax: { ...law.tax, ...tariffFrom({ ...corners, ...move(corners, Number(value)) }) } };
};
const inTax = (move: (value: number) => Partial<MoneyLaw["tax"]>): Apply => (law, value) => ({ ...law, tax: { ...law.tax, ...move(Number(value)) } });
const middle = ({ secondZoneFrom, topRateFrom }: TariffCorners, up: number) =>
  ({ secondZoneFrom: secondZoneFrom * (1 + up), topRateFrom: topRateFrom * (1 + up) });
const others = (corners: TariffCorners, up: number) => ({ ...middle(corners, up), highestRateFrom: corners.highestRateFrom * (1 + up) });
const CHANGES: Readonly<Record<string, Apply>> = {
  basic_allowance: curve((_, value) => ({ basicAllowance: value })),
  basic_allowance_more: curve(({ basicAllowance }, value) => ({ basicAllowance: basicAllowance + value })),
  middle_corners_up: curve(middle), other_corners_up: curve(others),
  all_corners_up: curve((corners, up) => ({ ...others(corners, up), basicAllowance: corners.basicAllowance * (1 + up) })),
  second_zone_from: curve((_, value) => ({ secondZoneFrom: value })), top_rate_from: curve((_, value) => ({ topRateFrom: value })),
  highest_rate_from: curve((_, value) => ({ highestRateFrom: value })), highest_rate: curve((_, value) => ({ highestRate: value })),
  top_rate: curve((_, value) => ({ topRate: value })),
  /** "280000:0.02": two points more from there, for one person. */
  extra_step: (law, value) => {
    const [from, rate] = value.split(":").map(Number) as [number, number];
    return { ...law, steps: [...law.steps, { from, to: Infinity, rate }] };
  },
  /** After `top_rate`: the second zone rises no faster than before, so the new top rate begins later. */
  top_rate_same_slope: curve(({ secondZoneFrom, secondZoneRate, topRateFrom, topRate }, points) =>
    ({ topRateFrom: secondZoneFrom + ((topRateFrom - secondZoneFrom) * (topRate - secondZoneRate)) / (topRate - points / 100 - secondZoneRate) })),
  work_expenses: inTax((value) => ({ employeeLumpSum: value })),
  solidarity_free_tax: inTax((value) => ({ solidarityExemptionSingle: value, solidarityExemptionJoint: 2 * value })),
  solidarity_phase_in: inTax((value) => ({ solidarityPhaseInRate: value })), solidarity_rate: inTax((value) => ({ solidarityRate: value })),
  work_expenses_more: (law, value) => ({ ...law, tax: { ...law.tax, employeeLumpSum: law.tax.employeeLumpSum + Number(value) } }),
  child_tax_allowance: (law, value) => ({ ...law, childAllowance: Number(value) }),
  child_tax_allowance_more: (law, value) => ({ ...law, childAllowance: law.childAllowance + Number(value) }),
  child_benefit_more: (law, value) => ({ ...law, childBenefit: law.childBenefit + Number(value) }),
  child_benefit_by_order: (law, value, year, { facts }) => ({ ...law, childBenefit: averageBenefit(facts, year, value.split("/").map(Number)) }),
  single_parent_tax_relief: (law, value) => ({ ...law, singleParentRelief: Number(value) }),
};

/** Whole laws as passed: "2015:basic_allowance=8472 | 2016:...", each step with the incomes of its year. */
export type WholeLaw = Pick<Result, "id" | "law" | "printed" | "ours" | "miss" | "source">;
export function wholeLaws(group: "open" | "locked", sources: Sources, choice = CHOICE): WholeLaw[] {
  const split = (step: string): [number, string] => [Number(step.trim().slice(0, 4)), step.trim().slice(5)];
  return table("whole-laws.csv").filter((row) => row["group"] === group).map((row) => {
    const [yearBefore, before] = split(row["before"]!), printed = Number(row["million_euros"]);
    let law = changed(moneyLawOf(sources.facts, yearBefore), before, yearBefore, sources), ours = 0;
    for (const [year, changes] of row["steps"]!.split("|").map(split)) {
      const people = taxpayersOf(sources, year, statisticFor(year), choice), next = changed(law, changes, year, sources);
      ours += totalOf(moneyBy(people, next)) - totalOf(moneyBy(people, law));
      law = next;
    }
    return { id: row["id"]!, law: row["law"]!, printed, ours, miss: ours / printed - 1, source: `${row["doc"]}, page ${row["page"]}` };
  });
}

/** The finance ministry's rules of thumb for 2027, printed in billions with one digit: the law of 2026 with the incomes of 2027. */
export type Rule = { readonly id: string; readonly about: string; readonly printed: number; readonly ours: number };
export function rulesOfThumb(sources: Sources): Rule[] {
  const year = 2027, people = taxpayersOf(sources, year), law = moneyLawOf(sources.facts, 2026);
  return table("rules-of-thumb.csv").map((row) => ({
    id: row["id"]!, about: row["about"]!, printed: Number(row["billion_euros"]),
    ours: moneyBetween(people, law, changed(law, row["changes"]!, year, sources)).reduce((sum, { total }) => sum + total, 0) / 10 ** 3,
  }));
}

/** The ministry's rules of thumb for rates in earlier years, each with the law and the incomes of its time; `sameYear`: with the statistic of that year. */
export type EarlierRule = Rule & { readonly year: number; readonly sameYear: number; readonly source: string };
export function earlierRules(sources: Sources): EarlierRule[] {
  return table("rules-of-thumb-earlier.csv").map((row) => {
    const year = Number(row["year"]), law = changed(moneyLawOf(sources.facts, Number(row["law_before"])), row["before"]!, year, sources);
    const next = changed(law, row["changes"]!, year, sources);
    const money = (age: number) => {
      const people = taxpayersOf(sources, year, statisticFor(year, age));
      return (totalOf(moneyBy(people, next)) - totalOf(moneyBy(people, law))) / 10 ** 3;
    };
    return { id: row["id"]!, about: row["changes"]!, year, printed: Number(row["billion_euros"]), ours: money(AGE), sameYear: money(0),
      source: `${row["doc"]}, page ${row["page"]}` };
  });
}

/** What rule 14 marks: the curve, the surcharge and the flat deduction for work expenses. */
export const isMarked = ({ part }: Pick<Estimate, "part">): boolean => ["basic allowance", "moving the curve", "surcharge", "work expenses"].includes(part);
export const averageMiss = (list: readonly { readonly miss: number }[]): number => list.reduce((sum, { miss }) => sum + Math.abs(miss), 0) / list.length;
export const largestMiss = (list: readonly { readonly miss: number }[]): number => Math.max(...list.map(({ miss }) => Math.abs(miss)));

export const percent = (share: number): string => `${(100 * share).toFixed(1)}%`;
/** One line of the result files. */
export const HEAD = "id,law,part,year,printed,ours,miss,marked,source";
const quoted = (text: string) => (text.includes(",") ? `"${text}"` : text);
export const lineOf = (row: { id: string; law: string; part?: string; year?: number; printed: number; ours: number; miss: number; source: string }): string =>
  [row.id, row.law, row.part ?? "whole law", row.year ?? "", row.printed, row.ours.toFixed(0), row.miss.toFixed(3),
    row.part !== undefined && isMarked({ part: row.part }) ? "yes" : "no", row.source].map((cell) => quoted(String(cell))).join(",");
