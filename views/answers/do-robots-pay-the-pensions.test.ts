import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../../cases/de/forecast.ts";
import { START } from "../../cases/de/outlook.ts";
import { asInAmerica, averageOnCapital, labourShareNewestChange, profitTax } from "./ai-jobs-pay-state.ts";
import {
  at, byValueAddedTax, caseOf, changeOf, extraCapital, INCOME, lawAndCap, MIGRATION, neededFor, openGermany, passedOn, payTogether, resultOf, SHOWN, sureTable,
  switches, tables, TAXES, taxesToday, whereItGoes, type Case, type World,
} from "./do-robots-pay-the-pensions.ts";

const page = readFileSync(new URL("do-robots-pay-the-pensions.md", import.meta.url), "utf8");
const sources = openSources(), germany = openGermany(sources), usual = germany.world(250_000), all = switches(germany.employees);
const near = (a: number, b: number, limit: number, what = "") => assert.ok(Math.abs(a - b) <= limit, `${what}: ${a} and ${b}`);
const change = (one: Case, year: number, world: World = usual) =>
  changeOf(resultOf(world.base, world.times, year), resultOf(world.run(one), world.times, year));
const [paid, owned, fast] = [caseOf(germany, "new-work-germany", "high"), caseOf(germany, "new-work-germany", "low"), caseOf(germany, "lost-work-us")] as const;

test("every table of the page is what the script says today", () => {
  for (const [name, table] of Object.entries({ ...tables(germany), sure: sureTable(sources) })) {
    assert.ok(page.includes(table), `${name} is out of date: node views/answers/do-robots-pay-the-pensions.ts`);
    assert.doesNotMatch(table, /NaN|undefined|Infinity/);
  }
});

test("the numbers in the text are those of the script", () => {
  const [high, low] = [paid, owned].map((one) => change(one, 2040)), extra = [paid, owned].map((one) => neededFor(germany, usual, 0.2, 2040, one).extra!);
  near(high!.pension, 257, 0.5), near(low!.pension, -1, 0.5), near(high!.federal, 17, 0.5), near(low!.federal, 0, 0.5);
  near(high!.rate, 0, 0.0005), near(low!.rate, 0, 0.0005), near(extra[0]!, 120, 0.5), near(extra[1]!, 455, 0.5);
  const { sure, most, low: least, high: up, federal } = taxesToday();
  near(sure, 177, 0.5), near(most, 259, 0.5), near(least, 0.2, 0.005), near(up, 0.29, 0.005), near(federal, 0.3, 0.02);
  const needed = neededFor(germany, usual, 0.2, 2040, fast), { money, pensions, contributions } = whereItGoes(usual, 2040);
  near(needed.extra! * least, 162, 1), near(needed.extra! * up, 238, 1), near(needed.money, 41, 0.5);
  near(contributions / money, 0.7, 0.02), near(contributions + pensions, money, 0.03 * money, "the money pays for lost contributions and higher pensions");
  near(45 * usual.base.rows[0]!.value, 1913, 0.5), near(passedOn(), 0.17, 0.002);
  const tax = all.flatMap(({ cases }) => cases).filter(({ output }) => output).map((one) => byValueAddedTax(usual, one, 2040));
  near(Math.max(...tax), 7, 0.1), assert.ok(Math.min(...tax) > -0.1);
});

test("Germany's income adds up, and the study's own percentages come back", () => {
  near(INCOME.pay + INCOME.capital, INCOME.all, 0.001), near(INCOME.capital / INCOME.capital2023 - 1, -0.057, 0.0005);
  near(INCOME.pay / INCOME.all, 0.735, 0.0005);
  near(Object.values(TAXES).reduce((sum, x) => sum + x, 0), taxesToday().most, 0.001);
  // Table 3 of Korinek and others prints what all pay together does; we work it out from pay and jobs.
  near(payTogether(fast, 2040), 0.005, 0.001), near(payTogether(caseOf(germany, "new-work-us"), 2040), 0.014, 0.002);
  near((1.324 - 0.6 * 1.005) / 0.4 - 1, extraCapital(fast, 2040)!, 0.015, "capital worked out from output and pay, as in the two extra runs");
  // Nothing goes into pay: the owners get all the extra output, and what the lost jobs were paid.
  near(extraCapital(owned, 2060)! * INCOME.capital, 0.113 * INCOME.all, 0.01);
});

