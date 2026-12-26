// Reads the tables and builds the cases of one part. Outcomes of locked countries are read only if they are asked for by name.
import { readFileSync } from "node:fs";
import type { Case } from "./model.ts";

export type Part = "learn" | "choose" | "locked";
type Row = Record<string, string>;
export const file = (name: string): string => `${import.meta.dirname}/${name}`;
function table(name: string): Row[] {
  const parse = (line: string) => [...line.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]!);
  const [head, ...lines] = readFileSync(file(name), "utf8").trim().split("\n"), names = parse(head!);
  return lines.map((line) => Object.fromEntries(names.filter((n) => n !== "").map((n) => [n, parse(line)[names.indexOf(n)]!])));
}

/** `flag` is the column of countries.csv that says for which countries a shock is complete. */
export type Shock = { readonly name: string; readonly flag: string; readonly years: readonly number[]; readonly exposure: readonly string[];
  readonly measure: string; readonly title: string };
export const SHOCKS: readonly Shock[] = [
  { name: "2001", flag: "2001", years: [2001, 2002], exposure: ["us_2000"], measure: "gdp_growth", title: "US downturn 2001-02" },
  { name: "2008", flag: "2008", years: [2008, 2009], exposure: ["us_2007"], measure: "gdp_growth", title: "US downturn 2008-09" },
  { name: "war", flag: "war", years: [2022, 2023], exposure: ["russian_energy_2021", "exports_war_2021"], measure: "gdp_growth", title: "war, growth 2022-23" },
  { name: "tariffs", flag: "tariffs", years: [2025], exposure: ["tariff_exposure"], measure: "gdp_growth", title: "US tariffs 2025" },
];
export const PRICES: Shock = { name: "war prices", flag: "war_prices", years: [2022, 2023], exposure: ["russian_energy_2021", "exports_war_2021"],
  measure: "inflation", title: "war, consumer prices 2022-23" };
export const title = (name: string): string => [...SHOCKS, PRICES].find((s) => s.name === name)!.title;

const mean = (x: readonly number[]) => x.reduce((s, v) => s + v, 0) / x.length;
/** Text to number. An empty field must not become 0. */
const number = (text: string | undefined, what: string): number => {
  const value = text === undefined || text === "" ? NaN : Number(text);
  if (!Number.isFinite(value)) throw new Error(`${what} is missing`);
  return value;
};

/** Everything but the outcome. For prices `expected` is expected inflation: version 3 is never learned on prices without saying so. */
export function inputs(part: Part, shocks: readonly Shock[] = SHOCKS): Omit<Case, "miss">[] {
  const countries = table("countries.csv").filter((r) => r.part === part), exposures = new Map(table("exposures.csv").map((r) => [r.place!, r]));
  const region = new Map(table("regions.csv").map((r) => [r.place!, r.region!])), past = new Map(table("expected-2001.csv").map((r) => [r.place!, r]));
  const imf = new Map(table("data/expected.csv").map((r) => [`${r.place} ${r.year} ${r.measure}`, r.expected!]));
  return shocks.flatMap((s) => countries.filter((r) => r[s.flag] === "1").map((r) => {
    const place = r.place!, what = `${place} ${s.name}`;
    const expected = s.name === "2001" ? number(past.get(place)?.average_growth_1991_2000, what) :
      mean(s.years.map((y) => number(imf.get(`${place} ${y} ${s.measure}`), what)));
    if (!region.has(place)) throw new Error(`${place} has no region`);
    return { shock: s.name, place, region: region.get(place)!, exposure: s.exposure.map((k) => number(exposures.get(place)?.[k], `${what} ${k}`)), expected };
  }));
}

/** Cases with outcomes. `source` is outcomes.csv, or for the one locked run the sealed file. */
export function cases(part: Part, source: string, shocks: readonly Shock[] = SHOCKS): Case[] {
  const seen = new Map(table(source).map((r) => [`${r.place} ${r.year} ${r.measure}`, r.value!]));
  return inputs(part, shocks).map((c) => {
    const s = shocks.find(({ name }) => name === c.shock)!;
    return { ...c, miss: mean(s.years.map((y) => number(seen.get(`${c.place} ${y} ${s.measure}`), `${c.place} ${y}`))) - c.expected };
  });
}
