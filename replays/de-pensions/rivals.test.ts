import assert from "node:assert/strict";
import { test } from "node:test";
import { forecast, openSources, startAt } from "../../cases/de/forecast.ts";
import { noChange, reportRanges, reportSays } from "./rivals.ts";

const sources = openSources(), REPORTS = Array.from({ length: 21 }, (_, i) => 2005 + i);

// README.md, "When we call the forecast good", 2. No outcome is looked at: the report's own forecast is worked out once more from its own assumptions.
test("fed with a report's assumptions, the calculator meets the report: rate within 0.2 points, level within 0.3 on average, covering rate within 0.2", () => {
  const off = { rate: [] as number[], level: [] as number[], covering: [] as number[] };
  for (const report of REPORTS) {
    const said = reportSays(sources.ledger, report), rows = forecast(startAt(report, sources), { pay: "report", contributors: "report", points: "report" });
    assert.deepEqual(said.map(({ year }) => year), rows.map(({ year }) => year));
    said.slice(1).forEach((theirs, i) => {
      const own = rows[i + 1]!;
      off.rate.push(Math.abs(own.accounts.rate - theirs.rate));
      off.level.push(Math.abs(own.level - theirs.level));
      off.covering.push(Math.abs(own.covering - theirs.covering));
    });
  }
  const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  assert.equal(off.rate.length, 21 * 14);
  assert.ok(mean(off.rate) < 0.002, `${mean(off.rate)}`);
  assert.ok(mean(off.level) < 0.003, `${mean(off.level)}`);
  assert.ok(mean(off.covering) < 0.002, `${mean(off.covering)}`);
});

test("no change: rates stay, the value grows as in the ten years before", () => {
  const said = reportSays(sources.ledger, 2010), same = noChange(said, sources.world.facts), { pensionValue } = sources.world.facts;
  assert.equal(new Set(same.map(({ covering, rate }) => `${covering} ${rate}`)).size, 1);
  assert.equal(same[0]!.value, 27.2);
  assert.ok(Math.abs(same[10]!.value / 27.2 - 27.2 / pensionValue(2000, "DE-W")) < 1e-9);
});

test("the report's range is that of its nine variants, for what it prints in all nine", () => {
  const early = reportRanges(sources.ledger, 2005).get(2019)!, late = reportRanges(sources.ledger, 2025).get(2039)!;
  assert.deepEqual(Object.keys(early), ["rate"]);
  assert.deepEqual(Object.keys(late), ["value", "rate", "level"]);
  for (const report of REPORTS) for (const { rate } of reportRanges(sources.ledger, report).values()) {
    assert.ok(rate!.low <= rate!.middle && rate!.middle <= rate!.high);
  }
});
