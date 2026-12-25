// The official figures in the form the block takes. Reads files, so only tests and the table of results use it.
import { readdirSync, readFileSync } from "node:fs";
import { readHistory, type PlaceFile } from "../people/history.ts";
import type { People } from "../people/types.ts";
import { relativePay, type RelativePay } from "./contributors.ts";
import { bySex, GROUPS, workHistory, type Employees, type NearPension, type WorkHistory } from "./history.ts";
import { onOneBase } from "./one-base.ts";

const FACTS = new URL("../../data/facts/", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, FACTS), "utf8");
type Row = Readonly<Record<string, string>>;
/** The columns used here stand before any quoted text. */
const table = (path: string): Row[] => {
  const [head, ...lines] = read(path).trim().split("\n").map((line) => line.split(","));
  return lines.map((cells) => Object.fromEntries(head!.map((name, i) => [name, cells[i] ?? ""])));
};
const label = (from: number): string => (from === 65 ? "65+" : `${from}-${from + 4}`);

const counted = new Map(table("de-work/counted.csv").map((r) => [[r.doc, r.place, r.figure, r.date!.slice(0, 4), r.sex, r.age].join(), Number(r.value)]));
export function count(doc: string, figure: string, year: number, sex: string, age: string, place = "DE"): number {
  const value = counted.get([doc, place, figure, year, sex, age].join());
  if (value === undefined) throw new Error(`counted.csv: no ${figure} ${year} ${sex} ${age} in ${doc}`);
  return value;
}

const placeOf = (code: string) => readHistory(JSON.parse(read(`people/${code}.json`)) as PlaceFile);
export const germanHistory = placeOf("DE");
/** Germany's people of 1999 to 2025 on 1 January, counted as after the census of 2022. */
export const people: People = onOneBase(germanHistory, 1999, 1987);

const fitted = new Map(table("de-work/employees.csv").map((r) => [[r.date!.slice(0, 4), r.sex, r.age].join(), Number(r.employees)]));
export const YEARS = Array.from({ length: 27 }, (_, i) => 1999 + i);
export const employees: Employees = new Map(YEARS.map((year) => [year, bySex((sex) => GROUPS.map((from) => fitted.get([year, sex, label(from)].join())!))]));
const near: NearPension = new Map(YEARS.filter((y) => y >= 2000 && y <= 2017)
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
  const files = readdirSync(new URL("de-pensions/figures/", FACTS)).filter((name) => name.startsWith("rwb-")).sort();
  const last = new Map<string, number>(); // the latest document wins: from 2018 on the count is new
  for (const r of files.flatMap((name) => table(`de-pensions/figures/${name}`))) if (r.variant === "actual") last.set([r.figure, r.place, r.about].join(),
    Number(r.value));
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

/** Employees of 34 other countries up to 2014, with their people. The survey has no usable count from 65 on, so there it is 0. */
export function abroad(): { readonly people: People; readonly employees: Employees; readonly history: WorkHistory }[] {
  const rows = Map.groupBy(table("de-work/abroad.csv"), (r) => r.place!);
  return [...rows].map(([code, lines]) => {
    const known = placeOf(code).people, from = Math.min(...known.keys()), years = [...known.keys()].filter((y) => y >= 1983 && y <= 2014).sort((a, b) => a - b);
    const cell = new Map(lines.map((r) => [`${r.sex}|${r.age}`, r]));
    const seen: Employees = new Map(years.map((year) => [year,
      bySex((sex) => GROUPS.map((g) => 1000 * Number(cell.get(`${sex}|${label(g)}`)?.[year] ?? 0)))] as const)
      .filter(([, row]) => [...row.men, ...row.women].filter((n) => n > 0).length === 20));
    const all = Array.from({ length: 2015 - from }, (_, i) => known.get(from + i));
    const kept: People = { place: code, from, men: all.map((r) => r?.men as Float64Array), women: all.map((r) => r?.women as Float64Array) };
    return { people: kept, employees: seen, history: workHistory(kept, seen) };
  });
}
