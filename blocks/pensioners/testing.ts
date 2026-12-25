// Reads the files for the tests. The block itself reads none.
import { readFileSync } from "node:fs";
import { open } from "../../packages/records/index.ts";
import { readHistory } from "../people/history.ts";
import { readFacts } from "./facts.ts";
import type { Cost, World } from "./replay.ts";

const text = (path: string) => readFileSync(new URL(`../../data/facts/${path}`, import.meta.url), "utf8");
const cells = (csv: string) => csv.trim().split("\n").slice(1).map((line) => line.split(","));
const TODAY = "2026-12-25";

export function loadWorld(): World {
  const ledger = open(new URL("../../data/facts/de-pensions", import.meta.url).pathname);
  const figure = (name: string, about: string | number, place = "DE") => ledger.known(name, about, { place, world: TODAY })?.value;
  const years = Array.from({ length: 23 }, (_, i) => 2003 + i);

  // After 2023 the regulations print no equivalent pensioners. They are worked out the same way: all pensions divided by a pension with 45 points.
  const value = (year: number) => figure("pension_value", `${year}-07-01`) ?? figure("pension_value", `${year}-07-01`, "DE-W")!;
  const worked = (year: number) => figure("spending_pensions", year)! / (45 * 6 * (value(year - 1) + value(year))) * 1000;
  const official = new Map(years.map((year) => [year, figure("equivalent_pensioners", year) ?? worked(year)]));
  const spending = new Map(years.map((year) => [year, figure("spending_pensions", year)! + figure("spending_health", year)!]));

  const later = [2020, 2021, 2022, 2023, 2024, 2025].flatMap((year) => ["DE-W", "DE-E"].map((place) =>
    `${year}-07-01,${place},${figure("pension_value", `${year}-07-01`, place) ?? value(year)}`));
  const values = `${text("de-pensioners/pension-values.csv").trim()}\n${later.join("\n")}`;
  const eastShare = figure("equivalent_pensioners", 2003, "DE-E")! / figure("equivalent_pensioners", 2003)!;
  const facts = readFacts({ stock: text("de-pensioners/stock-by-age.csv"), series: text("de-pensioners/time-series.csv"), values }, eastShare);
  const costs = cells(text("de-pensioners/laws.csv")).map(([law, published, part, year, cost]): Cost => (
    { law: law!, published: published!, part: part!, year: Number(year), cost: Number(cost) }));
  return { facts, history: readHistory(JSON.parse(text("people/DE.json"))), costs, official, spending };
}
