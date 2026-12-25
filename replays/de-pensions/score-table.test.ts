import assert from "node:assert/strict";
import { test } from "node:test";
import type { Outcome, Outcomes } from "./outcomes.ts";
import type { Said } from "./rivals.ts";
import { casesOf, NO_CHANGE, rangeFromMisses, REPORT, scoreRanges, scores, type Case, type Forecast } from "./score-table.ts";

const near = (is: number, should: number) => assert.ok(Math.abs(is - should) < 1e-9, `${is} instead of ${should}`);
const YEARS = [2010, 2011, 2012, 2013, 2014];
/** Everything stays: value 100, all rates 20%, level 50%. */
const flat = (value: number): ReadonlyMap<number, Outcome> =>
  new Map(YEARS.map((year) => [year, { value, doc: "x", page: "1", published: `${year + 1}-11-01` }]));
const came: Outcomes = { value: flat(100), covering: flat(0.2), rate: flat(0.2), level: flat(0.5) };
/** Off by the same share in the value and the same points in the covering rate in all years but its own. */
const off = (method: string, report: number, value: number, covering: number): Forecast => ({
  method, report, published: `${report}-11-15`, ranges: new Map(),
  said: YEARS.filter((year) => year >= report).map((year): Said => {
    const wrong = year === report ? 0 : 1;
    return { year, value: 100 * (1 + wrong * value), covering: 0.2 + wrong * covering, rate: 0.2, level: 0.5 };
  }),
});

test("cases are the years after the report, up to the last outcome allowed", () => {
  const cases = casesOf([off(REPORT, 2010, 0.02, 0.01)], came, 2012).filter((c) => c.target === "value");
  assert.deepEqual(cases.map((c) => [c.year, c.ahead]), [[2011, 1], [2012, 2]]);
  cases.forEach((c) => near(c.miss, 0.02));
});

test("both targets count the same, each against the report", () => {
  const forecasts = [off("half", 2010, -0.01, 0.01), off(REPORT, 2010, 0.02, -0.01), off(NO_CHANGE, 2010, 0.04, 0.03)];
  const [first, second, third] = scores(casesOf(forecasts, came, 2014));
  assert.deepEqual([first!.method, second!.method, third!.method], ["half", REPORT, NO_CHANGE]);
  near(first!.together, 0.75);
  near(first!.better.value.better, 0.5);
  near(second!.together, 1);
  near(third!.together, 2.5);
  near(first!.misses.value.get(2)!, 0.01);
  near(first!.rise, 0.01);
  assert.equal(first!.misses.value.get(10), undefined);
});

test("forecasts on different cases are not compared", () => {
  assert.throws(() => scores(casesOf([off("other", 2011, 0, 0.01), off(REPORT, 2010, 0.02, 0.01)], came, 2014)), /same cases/);
});

test("a range from misses uses only the same method, earlier reports and outcomes printed by the day of the report", () => {
  const miss = (over: Partial<Case>): Case => ({
    method: "a", report: 2005, published: "", target: "covering", year: 2006, ahead: 1,
    said: 0.2, now: 0.2, came: 0.2, known: "2007-11-01", miss: 0.01, ...over,
  });
  const now = miss({ report: 2010, published: "2010-11-01", ahead: 4 });
  const nine = Array.from({ length: 9 }, (_, i) => miss({ report: 2005 + (i % 5), miss: i % 2 ? 0.01 : -0.01 }));
  const { low, high } = rangeFromMisses(nine, now)!;
  near(high, 0.22); // the root of four years ahead is 2
  near(low, 0.18);
  assert.equal(rangeFromMisses(nine.slice(1), now), undefined);
  const useless = [{ method: "b" }, { target: "rate" as const }, { report: 2010 }, { report: 2011 }, { known: "2010-11-02" }].map((x) => miss(x));
  assert.equal(rangeFromMisses([...nine.slice(1), ...useless], now), undefined);
  // A value is off by a share of itself.
  const values = nine.map((c) => ({ ...c, target: "value" as const }));
  near(rangeFromMisses(values, { ...now, target: "value", said: 30 })!.high, 30.6);
});

test("the score of a range: width plus ten times the distance outside, for the value in shares of what came", () => {
  const [one] = casesOf([off(REPORT, 2013, 0.02, 0)], came, 2014).filter((c) => c.target === "value");
  const scored = (low: number, high: number) => scoreRanges([{ ...one!, range: { low, middle: (low + high) / 2, high } }])!;
  const [inside, outside] = [scored(99, 103), scored(101, 103)];
  near(inside.score, 0.04);
  near(outside.score, 0.12);
  assert.deepEqual([inside.held, outside.held], [1, 0]);
  assert.throws(() => scoreRanges([one!]), /without a range/);
  assert.equal(scoreRanges([]), undefined);
});
