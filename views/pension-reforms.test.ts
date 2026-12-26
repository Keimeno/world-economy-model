import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../cases/de/forecast.ts";
import { REPORTED } from "../cases/de/reforms.ts";
import { effectTable, interactionTable, runAll } from "./pension-reforms.ts";

const sources = openSources();
const doc = readFileSync(new URL("PENSION-REFORMS.md", import.meta.url), "utf8");

test("PENSION-REFORMS.md holds the tables produced by today's code", () => {
  const results = runAll(sources);
  for (const year of REPORTED) {
    assert.ok(doc.includes(effectTable(results, year)), `run node views/pension-reforms.ts and update the ${year} table in PENSION-REFORMS.md`);
  }
  assert.ok(doc.includes(interactionTable(sources)), "run node views/pension-reforms.ts and update the interaction table in PENSION-REFORMS.md");
});