test("a study rises in straight lines, starts at nothing and stays at its last level", () => {
  const points = [[1, 0.1], [5, 0.5]] as const;
  assert.deepEqual([-1, 0, 1, 3, 5, 40].map((year) => Number(at(points, year).toFixed(9))), [0, 0, 0.1, 0.3, 0.5, 0.5]);
  assert.equal(at(owned.output!, 2060 - START), 0.113);
});

test("no pension is cut in any case, and a case without any effect changes nothing", () => {
  for (const { cases } of all) for (const one of cases) assert.ok(usual.run(one).rows.every(({ rise }) => rise >= 0));
  for (const year of SHOWN) assert.deepEqual(change({ size: "none", pay: [[1, 0]], jobs: [[1, 0]] }, year), { rate: 0, level: 0, pension: 0, federal: 0 });
});

test("AI and migration can be added up until 2040, in 2060 only roughly", () => {
  const apart = SHOWN.map((year) => Math.max(...all.flatMap(({ cases }) => cases).flatMap((one) =>
    MIGRATION.map((n) => Math.abs(change(one, year, germany.world(n)).rate - change(one, year).rate)))));
  near(Math.max(apart[0]!, apart[1]!), 0.001, 0.0005), near(apart[2]!, 0.0024, 0.0005);
  // In 2060 the harshest AI case is no smaller than 100,000 migrants a year (0.52 to 0.56 points), once more people come.
  const most = MIGRATION.map((n) => Math.max(...all.flatMap(({ cases }) => cases).map((one) => change(one, 2060, germany.world(n)).rate)));
  near(Math.min(...most), 0.0044, 0.0001), near(Math.max(...most), 0.0066, 0.0001);
});

test("the bill with what today's law adds, taxes on other pages, and pay that grows faster than ever tested", () => {
  const [most, german] = [caseOf(germany, "lost-work-us", "high"), paid].map((one) => lawAndCap(germany, usual, 0.2, 2040, one));
  near(most!.all, 106, 0.5), near(most!.ofExtra!, 0.13, 0.005), near(german!.all, 43, 0.5), near(german!.ofExtra!, 0.36, 0.005);
  near(averageOnCapital(), 0.34, 0.005), near(profitTax(2026).kept, 0.3, 0.005), near(profitTax(2026).paidOut, 0.49, 0.005);
  const growth = (year: number) => sources.ledger.known("pay_per_employee", year, { place: "DE", world: "2026-12-25" })!.value;
  near(Math.max(...Array.from({ length: 25 }, (_, i) => growth(2001 + i) / growth(2000 + i) - 1)), 0.065, 0.0005);
  const { growthOfPay } = usual.run(caseOf(germany, "lost-work-us", "high")), fastest = [1, 2, 3, 4].map((n) => growthOfPay(START + n));
  near(Math.min(...fastest), 0.093, 0.0005), near(Math.max(...fastest), 0.112, 0.0005);
});

test("what this page and the one on AI, jobs and pay both say is the same", () => {
  const other = readFileSync(new URL("ai-jobs-pay-state.md", import.meta.url), "utf8").replace(/\s+/g, " ");
  for (const { name, place } of all) if (place === "US" || place === "Germany") assert.ok(other.includes(name), name);
  const { extra, money } = neededFor(germany, usual, 0.2, 2040, fast), { low, high } = taxesToday(), without = neededFor(germany, usual, 0.2, 2040).money;
  assert.deepEqual([extra! * low, extra! * high, money, without, asInAmerica("large-lost-work").capital].map(Math.round), [162, 238, 41, 25, 244]);
  assert.ok(other.includes("has 162 to 238 billion") && other.includes("41 billion a year in 2040 in this case, against 25 without AI"));
  const fewer = (id: string, year: number) => Math.round(-at(all.find((one) => one.id === id)!.cases[0]!.jobs, year) * germany.employees) + 0;
  assert.deepEqual([fewer("new-work-germany", 5), fewer("new-work-germany", 15), fewer("lost-work-germany", 5), fewer("lost-work-germany", 15)], [100, 0, 580, 780]);
  near(labourShareNewestChange(), -0.01, 0.0005);
});

test("the page gives no odds and says which numbers are American", () => {
  assert.doesNotMatch(page, /\b(likely|unlikely|probably|probable|probability|we expect|will be)\b/i);
  for (const { place, name } of all) assert.ok(page.includes(`${name} (${place})`));
});
