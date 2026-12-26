import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../cases/de/forecast.ts";
import { interactionOf, REFORMS, REPORTED } from "../cases/de/reforms.ts";
import { read } from "../cases/de/what-if.ts";
import { comparisonTable, effectTable, interactionTable, runAll } from "./pension-reforms.ts";
import { compare } from "./what-if/compare.ts";

const sources = openSources();
const doc = readFileSync(new URL("PENSION-REFORMS.md", import.meta.url), "utf8");

test("PENSION-REFORMS.md holds the tables produced by today's code", () => {
  const results = runAll(sources);
  for (const year of REPORTED) {
    assert.ok(doc.includes(effectTable(results, year)), `run node views/pension-reforms.ts and update the ${year} table in PENSION-REFORMS.md`);
  }
  assert.ok(doc.includes(comparisonTable(results)), "run node views/pension-reforms.ts and update the comparison in PENSION-REFORMS.md");
  assert.ok(doc.includes(interactionTable(sources)), "run node views/pension-reforms.ts and update the interaction table in PENSION-REFORMS.md");
});

test("at an age of 69 both calculators agree once everybody works until the later age", () => {
  const asked = read(JSON.parse(readFileSync(new URL("../questions/de/retirement-age-69.json", import.meta.url), "utf8")));
  assert.ok(asked.ok);
  const { changes } = asked.question, reform = REFORMS["Retirement age to 69 (+1 mo/cohort from 1965)"]!;
  const steps = [{ name: "about half", changes }, { name: "everybody", changes, options: { chances: { worksOn: 1, drawsBefore: 0 } } }];
  const [half, everybody] = compare(sources, { id: "", what: "", doc: "", measure: "", years: [2050], steps }).found[0]!.ours;
  const here = interactionOf(sources, reform, [reform], 2050);
  assert.ok(Math.abs(everybody!.rate - 100 * here.rate.combined) < 0.1 && Math.abs(everybody!.level - 100 * here.level.combined) < 0.1);
  assert.ok(half!.rate - 100 * here.rate.combined > 0.3);
});
