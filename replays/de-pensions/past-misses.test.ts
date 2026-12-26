import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { closest, correctedBy, expected, heldBy, longest, only, pastMisses, reportsAt, t90, VIEWS, WAYS, type Miss, widened, type View } from "./past-misses.ts";

const misses = pastMisses(), ours = only(misses, "ours", "value");
/** A method that is always off by `miss(report)`, one year ahead. */
const madeUp = (miss: (report: number) => number): Miss[] =>
  Array.from({ length: 21 }, (_, i) => ({ method: "ours", target: "value", report: 2005 + i, ahead: 1, miss: miss(2005 + i) }));

test("the misses are those of the locked page: same cases, same averages", () => {
  const page = readFileSync(new URL("results/locked.md", import.meta.url), "utf8");
  const locked = (method: "ours" | "report") => only(misses, method, "value").filter((m) => m.report >= 2015);
  const average = (list: readonly Miss[]) => (100 * list.reduce((sum, m) => sum + Math.abs(m.miss), 0)) / list.length;
  assert.equal(locked("ours").length, 66);
  assert.ok(page.includes(`points ours | 0.960 | ${average(locked("ours")).toFixed(2)} |`));
  assert.ok(page.includes(`| report | 1.000 | ${average(locked("report")).toFixed(2)} |`));
});

test("Student's t, where the point has a closed form", () => {
  assert.ok(Math.abs(t90(1) - Math.tan(0.4 * Math.PI)) < 1e-6);
  assert.ok(Math.abs(t90(2) - 0.8 * Math.sqrt(2 / (1 - 0.64))) < 1e-6);
});

test("a forecast that is always too low gives a range on one side only", () => {
  const { low, high, mean } = expected(madeUp((report) => -0.01 - 0.001 * (report % 3)), 1, "neighbouring years")!;
  assert.ok(low < high && high < 0 && mean > low && mean < high);
});

test("no range where fewer than nine reports reach", () => {
  assert.equal(longest(ours), 13);
  assert.equal(reportsAt(ours, 14), 8);
  assert.equal(expected(ours, 14, "all years by root"), undefined);
});

test("a test never sees the report itself, its neighbours or, in the second view, anything later", () => {
  const tested = ours.find((m) => m.report === 2015 && m.ahead === 3)!;
  assert.ok(VIEWS["others left"](ours, tested).every((m) => m.report < 2013 || m.report > 2017));
  assert.ok(VIEWS["known then"](ours, tested).every((m) => m.report + m.ahead < 2015));
});

test("a steady miss can be corrected, a miss that changes its sign cannot", () => {
  const steady = correctedBy(madeUp(() => 0.02), "neighbouring years"), turning = correctedBy(madeUp((r) => (r < 2015 ? 0.02 : -0.02)), "neighbouring years");
  assert.ok(Math.abs(steady.asItWas - 0.02) < 1e-12 && steady.corrected < 1e-12);
  assert.ok(turning.corrected > turning.asItWas);
});

test("the way that is used, and what the README of the prediction says about it", () => {
  const way = closest(misses), share = (target: "value" | "covering" | "rate") => Math.round(100 * heldBy(only(misses, "ours", target), way).held);
  assert.equal(way, "all years by root");
  assert.ok(way in WAYS);
  assert.deepEqual([share("value"), share("covering"), share("rate")], [78, 61, 66]);
});

test("widened ranges hold in 80% of the cases left out, and the README says how they do with only what was known then", () => {
  const way = closest(misses), readme = readFileSync(new URL("../../predictions/de-pensions/README.md", import.meta.url), "utf8");
  const of = (target: "value" | "covering") => {
    const own = only(misses, "ours", target), by = widened(own, way), held = (view: View) => Math.round(100 * heldBy(own, way, view, () => true, by).held);
    assert.ok(held(VIEWS["others left"]) >= 80);
    return { by, then: held(VIEWS["known then"]) };
  };
  const [value, costs] = [of("value"), of("covering")];
  assert.deepEqual([value.by, costs.by], [1.1, 1.5]);
  assert.ok(readme.includes(`held in ${value.then}% and ${costs.then}%`));
});
