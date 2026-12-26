// How well do the taxpayers carried on from the newest statistic fit what came in?   node replays/tax-laws/totals.ts
// Written after the locked laws were calculated, to explain where the calculator moves too much. Nothing was changed because of it.
import { writeFileSync } from "node:fs";
import { moneyLawOf } from "../../cases/de/tax-money-facts.ts";
import { moneyBy, NEWEST, openSources, taxpayersOf } from "../../cases/de/tax-money.ts";
import { percent } from "./laws.ts";

const sources = openSources(), { facts } = sources, place = "DE", world = "2026-12-26";
const printed = (figure: string, year: number) => facts.known(figure, year, { place, world })?.value;
const rows = [NEWEST, NEWEST + 1, NEWEST + 2, NEWEST + 3].map((year) => {
  const people = taxpayersOf(sources, year), law = moneyLawOf(facts, year), ours = moneyBy(people, law);
  const other = (people.otherTaxes * law.tax.solidarityRate) / 10 ** 6;
  // Child benefit is taken off the wage tax before it is counted as a receipt.
  const income = printed("wage_tax", year)! + printed("assessed_income_tax", year)! + printed("child_benefit_paid", year)!;
  const surchargePrinted = printed("surcharge_on_income_tax", year) ?? printed("solidarity_surcharge", year)! - other;
  return { year, ours: ours.incomeTax, income, surcharge: ours.surcharge, surchargePrinted };
});
const first = rows[0]!, lines = rows.map((row) => [row.year, percent(row.ours / first.ours - 1), percent(row.income / first.income - 1),
  row.surcharge.toFixed(0), row.surchargePrinted.toFixed(0), percent(row.surcharge / row.surchargePrinted - 1)].join(","));
const head = "year,income_tax_ours_since_first,income_tax_received_since_first,surcharge_on_income_tax_ours_million,same_official_million,difference";
const text = [head, ...lines].join("\n");
console.log(text);
writeFileSync(new URL("results/totals.csv", import.meta.url), `${text}\n`);
