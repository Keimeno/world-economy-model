// The rule for work put back to past years in 34 other countries, where its settings were chosen.
import type { People } from "../../blocks/people/types.ts";
import { bySex, GROUPS, workHistory, type Employees, type WorkHistory } from "../../blocks/work/history.ts";
import type { Settings } from "../../blocks/work/rates.ts";
import { AHEAD, mean, miss, replay, type Case, type LawKnown } from "../../blocks/work/replay.ts";
import { readPeople, table } from "../../cases/de/facts.ts";
import { label } from "../../cases/de/work.ts";

/** Employees of 34 other countries up to 2014, with their people. The survey has no usable count from 65 on, so there it is 0. */
function abroad(): { readonly people: People; readonly employees: Employees; readonly history: WorkHistory }[] {
  const rows = Map.groupBy(table("de-work/abroad.csv"), (r) => r.place!);
  return [...rows].map(([code, lines]) => {
    const known = readPeople(code).people, from = Math.min(...known.keys());
    const years = [...known.keys()].filter((y) => y >= 1983 && y <= 2014).sort((a, b) => a - b);
    const cell = new Map(lines.map((r) => [`${r.sex}|${r.age}`, r]));
    const seen: Employees = new Map(years.map((year) => [year,
      bySex((sex) => GROUPS.map((g) => 1000 * Number(cell.get(`${sex}|${label(g)}`)?.[year] ?? 0)))] as const)
      .filter(([, row]) => [...row.men, ...row.women].filter((n) => n > 0).length === 20));
    const all = Array.from({ length: 2015 - from }, (_, i) => known.get(from + i));
    const kept: People = { place: code, from, men: all.map((r) => r?.men as Float64Array), women: all.map((r) => r?.women as Float64Array) };
    return { people: kept, employees: seen, history: workHistory(kept, seen) };
  });
}

/** Everybody counts the same abroad: there is no pay by age for these countries. */
const same = { men: new Float64Array(101).fill(1), women: new Float64Array(101).fill(1) };
export const at65: LawKnown = () => () => 65 * 12;
/** Starts with ten known years before them, so that every trend length meets the same cases. */
export function abroadCases(settings: Settings): Case[] {
  return abroad().flatMap((place) => {
    const { shares } = place.history, has = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i).every((y) => shares.has(y));
    const total = (year: number) => ["men", "women"].reduce((sum, sex) => sum + place.employees.get(year)![sex as "men"].reduce((a, b) => a + b, 0), 0);
    return AHEAD.flatMap((ahead) =>
      [...shares.keys()].filter((y) => has(y - 10, y + ahead)).map((start) => replay({ ...place, pay: same }, total, at65, start, ahead, settings)));
  });
}
export const at = (cases: readonly Case[], ahead: number) => cases.filter((c) => c.ahead === ahead);
export const TREND_YEARS = [5, 8, 10] as const, TREND_KEPT = [0.8, 0.9, 0.95] as const;
/** Average miss over the four horizons: the number by which the rule was chosen. */
export const choice = (cases: readonly Case[], of: "rule" | "stays" = "rule"): number => mean(AHEAD.map((ahead) => miss(at(cases, ahead), of)));
