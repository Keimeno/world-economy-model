import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import data from "../../paths/ai/scenarios.json" with { type: "json" };
import { taxLaw } from "../../rules/de/tax/law.ts";
import {
  AGENCY, asInAmerica, averageOnCapital, basicSupportAlone, COMMISSION, jobsAlone, labourShare, LAW_OF, ofOneMoreEuro, PAY, payGrowth, PRICES, profitTax, tables,
  unemploymentBenefit, withoutWork, yearAtWork, yearlyPay,
} from "./ai-jobs-pay-state.ts";

const PAGE = new URL("ai-jobs-pay-state.md", import.meta.url), page = readFileSync(PAGE, "utf8"), law = taxLaw(LAW_OF);
const near = (a: number, b: number, limit: number, what = "") => assert.ok(Math.abs(a - b) <= limit, `${what}: ${a} and ${b}`);

test("every table of the page is what the script says today", () => {
  for (const [name, table] of Object.entries(tables())) {
    assert.ok(page.includes(table), `${name} is out of date: node views/answers/ai-jobs-pay-state.ts`);
    assert.doesNotMatch(table, /NaN|undefined|Infinity/);
  }
});

test("the numbers in the text are those of the script", () => {
  const software = yearlyPay("software"), office = yearlyPay("office"), middle = yearlyPay("all");
  near(yearAtWork(software).state, 45_000, 500), near(yearAtWork(office).state, 27_000, 500);
  near(withoutWork(software).first, 72_000, 500), near(withoutWork(office).first, 46_000, 500);
  near(unemploymentBenefit(software) / 12, 2268, 0.5), near(unemploymentBenefit(office) / 12, 1595, 0.5), near(unemploymentBenefit(middle) / 12, 1653, 0.5);
  const cents = (x: number) => Math.round(100 * x), pay = cents(ofOneMoreEuro(middle)), { kept, paidOut } = profitTax(2026);
  assert.deepEqual([cents(COMMISSION.labour - averageOnCapital()), pay - cents(paidOut), pay - cents(kept)], [3, 8, 27]);
  near(jobsAlone("large-new-work").billions, 5, 0.5), near(jobsAlone("large-lost-work").billions, 28, 0.5);
  near(asInAmerica("large-lost-work").outOfWork, 3500, 60);
  near(labourShare(2025), 0.735, 0.0005), near(labourShare(2022), 0.701, 0.0005), near(PRICES[2025] / PRICES[2022], 1.089, 0.0005);
  const [developer, , all] = PAY.jobs;
  near(developer[2025] / all[2025], 1.48, 0.005), near(developer[2022] / all[2022], 1.52, 0.005);
  near(payGrowth("software").real, 0.034, 0.0005);
});

test("unemployment benefit: the agency's own example, and the size of what it pays on average", () => {
  // Leaflet 1 for the unemployed (Merkblatt 1), page 39: 80 euros a day, tax class III, year 2025, with a child: 42.88 euros a day.
  near(unemploymentBenefit(80 * 365, { child: true, couple: true, law: taxLaw(2025) }) / 360, 42.88, 0.005);
  const month = unemploymentBenefit(yearlyPay("all")) / 12;
  assert.ok(month > AGENCY.paidOut2025 && month < AGENCY.withContributions2026, "full-time pay gives more than the average, but less than with contributions");
  const ceiling = law.pensionCeiling;
  assert.equal(unemploymentBenefit(ceiling), unemploymentBenefit(2 * ceiling), "no more above the ceiling");
});

test("what a job brings, added up by hand from the rates of the law", () => {
  const pay = yearlyPay("software"), work = yearAtWork(pay), health = Math.min(pay, law.healthCeiling);
  const half = pay * (law.pensionRate + law.unemploymentRate) / 2 + health * (law.healthRate + law.healthExtraRate + law.careRate) / 2;
  near(work.employer, half, 0.01), near(work.own, half + health * law.careChildlessRate, 0.01);
  near(work.takeHome + work.state, work.cost, 0.01, "nothing gets lost between employer, employee and state");
  near(work.forPension, pay * law.pensionRate, 0.01);
  near(basicSupportAlone(), 12 * (563 + 510), 0.01, "standard need and housing");
});

test("a euro of profit, by hand", () => {
  const kept = 0.15 * 1.055 + 0.035 * 4.1;
  near(profitTax(2026).kept, kept, 1e-12), near(profitTax(2026).paidOut, 1 - (1 - kept) * (1 - 0.26375), 1e-12);
  assert.ok(profitTax(2032).kept < profitTax(2026).kept);
});

test("billions are worked out only where a study gives jobs, pay and income from capital", () => {
  const complete = data.scenarios.flatMap(({ id, blocks }) => blocks.map(({ study, values }) => ({ id, study, values: Object.keys(values) })))
    .filter(({ id, values }) => id !== "nothing-new" && ["people_at_work", "pay_total", "capital_income"].every((name) => values.includes(name)));
  assert.deepEqual(complete.map(({ id, study }) => `${id} ${study}`), ["middle korinek", "large-new-work korinek", "large-lost-work korinek"]);
  for (const { id } of complete) {
    const { low, high, capital } = asInAmerica(id);
    assert.ok(low < high), near(high - low, capital, 1e-9);
  }
  // The study's own sum of all pay fits its people and its pay per person, so nobody is counted twice.
  for (const { id } of complete) {
    const values = data.scenarios.find((one) => one.id === id)!.blocks.find(({ study }) => study === "korinek")!.values as Record<string, { middle: number }>;
    near((1 + values.people_at_work!.middle / 100) * (1 + values.pay!.middle / 100) - 1, values.pay_total!.middle / 100, 0.002, id);
  }
});

test("the page gives no odds, has five sentences of answer, and its links lead somewhere", () => {
  assert.doesNotMatch(page, /likely|probab|we expect|will certainly/i);
  const answer = page.split("## The answer\n")[1]!.split("\n## ")[0]!;
  assert.deepEqual([...answer.matchAll(/^(\d)\. /gm)].map(([, n]) => n), ["1", "2", "3", "4", "5"]);
  const links = [...page.matchAll(/\]\((\.\.\/[^)#]+)/g)].map(([, path]) => path!);
  assert.ok(links.length > 20);
  for (const link of links) assert.ok(existsSync(new URL(link, PAGE)), link);
});
