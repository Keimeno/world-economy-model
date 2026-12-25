// The second layer of proof: BUILD.md and README.md ask for 0.2 points of the rate and 0.3 points of the level, on average over all reports.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { mean, ON_AVERAGE, reproduce, table, type ReportMiss } from "./reproduce.ts";

const misses = reproduce();
const page = readFileSync(new URL("REPRODUCE.md", import.meta.url), "utf8");
const isMet = (row: ReportMiss): boolean => [row.rate, row.value, row.level, row.federal].every(({ outside }) => outside === 0);

test("the table in REPRODUCE.md is what the script prints", () => {
  assert.ok(page.includes(`${table(misses)}\n`));
});

test("all reports, every one with 14 forecast years", () => {
  assert.deepEqual(misses.map((row) => row.report), Array.from({ length: 22 }, (_, i) => 2005 + i));
  assert.ok(misses.every((row) => row.years === 14));
});

test("on average over all reports, rate and level are within the limits", () => {
  assert.ok(mean(misses.map((row) => row.rate.average)) <= ON_AVERAGE.rate);
  assert.ok(mean(misses.map((row) => row.level.average)) <= ON_AVERAGE.level);
});

test("every report with a year outside the limits has its reason on the page, and no other", () => {
  const explained = [...page.matchAll(/^- \*\*(\d{4})/gm)].map(([, year]) => Number(year));
  assert.deepEqual(explained, misses.filter((row) => !isMet(row)).map((row) => row.report));
});
