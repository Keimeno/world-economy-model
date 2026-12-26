import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { against, DAYS, follow, openAll, startOn, YEARS } from "./replay.ts";
import { looks, table, valuesByHand } from "./second-look.ts";

const all = openAll();

test("the pension values of 2009 to 2012, worked out from the law without the calculator, are those of the replay to the cent", () => {
  for (const day of DAYS) {
    const start = startOn(day, all);
    for (const downturn of [undefined, against(day, all, start.input.to)]) {
      const rows = follow(start, downturn), byHand = valuesByHand(start, downturn, new Map(rows.map(({ year, accounts }) => [year, accounts.rate])));
      assert.deepEqual(YEARS.map((year) => rows.find((row) => row.year === year)!.value), YEARS.map((year) => byHand.get(year)));
    }
  }
});

test("no figure of the ledger in the start was published after the report of 2008", () => {
  for (const day of DAYS) assert.deepEqual(startOn(day, all).used.filter(({ published }) => published > "2008-11-21"), []);
});

test("of all readings only the one that leaves out the forecasts of April passes", () => {
  assert.deepEqual(looks(all).filter(({ passed }) => passed).map(({ name }) => name), ["April: as if nothing new had come since January"]);
});

test("RESULT.md shows the table as it comes out", () => {
  const page = readFileSync(new URL("RESULT.md", import.meta.url), "utf8");
  for (const line of table(all)) assert.ok(page.includes(line), line);
});
