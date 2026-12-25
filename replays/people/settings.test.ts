import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { average, intervalScore } from "../../packages/runner/index.ts";
import type { PlaceFile } from "../../blocks/people/history.ts";
import { SETTINGS, type Settings } from "../../blocks/people/learn.ts";
import { AHEAD, casesOf, CHOSEN_UP_TO, GROUPS, STARTS, type Case } from "./replay.ts";

const folder = new URL("../../data/facts/people/", import.meta.url);
const files = readdirSync(folder).filter((name) => name.endsWith(".json")).map((name): PlaceFile => JSON.parse(readFileSync(new URL(name, folder), "utf8")));
const starts = STARTS.filter((start) => start <= CHOSEN_UP_TO);

/** Miss of the middle (20 and older) and score of the ranges (all ages), both as a share of what the simple rule misses. */
function scores(settings: Settings): { middle: number; ranges: number } {
  const cases = files.flatMap((file) => casesOf(file, starts, settings));
  const parts = AHEAD.flatMap((ahead) => {
    const some = cases.filter((c) => c.ahead === ahead), shocks = some.map((c) => c.start);
    return GROUPS.map((_, i) => {
      const of = (score: (c: Case) => number) => average(some.map((c) => score(c) / c.came[i]!), shocks);
      const simple = of((c) => Math.abs(c.simple[i]! - c.came[i]!)), middle = of((c) => Math.abs(c.apart[i]!.middle - c.came[i]!));
      return { group: i, middle: middle / simple, ranges: of((c) => intervalScore(c.apart[i]!, c.came[i]!)) / simple };
    });
  });
  const mean = (list: readonly number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  return { middle: mean(parts.filter((p) => p.group > 0).map((p) => p.middle)), ranges: mean(parts.map((p) => p.ranges)) };
}

const STEPS = {
  middle: { rateYears: 1, fallYears: 5, ownFall: 0.25, usualFall: 0.01, oldestFall: 0.25, moveMemory: 0.05 },
  ranges: { deathDrift: 0.0025, birthDrift: 0.015, moveSpread: 0.0005, swingShare: 0.15 },
};

test(`on starts up to ${CHOSEN_UP_TO} no step away from the settings does better by more than a thousandth`, () => {
  const chosen = scores(SETTINGS);
  for (const kind of ["middle", "ranges"] as const) {
    for (const [name, step] of Object.entries(STEPS[kind])) {
      for (const change of [-step, step]) {
        const settings = { ...SETTINGS, [name]: SETTINGS[name as keyof Settings] + change }, better = 1 - scores(settings)[kind] / chosen[kind];
        assert.ok(better < 0.001, `${name} ${settings[name as keyof Settings]} is better by ${better}`);
      }
    }
  }
});

test("migration: letting all past years count the same does clearly worse, so recent years go on counting most", () => {
  assert.ok(scores({ ...SETTINGS, moveMemory: 1 }).middle / scores(SETTINGS).middle > 1.05);
});
