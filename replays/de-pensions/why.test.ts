// It reads the forecasts stored by the locked run, to be sure that the same ones are explained here. It neither runs nor scores the locked part.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { forecast, startAt } from "../../cases/de/forecast.ts";
import { paidEmployees } from "../../cases/de/work.ts";
import { explain, ifMoved, INPUTS, mean, openKnown, realFor, splitContributors, tables, whatMoved, WHO, withReal } from "./why.ts";

const known = openKnown(), REPORTS = [2005, 2010, 2015, 2020];
const starts = REPORTS.map((report) => startAt(report, known.sources)).map((start) => ({ start, real: realFor(start, known) }));
const near = (a: number, b: number, distance: number, what: string) => assert.ok(Math.abs(a - b) <= distance, `${what}: ${a} against ${b}`);

test("what is explained is the forecast that was scored", () => {
  type Stored = { method: string; report: number; said: { year: number; value: number; covering: number }[] };
  const { forecasts } = JSON.parse(readFileSync(new URL("results/locked.json", import.meta.url), "utf8")) as { forecasts: Stored[] };
  for (const { start, real } of starts.filter(({ start }) => start.report >= 2015)) {
    const stored = forecasts.find(({ method, report }) => report === start.report && method.includes("ours"))!.said;
    const rows = withReal(start, real, known.law, new Set());
    assert.equal(rows.length, stored.length);
    rows.forEach(({ value, covering }, i) => {
      near(value, stored[i]!.value, 0.005, `value ${stored[i]!.year}`);
      near(covering, stored[i]!.covering, 1e-6, `covering rate ${stored[i]!.year}`);
    });
  }
});

test("with every input as it came, hardly anything is left of any miss", () => {
  for (const { start, real } of starts) for (const who of WHO) {
    const all = explain(start, who, known, real), rest = (target: string) => mean(all.filter((x) => x.target === target).map((x) => Math.abs(x.rest)));
    assert.ok(rest("covering") < 0.002 && rest("value") < 0.015, `${who} ${start.report}: ${rest("covering")}, ${rest("value")}`);
    for (const x of all) near(INPUTS.reduce((sum, input) => sum + x.inOrder[input], x.rest), x.miss, 1e-12, "the parts add up");
    // The order matters for the later ones only: the first is the same either way.
    for (const x of all) near(x.inOrder.pay, x.alone.pay, 1e-12, "pay");
  }
});

test("real people, pay, points and federal money give the closed accounts of the year", () => {
  const { start, real } = starts[1]!, { ledger } = known.sources, year = 2017;
  const { accounts } = withReal(start, real, known.law, new Set(INPUTS)).find((row) => row.year === year)!, { income } = accounts;
  const closed = (figure: string) => ledger.known(figure, year, { place: "DE", world: "2026-12-25", doc: "rvb-2018" })!.value;
  near((income.federalGeneral + income.federalAdditional + income.federalRaised) / closed("income_federal"), 1, 0.001, "federal money");
  near(accounts.spending.pensions / closed("spending_pensions"), 1, 0.01, "pensions");
  const paid = (income.compulsory + income.unemployed + income.otherContributions + income.children) / accounts.rate;
  near(paid / (closed("income_contributions") / closed("contribution_rate")), 1, 0.01, "contributions per point of the rate");
});

test("the parts of the contributors add up, and only our own forecast shows shares at work", () => {
  for (const { start, real } of starts) for (const who of WHO) for (const x of splitContributors(start, who, known, real)) {
    near(x.migration + x.otherPeople + (x.work ?? 0) + x.perEmployee, x.all, 1e-12, `${who} ${start.report}`);
    assert.equal(x.work === undefined, who === "report");
  }
  const { people, work } = whatMoved(2005, 2025);
  near((1 + people) * (1 + work), paidEmployees(2025) / paidEmployees(2005), 1e-9, "people times shares");
});

test("today: more contributors lower the rate and raise the value, more points do the opposite, and nothing moves nothing", () => {
  const latest = startAt(2026, known.sources), at = (input: "pay" | "contributors" | "points", share: number) => ifMoved(latest, input, share, 10);
  assert.ok(at("contributors", 0.05).covering < 0 && at("contributors", 0.05).value > 0);
  assert.ok(at("points", 0.05).covering > 0 && at("points", 0.05).value < 0);
  assert.ok(at("pay", 0.05).value > 0.03);
  assert.deepEqual(at("pay", 0), { value: 0, covering: 0 });
  assert.equal(forecast(latest, { pay: "report", contributors: "ours", points: "ours" }).at(-1)!.year, 2040);
});

test("WHY.md shows the tables as they come out of the calculation", () => {
  const page = readFileSync(new URL("WHY.md", import.meta.url), "utf8"), all = tables(known);
  for (const table of all.slice(0, 4)) for (const line of table.split("\n")) assert.ok(page.includes(line), line);
  assert.ok(page.trimEnd().split("\n").length <= 70);
});
