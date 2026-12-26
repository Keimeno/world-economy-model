import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { run } from "./model.mjs";
import { answer, bothRanges, check } from "./run.mjs";

const scenario = JSON.parse(readFileSync(new URL("ai-2030.json", import.meta.url), "utf8"));

test("the model gives the three published scenarios within 0.7 points", () => {
  const PUBLISHED = [ // Korinek and others 2026: assumptions, output, labour's share
    [{ reach: 0.2, use: 0.2, gain: 0.3, automate: 0.5, newWork: 0.5, work: 0.99896 }, 1.6, 59.4],
    [{ reach: 0.3, use: 0.4, gain: 0.45, automate: 0.75, newWork: 0.25, work: 0.99168 }, 8.3, 56.1],
    [{ reach: 0.5, use: 0.6, gain: 0.8, automate: 0.9, newWork: 0, work: 0.9158 }, 32.4, 45.2],
  ];
  for (const [assumed, output, share] of PUBLISHED) {
    const result = run(assumed);
    assert.ok(Math.abs(result.output - output) < 0.7 && Math.abs(result.labour_share - share) < 0.1, JSON.stringify(result));
  }
});

test("the scenario for 2030 still gives the numbers that PLAN.md and DECISIONS.md quote", () => {
  const { low, high } = answer(scenario)[0];
  assert.deepEqual([low.toFixed(1), high.toFixed(1)], ["2.6", "12.6"]);
});

test("moving together the ranges are wider, and the order of the levers changes nothing", () => {
  const both = bothRanges(scenario), reversed = bothRanges({ ...scenario, changes: scenario.changes.toReversed() });
  assert.deepEqual(both.map(({ apart, together }) => [apart, together]), reversed.map(({ apart, together }) => [apart, together]));
  for (const { outcome, apart, together } of both) assert.ok(together.high - together.low > apart.high - apart.low, outcome);
  const { low, high } = both[0].together;
  assert.deepEqual([low.toFixed(1), high.toFixed(1)], ["1.5", "32.7"]);
});

test("mistakes in a scenario are refused with a reason", () => {
  const broken = (change) => check({ ...scenario, changes: [{ ...scenario.changes[0], ...change }] }).join();
  assert.deepEqual(check(scenario), []);
  assert.match(broken({ lever: "raech" }), /no lever "raech"/);
  assert.match(broken({ value: { low: 0, middle: 0.5, high: 9 } }), /must be between/);
  assert.match(broken({ value: { low: 0.5, middle: 0.3, high: 0.9 } }), /must rise/);
  assert.match(broken({ source: "" }), /needs a source/);
});
