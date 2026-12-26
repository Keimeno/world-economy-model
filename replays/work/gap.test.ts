import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { table } from "../../cases/de/facts.ts";
import { knownBy } from "../../cases/de/forecast.ts";
import { gapYear, LOOP_PARTS, loopYear, OFFICIAL_PARTS, partsCorrection } from "../../cases/de/parts.ts";
import { official, paidEmployees } from "../../cases/de/work.ts";
import { openKnown } from "../de-pensions/why.ts";
import { compare, FULL, gapYears, missOf, tables, today } from "./gap.ts";

const known = openKnown(), { sources } = known, years = gapYears(known), REPORTS = [2005, 2010, 2016, 2020, 2024, 2025, 2026];
const near = (a: number, b: number, distance: number, what: string) => assert.ok(Math.abs(a - b) <= distance, `${what}: ${a} against ${b}`);
const sum = (list: readonly (number | undefined)[]) => list.reduce<number>((all, x) => all + (x ?? 0), 0);

test("the parts of every year multiply to the whole", () => {
  assert.deepEqual([years[0]!.year, years.at(-1)!.year, years.length], [2000, 2025, 26]);
  for (const { year, index, heads, structure, official: whole, parts } of years) {
    near(Math.exp(heads) * Math.exp(structure), paidEmployees(year) / paidEmployees(year - 1), 1e-12, `${year}, our index`);
    if (whole !== undefined) near(heads + sum(Object.values(parts)), whole, 1e-12, `${year}, official`);
    near(index, heads + structure, 1e-12, `${year}`);
  }
  for (const { year, parts } of years.filter(({ year }) => year >= FULL[0] && year <= FULL[1])) {
    for (const part of OFFICIAL_PARTS) assert.notEqual(parts[part], undefined, `${part} ${year}`);
  }
});

test("the official growth is the one of cases/de/work.ts", () => {
  for (const { year, official: growth, byLaw } of years.filter(({ year }) => year >= 2006 && year <= 2023)) {
    assert.ok(byLaw);
    near(growth!, Math.log(official.get(year)!.corrected / official.get(year - 1)!.corrected), 1e-4, `${year}`);
  }
});

test("contributions by kind are those the ledger prints on dated pages", () => {
  const parts = new Map(table("de-work/parts.csv").map((r) => [`${r.figure} ${r.date!.slice(0, 4)}`, Number(r.value)]));
  for (const [year, kind] of [[2021, "compulsory"], ...[2022, 2023, 2024, 2025].flatMap((y) => [[y, "compulsory"], [y, "unemployed"]] as const)] as const) {
    const printed = sources.ledger.known(`income_${kind}`, year, { place: "DE", world: "2026-12-25", doc: `bas-contributions-${Math.max(2022, year)}` })!.value;
    assert.equal(parts.get(`contributions_${kind} ${year}`), printed, `${kind} ${year}`);
  }
});

test("a correction is the average of its closed years and takes nothing from the ledger that came later", () => {
  for (const report of REPORTS) {
    const all = partsCorrection(report, sources.ledger, sources), day = all.published;
    assert.deepEqual(partsCorrection(report, knownBy(sources.ledger, day), sources), all, `${report}`);
    assert.ok(all.years.length <= 10 && all.years.at(-1) === report - 1 && all.years[0]! >= 2002);
    near(Math.log(1 + all.tooFast), sum(LOOP_PARTS.map((part) => (all.inside.has(part) ? all.parts[part] : 0))), 1e-12, `${report}`);
  }
  // The parts of a year add up to our growth less that of all contributions without those for children, by rate and insured pay.
  const { ledger } = sources, day = "2019-12-03", of = (name: string, year: number) => ledger.known(name, year, { place: "DE", world: day })!.value;
  const estimate = { place: "DE", world: day, variant: "pay-middle/work-middle" };
  const children = (year: number) => ledger.known("income_children", year, { ...estimate, doc: `rvb-${year}` })!.value;
  const paid = (year: number) => of("income_contributions", year) - children(year);
  const pay = (name: string, year: number) => ledger.known(name, year, { place: "DE-W", world: day, doc: "rwb-2018" })!.value;
  const whole = Math.log(paidEmployees(2016) / paidEmployees(2015)) - Math.log(paid(2016) / paid(2015))
    + Math.log(pay("insured_pay_before_last", 2016) / pay("insured_pay_third_last", 2015));
  near(sum(Object.values(loopYear(2016, ledger, day, paidEmployees))), whole, 1e-12, "2016");
});

test("only what is inside the item of the report is carried on", () => {
  const inside = (report: number) => [...partsCorrection(report, sources.ledger, sources).inside];
  assert.deepEqual(inside(2023), [...LOOP_PARTS]);
  assert.deepEqual(inside(2024), ["structure", "east", "smallJobs", "unexplained"]);
  assert.deepEqual(inside(2026), ["structure", "smallJobs", "unexplained"]);
  // The accounts of the reports decide that, not the result: until 2023 they do not print the unemployed apart.
  for (const report of [2005, 2015, 2023]) assert.equal(compare(known, [report])[0]!.start.input.accounts.income.unemployed, 0);
  for (const report of [2024, 2025]) assert.ok(compare(known, [report])[0]!.start.input.accounts.income.unemployed > 0);
});

test("with the old correction it is the forecast in use, and without any the index itself", () => {
  const [one] = compare(known, [2015]), { start, came } = one!;
  near(missOf(one!, "old", "all", 10), start.own.contributors[10]! / came.all[10]! - 1, 1e-12, "old");
  near((1 + missOf(one!, "none", "all", 10)) / (1 + missOf(one!, "old", "all", 10)), (1 + start.tooFast) ** 10, 1e-12, "none");
  assert.equal(came.work[0], 1);
});

test("GAP.md shows the tables as they come out of the calculation", () => {
  const page = readFileSync(new URL("GAP.md", import.meta.url), "utf8"), { old, parts, contributors } = today(known);
  for (const text of tables(known)) for (const line of text.split("\n")) assert.ok(page.includes(line), line);
  for (const x of [old, parts, contributors[1]!]) assert.ok(page.includes(Math.abs(100 * x).toFixed(2)), `${x}`);
});
