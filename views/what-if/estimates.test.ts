import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../../cases/de/forecast.ts";
import { compare, officialOf } from "./compare.ts";
import { answers, closedBy, counted, SAME, table } from "./estimates.ts";
import { cases } from "./papers.ts";

const text = readFileSync(new URL("../WHAT-IF.md", import.meta.url), "utf8"), sources = openSources();
const compared = cases(sources).map((one) => compare(sources, one));

test("WHAT-IF.md shows the tables that the calculator gives today", () => {
  for (const [name, made] of [["answers", answers()], ["estimates", table(compared)]] as const) {
    for (const line of made.split("\n")) assert.ok(text.includes(line), `${name} are out of date, node views/what-if/estimates.ts gives: ${line}`);
  }
});

test("the text counts what is met, explained and open as the table does", () => {
  const all = counted(compared), large = counted(compared, true), sum = ({ met, explained, open }: typeof all) => met + explained + open;
  assert.match(text, new RegExp(`we meet ${all.met} of ${sum(all)} printed changes`));
  assert.match(text, new RegExp(`${all.explained} more once the paper's own assumptions are put in, and miss ${all.open}\\.`));
  assert.match(text, new RegExp(`Of the ${sum(large)} that are at\\s+least 0\\.3 points, ${large.met} are met at once, ${large.explained} after further steps, and ${large.open} stay open`));
});

test("official changes are read as printed, or as the difference of the two values, and never made up", () => {
  const near = (a: number | undefined, b: number) => assert.ok(a !== undefined && Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
  near(officialOf("svr-2023-24-ch5", "ageing factor counts double", "pension_contribution_rate", "2060"), -0.015);
  near(officialOf("refe-2026-11-27", "all measures", "pension_contribution_rate", "2040"), -0.004);
  assert.equal(officialOf("refe-2026-11-27", "all measures", "pension_contribution_rate", "2060"), undefined);
  for (const { id, found } of compared) for (const { official } of found) assert.ok(Object.keys(official).length > 0, `${id}: the paper says nothing for a year`);
});

test("a gap counts as closed only if a step comes within the limit", () => {
  const row = (official: number | undefined, ...ours: number[]) =>
    ({ year: 2040, official: official === undefined ? {} : { rate: official }, ours: ours.map((rate) => ({ rate, level: 0, federal: 0 })) });
  assert.equal(closedBy(row(-0.5, -0.5 - SAME)), "yes");
  assert.equal(closedBy(row(-0.5, -0.1, -0.4)), "yes, step 2");
  assert.equal(closedBy(row(-0.5, -0.1, -0.2)), "open");
  assert.equal(closedBy(row(undefined, -0.1)), "no official rate");
});
