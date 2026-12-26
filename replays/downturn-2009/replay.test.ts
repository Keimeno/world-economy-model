import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { forecast, startAt } from "../../cases/de/forecast.ts";
import {
  against, averageMiss, cameIn, compare, DAYS, expected, follow, openAll, paidForUnemployed, passed, PATHS, pathsOn, saidBy, SHOWN, startOn, tables, YEARS,
} from "./replay.ts";

const all = openAll(), came = cameIn(all.known), paths = new Map(DAYS.map((day) => [day, pathsOn(day, all)] as const));
const near = (a: number, b: number, distance: number, what: string) => assert.ok(Math.abs(a - b) <= distance, `${what}: ${a} against ${b}`);
const rowsOf = (day: (typeof DAYS)[number], name: string) => paths.get(day)!.find((path) => path.name === name)!.rows;

test("the inputs are plain averages of what was published by the day, worked out by hand", () => {
  assert.deepEqual(expected(all.downturn, "2009-01-31", 2009), { pay: 0.02, employees: -0.008, unemployed: 250 });
  assert.equal(expected(all.downturn, "2009-01-31", 2010), undefined);
  const of = (year: number) => expected(all.downturn, "2009-04-30", year)!, now = of(2009), next = of(2010);
  near(now.pay, (0.02 - 0.023 + 0.01) / 3, 1e-12, "pay 2009");
  near(now.employees, (-0.008 + 35329 / 35798 - 1 - 0.014) / 3, 1e-12, "employees 2009");
  near(now.unemployed, (250 + 450 + 450) / 3, 1e-9, "unemployed 2009");
  near(next.pay, 0.01, 1e-12, "pay 2010");
  near(next.employees, (34264 / 35329 - 1 - 0.027) / 2, 1e-12, "employees 2010");
  near(next.unemployed, (970 + 900) / 2, 1e-9, "unemployed 2010");
  near(expected(all.downturn, "2009-04-30", 2009, true)!.pay, (-0.023 + 0.01) / 2, 1e-12, "newest of each author");
});

test("the spring projection agrees with the later papers that print it again, and with its own sum of wages", () => {
  const { downturn } = all, spring = saidBy(downturn, "spring-2009-04", 2009), again = saidBy(downturn, "social-report-2009", 2009);
  assert.deepEqual([spring.pay, spring.employees], [again.pay, again.employees]);
  for (const year of [2009, 2010]) {
    assert.equal(saidBy(downturn, "spring-2009-04", year).unemployed, saidBy(downturn, "budget-plan-2009", year).unemployed);
    for (const doc of ["spring-2009-04", "institutes-2009-04"]) {
      const { pay, employees } = saidBy(downturn, doc, year);
      const wages = downturn.known("wage_sum_growth", year, { place: "DE", variant: "forecast", world: "2009-12-31", doc })!.value;
      near((1 + pay!) * (1 + employees!) - 1, wages, 0.001, `wages of ${doc} ${year}`);
    }
  }
});

test("without a downturn it is the forecast of our calculator with the employees of the report", () => {
  const start = startAt(2008, all.known.sources), plain = forecast(start, { pay: "report", contributors: "report", points: "ours" });
  plain.slice(1, 5).forEach(({ value, covering }, i) => {
    const row = rowsOf("2009-01-31", PATHS.without).find(({ year }) => year === YEARS[i])!;
    near(row.value, value, 1e-9, "value");
    near(row.covering, covering, 1e-12, "covering rate");
  });
  const nothing = { pay: new Map<number, number>(), contributors: new Map<number, number>(), workers: plain.map(() => 1) };
  assert.deepEqual(follow(startOn("2009-04-30", all), nothing), follow(startOn("2009-04-30", all)));
});

test("only law of the day: the lower health rate in April, the ban on any cut only where it is shown", () => {
  const [january, april] = DAYS.map((day) => startOn(day, all).input);
  assert.deepEqual(january!.path.health.slice(1, 4), [0.142, 0.146, 0.146]);
  april!.path.health.slice(1, 4).forEach((rate, i) => near(rate, [0.142, 0.143, 0.14][i]!, 1e-12, "health rate"));
  for (const { law } of [january!, april!]) assert.notEqual(law.valueRules(2010).guarantee, "no cut at all");
  assert.equal(startOn("2009-04-30", all, "2009-07-21").input.law.valueRules(2010).guarantee, "no cut at all");
});

test("contributors move with employees and unemployed, and what was lost is not made up", () => {
  near(paidForUnemployed(all, "2009-01-31"), 5769.7 / (173765.4 - 11500), 1e-12, "share paid for the unemployed");
  const { pay, contributors, workers } = against("2009-04-30", all, 2022), share = 5769.7 / (173765.4 - 11500);
  near(pay.get(2009)!, (1 + 0.007 / 3) / 1.028, 1e-12, "pay");
  near(contributors.get(2009)!, (1 - share) * workers[1]! + (share * (3263 + 1150 / 3)) / 3265, 1e-12, "contributors 2009");
  assert.equal(pay.get(2011), undefined);
  near(contributors.get(2011)!, 1, 1e-12, "contributors 2011");
  assert.equal(workers[2], workers[14]);
});

test("less pay and fewer people at work: lower pensions and a higher covering rate, but the value of July 2009 is set by 2008", () => {
  for (const day of DAYS) {
    const without = rowsOf(day, PATHS.without), withIt = rowsOf(day, PATHS.with);
    const at = (rows: typeof without, year: number) => rows.find((row) => row.year === year)!;
    assert.equal(at(withIt, 2009).value, at(without, 2009).value);
    for (const year of YEARS.slice(1)) assert.ok(at(withIt, year).value < at(without, year).value);
    for (const year of YEARS) assert.ok(at(withIt, year).covering > at(without, year).covering);
  }
});

test("with real pay, real jobs and the law of July 2009 hardly any miss of the pension value is left", () => {
  for (const day of DAYS) assert.ok(averageMiss(rowsOf(day, SHOWN.realLaw), came, "value") < 0.002);
});

test("passed needs all four comparisons", () => {
  const comparisons = compare(paths, came);
  assert.equal(comparisons.length, 4);
  assert.equal(passed(comparisons.map((one) => ({ ...one, closer: true }))), true);
  assert.equal(passed(comparisons.map((one, i) => ({ ...one, closer: i !== 3 }))), false);
});

test("RESULT.md shows the tables as they come out of the calculation", () => {
  const page = readFileSync(new URL("RESULT.md", import.meta.url), "utf8");
  for (const text of tables(all).slice(1)) for (const line of text.split("\n")) assert.ok(page.includes(line), line);
  assert.ok(page.includes(passed(compare(paths, came)) ? "**Passed**" : "**Not passed**"));
});
