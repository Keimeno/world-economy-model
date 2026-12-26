// Splits the countries and writes what happened. Outcomes of locked countries go into locked-outcomes.csv; of them only the number of rows is printed.
//   node experiments/shocks-across-borders/outcomes.ts
import { DatabaseSync } from "node:sqlite";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { split } from "../split.ts";

const here = import.meta.dirname, file = (name: string) => `${here}/${name}`;
const table = (name: string) => {
  const parse = (line: string) => [...line.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map((m) => m[2] ?? m[1]!);
  const [head, ...lines] = readFileSync(file(name), "utf8").trim().split("\n");
  return lines.map((line) => Object.fromEntries(parse(line).slice(0, parse(head!).length).map((v, i) => [parse(head!)[i], v])) as Record<string, string>);
};
const exposures = table("exposures.csv");
const expected = new Set([...table("data/expected.csv").map((r) => `${r.place} ${r.year} ${r.measure}`),
  ...table("expected-2001.csv").flatMap((r) => [`${r.place} 2001 gdp_growth`, `${r.place} 2002 gdp_growth`])]);

const db = new DatabaseSync(file("../../data/model.db"), { readOnly: true });
const seen = new Map<string, number>();
for (const r of db.prepare("select place, year, measure, value from figures where value is not null and source in "
  + "('worldbank/NY_GDP_MKTP_KD_ZG', 'worldbank/FP_CPI_TOTL_ZG')").all() as
  { place: string; year: number; measure: string; value: number }[])
  seen.set(`${r.place} ${r.year} ${r.measure}`, r.value);

const shocks = [
  { name: "2001", years: [2001, 2002], exposure: ["us_2000"], not: ["US"] },
  { name: "2008", years: [2008, 2009], exposure: ["us_2007"], not: ["US"] },
  { name: "war", years: [2022, 2023], exposure: ["russian_energy_2021", "exports_war_2021"], not: ["RU", "UA", "BY"] },
  { name: "tariffs", years: [2025], exposure: ["tariff_exposure"], not: ["US"] },
];
const whole = (r: Record<string, string>, s: typeof shocks[number], measure: string) => !s.not.includes(r.place!) && s.exposure.every((k) => r[k] !== "")
  && s.years.every((y) => expected.has(`${r.place} ${y} ${measure}`) && seen.has(`${r.place} ${y} ${measure}`));
// in the list: at least one million people and at least one shock with exposure, expectation and outcome
const list = exposures.filter((r) => shocks.some((s) => whole(r, s, "gdp_growth")));
const parts = split("shocks", list.map((r) => r.place!));
const part = new Map((["learn", "choose", "locked"] as const).flatMap((p) => parts[p].map((c) => [c, p] as const)));
const countries = ["place,part,2001,2008,war,war_prices,tariffs", ...list.map((r) => [r.place, part.get(r.place!), ...shocks.flatMap((s) => {
  const growth = whole(r, s, "gdp_growth") ? 1 : 0;
  return s.name === "war" ? [growth, whole(r, s, "inflation") ? 1 : 0] : [growth];
})].join(","))].join("\n") + "\n";
if (existsSync(file("countries.csv")) && readFileSync(file("countries.csv"), "utf8") !== countries)
  throw new Error("countries.csv is there already and differs: nobody may draw again");
writeFileSync(file("countries.csv"), countries);

const head = "place,year,measure,value";
const lines = (locked: boolean) => list.filter((r) => (part.get(r.place!) === "locked") === locked).flatMap((r) => [
  ...[2001, 2002, 2008, 2009, 2022, 2023, 2025].map((y) => [r.place, y, "gdp_growth"]), ...[2022, 2023].map((y) => [r.place, y, "inflation"])])
  .filter((k) => seen.has(k.join(" "))).map((k) => [...k, Math.round(seen.get(k.join(" "))! * 1e4) / 1e4].join(","));
const open = lines(false), locked = lines(true);
writeFileSync(file("outcomes.csv"), [head, ...open].join("\n") + "\n");
writeFileSync(file("locked-outcomes.csv"), [head, ...locked].join("\n") + "\n");
for (const p of ["learn", "choose", "locked"] as const) console.log(p, parts[p].length, [...parts[p]].sort().join(" "));
const rows = countries.trim().split("\n").slice(1).map((l) => l.split(","));
for (const p of ["learn", "choose", "locked"])
  console.log(p, "complete cases: 2001, 2008, war, war prices, tariffs",
    [2, 3, 4, 5, 6].map((i) => rows.filter((r) => r[1] === p && r[i] === "1").length).join(" "));
console.log("not in the list:", exposures.filter((r) => !part.has(r.place!)).map((r) => r.place).join(" "));
console.log(`outcomes.csv ${open.length} rows; locked-outcomes.csv ${locked.length} rows`);
