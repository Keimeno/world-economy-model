// node --test tools/compare-pension-laws.test.mjs     Every known difference has its source, and a planted mistake on either side is found.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, onDay, readBoth, report, SETTLED } from "./compare-pension-laws.mjs";

const both = readBoth(), rows = compare(both);
const wrong = (changed) => compare({ ...both, ...changed }).filter(({ kind, settled }) => kind !== "same" && !settled).map(({ topic }) => topic);
const inTimeline = (lever, starts, change) =>
  ({ timeline: both.timeline.map((row) => (row.lever === lever && row.starts.startsWith(starts) ? { ...row, ...change } : row)) });

test("nothing is open: where the two readings differ, a source decides, and every decision is still needed", () => {
  assert.deepEqual(rows.filter(({ kind, settled }) => kind !== "same" && !settled), []);
  assert.deepEqual(SETTLED.filter((entry) => !rows.some(({ settled }) => settled === entry)), []);
  for (const { source, page } of SETTLED) assert.ok(source.startsWith("https://") && page >= 1);
});

test("both sides give a figure for the same thing nearly everywhere, and then it is the same figure", () => {
  assert.ok(rows.filter(({ kind }) => kind === "same").length > 200);
  assert.equal(rows.filter(({ kind }) => kind === "different").length, 0);
  assert.equal(new Set(rows.map(({ topic }) => topic)).size, rows.length, "a topic stands twice");
});

test("a mistake in the timeline is found", () => {
  assert.deepEqual(wrong(inTimeline("pension_value_west", "2012-07-01", { value: "28.70" })), ["pension value, West 2012-07-01"]);
  assert.deepEqual(wrong(inTimeline("pension_contribution_rate", "2018-01-01", { value: "0.187" })).slice(0, 2), ["rate 2018", "rate 2019"]);
  assert.deepEqual(wrong(inTimeline("retirement_age", "2012", { full_from: "2029" })), ["regular age: year in which the last step is reached"]);
  assert.deepEqual(wrong(inTimeline("child_years_before_1992", "2019", { value: "2" })), ["months for a child born before 1992, from 2019-01-01"]);
  assert.deepEqual(wrong({ timeline: both.timeline.filter(({ lever }) => lever !== "pension_level_floor") }).length, 13);
});

test("a mistake in the rules is found", () => {
  const laws = both.laws.map((law) => (law.what === "retirementAge" && law.from === 1960 ? { ...law, value: 795 } : law));
  assert.deepEqual(wrong({ laws }), ["our two files on regular age, birth year 1960"]);
  const points = { ...both.points, incomeLimit: { ...both.points.incomeLimit, byYear: { ...both.points.incomeLimit.byYear, 1984: 62000 } } };
  assert.deepEqual(wrong({ points }), ["ceiling 1984, West"]);
});

test("a value holds until the next row, an ended one holds no longer, and marks stay marks", () => {
  assert.equal(onDay(both.timeline, "pension_value_west", "2010-07-01"), 27.2);
  assert.equal(onDay(both.timeline, "pension_contribution_rate_cap", "2026-07-01"), undefined);
  assert.equal(onDay(both.timeline, "pension_contribution_ceiling_west", "1970-07-01"), 21600);
});

test("the report names every difference and its source", () => {
  const text = report(rows);
  for (const { topic } of rows.filter(({ kind }) => kind !== "same")) assert.ok(text.includes(topic));
  for (const { source } of SETTLED) assert.ok(text.includes(source));
});
