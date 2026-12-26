// The laws passed up to 2020, with every way to spread incomes and to carry them on.   node replays/tax-laws/open.ts
// Only the open laws are calculated here. What was chosen stands in cases/de/tax-money.ts (CHOICE), the reasons in README.md.
import { writeFileSync } from "node:fs";
import { carried, moneyOf, pointsOf, SPREADS } from "../../blocks/tax-money/index.ts";
import { classesOf, growthBetween, moneyLawOf } from "../../cases/de/tax-money-facts.ts";
import { CHOICE, openSources, type Choice } from "../../cases/de/tax-money.ts";
import { incomeTax } from "../../rules/de/tax/tariff.ts";
import { averageMiss, estimates, HEAD, isMarked, largestMiss, lineOf, percent, run, wholeLaws } from "./laws.ts";

const sources = openSources(), list = estimates("open");
const choices: Choice[] = SPREADS.flatMap((spread) => (["pay and jobs", "pay only"] as const).map((growth) => ({ ...CHOICE, spread, growth })));
console.log("Average and largest miss of the marked estimates (* chosen)");
for (const choice of choices) for (const age of [3, 0]) {
  const marked = run(list, sources, choice, age).filter(isMarked), chosen = choice.spread === CHOICE.spread && choice.growth === CHOICE.growth && age === 3;
  const words = `${choice.spread}, ${choice.growth}, statistic ${age} years old`;
  console.log(`${chosen ? "*" : " "} ${words.padEnd(60)} ${percent(averageMiss(marked)).padStart(6)} ${percent(largestMiss(marked)).padStart(6)}`);
}

console.log("\nIncome tax by the curve, billion euros: a statistic carried on three years against the statistic of that year");
for (const from of [2013, 2014, 2015, 2016]) {
  const year = from + 3, law = moneyLawOf(sources.facts, year).tax, { pay, jobs } = growthBetween(sources.growth, from, year);
  const tax = (statistic: number, income: number, people: number) => classesOf(sources.facts, statistic).reduce((sum, c) =>
    sum + moneyOf(carried(pointsOf(c, CHOICE.spread, CHOICE.steps), { income, people }), (each) => incomeTax(law, each, c.table === "couple")), 0) / 10 ** 9;
  const own = tax(year, 1, 1), both = tax(from, pay, jobs), payOnly = tax(from, pay, 1);
  const against = (name: string, value: number) => `${name} ${value.toFixed(1)} (${percent(value / own - 1)})`;
  console.log(`  ${from} to ${year}: own ${own.toFixed(1)}, ${against("pay and jobs", both)}, ${against("pay only", payOnly)}`);
}

const results = run(list, sources), whole = wholeLaws("open", sources), lines = [...results, ...whole].map(lineOf);
console.log(`\n${[HEAD, ...lines].join("\n")}`);
writeFileSync(new URL("results/open.csv", import.meta.url), `${[HEAD, ...lines].join("\n")}\n`);
