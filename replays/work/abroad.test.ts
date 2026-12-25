import assert from "node:assert/strict";
import { test } from "node:test";
import { SETTINGS } from "../../blocks/work/rates.ts";
import { AHEAD, held, miss } from "../../blocks/work/replay.ts";
import { abroadCases, choice, TREND_KEPT, TREND_YEARS } from "./abroad.ts";

test("the rule was the best of nine in other countries, without Germany and without years after 2014", () => {
  const tried = TREND_YEARS.flatMap((trendYears) =>
    TREND_KEPT.map((trendKept) => ({ trendYears, trendKept, off: choice(abroadCases({ trendYears, trendKept })) })));
  const best = tried.reduce((a, b) => (b.off < a.off ? b : a));
  assert.deepEqual({ trendYears: best.trendYears, trendKept: best.trendKept }, SETTINGS);
  const cases = abroadCases(SETTINGS);
  assert.ok(cases.every((c) => c.start + c.ahead <= 2014));
  for (const ahead of AHEAD) {
    const some = cases.filter((c) => c.ahead === ahead);
    assert.ok(miss(some, "rule") < miss(some, "stays"), `${ahead} years ahead`);
    assert.ok(held(some) > 0.7 && held(some) < 0.9, `80% ranges held in ${held(some)}`);
  }
});
