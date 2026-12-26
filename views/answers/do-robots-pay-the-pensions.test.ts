import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../../cases/de/forecast.ts";
import { START } from "../../cases/de/outlook.ts";
import {
  at, byValueAddedTax, caseOf, changeOf, extraCapital, INCOME, MIGRATION, neededFor, openGermany, passedOn, payTogether, resultOf, SHOWN, sureTable, switches,
  tables, TAXES, taxesToday, whereItGoes, type Case, type World,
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

test("AI and migration can be added up: AI changes the rate by nearly the same whatever the number of migrants", () => {
  const apart = SHOWN.map((year) => Math.max(...all.flatMap(({ cases }) => cases).flatMap((one) =>
    MIGRATION.map((n) => Math.abs(change(one, year, germany.world(n)).rate - change(one, year).rate)))));
  near(Math.max(apart[0]!, apart[1]!), 0.001, 0.0005), near(apart[2]!, 0.002, 0.0005);
});

test("the page gives no odds and says which numbers are American", () => {
  assert.doesNotMatch(page, /\b(likely|unlikely|probably|probable|probability|we expect|will be)\b/i);
  for (const { place, name } of all) assert.ok(page.includes(`${name} (${place})`));
});
