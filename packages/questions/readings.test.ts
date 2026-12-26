import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ends, join, readRows, type Point, type Row, type Verdict } from "./readings.ts";

const row = (lever: string, low: number | string, middle = low, high = low): Row =>
  ({ lever, low, middle, high, kind: "number", starts: "not given", condition: "", page: 3, quote: "some words", reason: "" });
const verdict = (lever: string, supported: boolean, value: number | string = 1): Verdict =>
  ({ lever, supported, low: value, middle: value, high: value, reason: "because" });

describe("two readings of one text", () => {
  it("keeps a number that both read", () => {
    assert.deepEqual(join([row("rate", 0.42)], [row("rate", 0.42)], []).changes.map(({ rows, ...change }) => ({ ...change, rows: rows.length })),
      [{ lever: "rate", low: 0.42, middle: 0.42, high: 0.42, found: "by both", same: true, rows: 2 }]);
  });
  it("takes the lower low, the higher high and the average of the middles", () => {
    const [change] = join([row("rate", 1, 4, 9)], [row("rate", 2, 5, 7)], []).changes;
    assert.deepEqual([change!.low, change!.middle, change!.high, change!.same], [1, 4.5, 9, false]);
  });
  it("asks a third reader about what only one found, and keeps the finder's numbers", () => {
    assert.throws(() => join([row("rate", 1, 2, 3)], [], []), /rate needs a third reader: only one found it/);
    const kept = join([], [row("rate", 1, 2, 3)], [verdict("rate", true, 9)]);
    assert.deepEqual([kept.changes[0]!.middle, kept.changes[0]!.found, kept.dropped], [2, "by one, a third agrees", []]);
    const gone = join([row("rate", 1, 2, 3)], [], [verdict("rate", false)]);
    assert.deepEqual([gone.changes, gone.dropped.map(({ row: { lever }, reason }) => [lever, reason])], [[], [["rate", "because"]]]);
  });
  it("lets a third reader decide between no rule and a number, and between words", () => {
    assert.throws(() => join([row("age", "none")], [row("age", 63)], []), /age needs a third reader: the two understood it in different ways/);
    assert.equal(join([row("age", "none")], [row("age", 63)], [verdict("age", true, "none")]).changes[0]!.middle, "none");
    assert.equal(join([row("couples", "alone")], [row("couples", "alone")], []).changes[0]!.middle, "alone");
    assert.throws(() => join([row("couples", "alone")], [row("couples", "joint")], []), /third reader/);
  });
  it("refuses two rows of one reader for the same lever", () => {
    assert.throws(() => join([row("rate", 1), row("rate", 2)], [], []), /one reader has 2 rows for rate/);
  });
});

describe("a table of readings", () => {
  const HEAD = "lever,low,middle,high,kind,starts,condition,page,quote,reason\n";
  it("reads numbers, none and words with commas", () => {
    assert.deepEqual(readRows(`${HEAD}rate,0.1,0.2,none,words,2026,"in steps, later",7,"so, ""bald""",why\n`),
      [{ lever: "rate", low: 0.1, middle: 0.2, high: "none", kind: "words", starts: "2026", condition: "in steps, later", page: 7, quote: `so, "bald"`, reason: "why" }]);
  });
  it("refuses other columns and broken lines", () => {
    assert.throws(() => readRows("lever,low\nrate,1\n"), /the columns have to be/);
    assert.throws(() => readRows(`${HEAD}rate,1,2\n`), /line 2 names no lever, page or quote/);
  });
});

describe("the ends of a vague text", () => {
  const VALUES = { low: 1, middle: 2, high: 4 };
  const value = (point: Point): number => VALUES[point];
  it("takes for each change the reading that is worth least or most, whichever way it works", () => {
    const { least, middle, most } = ends(["gives", "takes"], ({ gives, takes }) => 10 * value(gives) - value(takes));
    assert.deepEqual([least.worth, middle, most.worth], [6, 18, 39]);
    assert.deepEqual([least.points, most.points], [{ gives: "low", takes: "high" }, { gives: "high", takes: "low" }]);
  });
  it("stays in the middle where the ends make no difference, and without any change", () => {
    assert.deepEqual(ends(["still"], () => 7), { least: { worth: 7, points: { still: "middle" } }, middle: 7, most: { worth: 7, points: { still: "middle" } } });
    assert.equal(ends([], () => 3).most.worth, 3);
  });
  it("finds an end that lies in the middle", () => {
    const { most } = ends(["peak"], ({ peak }) => (peak === "middle" ? 5 : 1));
    assert.deepEqual([most.worth, most.points], [5, { peak: "middle" }]);
  });
});
