// Germany's contributors: the official figures in the form the block work takes, and how far the block was off when put back to 2005 to 2014.
import { readdirSync } from "node:fs";
import type { People } from "../../blocks/people/types.ts";
import { relativePay, type RelativePay } from "../../blocks/work/contributors.ts";
import { bySex, GROUPS, workHistory, type Employees, type NearPension, type WorkHistory } from "../../blocks/work/history.ts";
import { onOneBase } from "../../blocks/work/one-base.ts";
import type { Settings } from "../../blocks/work/rates.ts";
import { AHEAD, counted as weighted, replay, STARTS, type Case, type LawKnown } from "../../blocks/work/replay.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import { FACTS, openLedger, readPeople, table } from "./facts.ts";

/** An age group as the files write it. */
export const label = (from: number): string => (from === 65 ? "65+" : `${from}-${from + 4}`);

const counted = new Map(table("de-work/counted.csv").map((r) => [[r.doc, r.place, r.figure, r.date!.slice(0, 4), r.sex, r.age].join(), Number(r.value)]));
export function count(doc: string, figure: string, year: number, sex: string, age: string, place = "DE"): number {
  const value = counted.get([doc, place, figure, year, sex, age].join());
  if (value === undefined) throw new Error(`counted.csv: no ${figure} ${year} ${sex} ${age} in ${doc}`);
  return value;
}

export const germanHistory = readPeople();
/** Germany's people of 1999 to 2026 on 1 January, counted as after the census of 2022. */
export const people: People = onOneBase(germanHistory, 1999, 1987);

const fitted = new Map(table("de-work/employees.csv").map((r) => [[r.date!.slice(0, 4), r.sex, r.age].join(), Number(r.employees)]));
export const YEARS = Array.from({ length: 27 }, (_, i) => 1999 + i);
export const employees: Employees = new Map(YEARS.map((year) => [year, bySex((sex) => GROUPS.map((from) => fitted.get([year, sex, label(from)].join())!))]));
export const near: NearPension = new Map(YEARS.filter((y) => y >= 2000 && y <= 2017)
  .map((year) => [year, bySex((sex) => ["63", "64", "65"].map((age) => count("btd-19-876", "employees", year, sex, age)))]));
export const history: WorkHistory = workHistory(people, employees, near);

/** Ages from the pay survey of 2006, levels from the insured pay of `year` (2003, 2010, 2015, 2020 or 2024). */
export const payOf = (year: number): RelativePay => relativePay(
  bySex((sex) => {
    const column = (figure: string) => GROUPS.map((from) => count("destatis-pay-2006", figure, 2006, sex, label(from)));
    return { employees: column("survey_employees"), pay: column("survey_pay_month") };
  }),
  bySex((sex) => ({ younger: count("btd-21-9450", "insured_pay", year, sex, "20-54"), older: count("btd-21-9450", "insured_pay", year, sex, "55-64") })),
);

/**
 * Official equivalent contributors, thousand, as printed and with the final average pay instead of the provisional one; the insured pay behind them,
 * million euros.
 */
export type Official = { readonly printed: number; readonly corrected: number; readonly insuredPay: number };
export const official: ReadonlyMap<number, Official> = readOfficial();

function readOfficial(): Map<number, Official> {
  const ledger = openLedger();
  const docFiles = readdirSync(new URL("de-pensions/documents/", FACTS)).filter((name) => name.startsWith("rwb-")).sort();
  const docs = docFiles.flatMap((name) => table(`de-pensions/documents/${name}`))
    .sort((a, b) => (a.published ?? "").localeCompare(b.published ?? "") || (a.doc ?? "").localeCompare(b.doc ?? ""));
  const last = new Map<string, number>(); // the latest regulation wins: from 2018 on the count is new
  for (const { doc } of docs) {
    for (const r of ledger.from(doc!)) if (r.variant === "actual") last.set([r.figure, r.place, r.about].join(), r.value);
  }
  const out = new Map<number, Official>();
  for (let year = 2005; last.has(`equivalent_contributors,DE,${year}`); year += 1) {
    const places = last.has(`average_contribution,DE,${year}`) ? ["DE"] : ["DE-W", "DE-E"];
    const insuredPay = places.reduce((sum, p) => sum + last.get(`equivalent_contributors,${p},${year}`)! * last.get(`average_contribution,${p},${year}`)!,
      0) / 1000 / last.get(`contribution_rate,DE,${year}`)!;
    const averagePay = count("btd-21-8020", "average_pay", year, "both", "all");
    out.set(year, { printed: last.get(`equivalent_contributors,DE,${year}`)!, corrected: (insuredPay * 1000) / averagePay, insuredPay });
  }
  return out;
}

/** The only pay levels from before the first start. */
const pay2003 = payOf(2003);
/** Employees weighted by pay, as counted. */
export const paidEmployees = (year: number): number => weighted(employees, pay2003, year);
/** The retirement age in the law known at the end of a year. */
export const germanLaw: LawKnown = (year) => lawKnownOn(`${year}-12-31`).retirementAge;

export const germanCases = (settings?: Settings, law = germanLaw): Case[] =>
  AHEAD.flatMap((ahead) => STARTS.map((start) => replay({ people, history, pay: pay2003 }, paidEmployees, law, start, ahead, settings)));

/** The gap to the official index, 2005 to 2017, in the insurance's own figures. */
export function gap(): { readonly heads: number; readonly pay: number; readonly others: number; readonly official: number } {
  const of = (year: number) => {
    const parts = ["DE-W", "DE-E"].map((place) => {
      const [people, pay] = ["insured_employees_in_year",
        "insured_pay_in_year"].map((figure) => count("drv-series-2019", figure, year, "both", "all", place)) as [number, number];
      return { people, sum: people * pay };
    });
    const people = parts[0]!.people + parts[1]!.people, sum = parts[0]!.sum + parts[1]!.sum;
    return { people, pay: sum / people / count("btd-21-8020", "average_pay", year, "both", "all"), all: (official.get(year)!.insuredPay * 1e6) / sum };
  };
  const then = of(2005), now = of(2017);
  return {
    heads: now.people / then.people - 1,
    pay: now.pay / then.pay - 1,
    others: now.all / then.all - 1,
    official: official.get(2017)!.corrected / official.get(2005)!.corrected - 1,
  };
}
