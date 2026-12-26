import assert from "node:assert/strict";
import { test } from "node:test";
import { openSources } from "./forecast.ts";
import { evaluateReform, interactionOf, REFORMS, TODAY } from "./reforms.ts";

const sources = openSources();
const FAST = { n: 15, seed: 7 };

test("no reform produces zero difference across every metric and draw", () => {
  const res = evaluateReform(sources, TODAY, FAST);
  for (const year of [2040, 2050]) {
    for (const metric of ["rate", "level", "federal", "workerNet", "pensionerNet"] as const) {
      const { apart, together } = res.byYear[year]![metric];
      assert.deepEqual([apart.low, apart.middle, apart.high], [0, 0, 0], `${year} ${metric} apart`);
      assert.deepEqual([together.low, together.middle, together.high], [0, 0, 0], `${year} ${metric} together`);
    }
    assert.deepEqual(res.middleEuros[year], { workerNet: 0, pensionerNet: 0 });
  }
});

test("extending the 48% floor permanently raises pension level, net pensions, and federal spending", () => {
  const res = evaluateReform(sources, REFORMS["Keep 48% floor permanently (§ 291b)"]!, FAST);
  const y2040 = res.byYear[2040]!, y2050 = res.byYear[2050]!;
  assert.ok(y2040.level.apart.middle > 0.01, `2040 level diff ${y2040.level.apart.middle}`);
  assert.ok(y2050.level.apart.middle > y2040.level.apart.middle, "gap widens by 2050");
  assert.ok(y2050.federal.apart.middle > 0.004, `2050 federal share diff ${y2050.federal.apart.middle}`);
  assert.ok(y2050.pensionerNet.apart.middle > 50, `2050 pensioner gain ${y2050.pensionerNet.apart.middle}`);
  assert.ok(Math.abs(y2050.pensionerNet.apart.middle - res.middleEuros[2050]!.pensionerNet) < 40);
  // Linked draws widen the range of the federal bill compared with independent draws.
  assert.ok(y2050.federal.together.high - y2050.federal.together.low > y2050.federal.apart.high - y2050.federal.apart.low);
});

test("raising retirement age to 69 lowers the contribution rate and federal burden and boosts take-home pay", () => {
  const res = evaluateReform(sources, REFORMS["Retirement age to 69 (+1 mo/cohort from 1965)"]!, FAST);
  const y2050 = res.byYear[2050]!;
  assert.ok(y2050.rate.apart.middle < -0.002, `2050 rate diff ${y2050.rate.apart.middle}`);
  assert.ok(y2050.federal.apart.middle < -0.001, `2050 federal diff ${y2050.federal.apart.middle}`);
  assert.ok(y2050.workerNet.apart.middle > 0, `2050 worker net diff ${y2050.workerNet.apart.middle}`);
  assert.ok(res.middleEuros[2050]!.workerNet > 0);
});

test("capping the contribution rate at 20% lowers worker contributions and shifts costs to the federal budget", () => {
  const res = evaluateReform(sources, REFORMS["Cap contribution rate at 20% (§ 287 (2))"]!, FAST);
  const y2050 = res.byYear[2050]!;
  assert.ok(y2050.rate.apart.middle < -0.01, `2050 rate diff ${y2050.rate.apart.middle}`);
  assert.ok(y2050.federal.apart.middle > 0.005, `2050 federal diff ${y2050.federal.apart.middle}`);
  assert.ok(y2050.workerNet.apart.middle > 15, `2050 worker net gain ${y2050.workerNet.apart.middle}`);
});

test("more migration lowers the contribution rate and raises the pension level", () => {
  const res = evaluateReform(sources, REFORMS["100,000 more net migrants a year"]!, FAST);
  const y2050 = res.byYear[2050]!;
  assert.ok(y2050.rate.apart.middle < -0.002, `2050 rate diff ${y2050.rate.apart.middle}`);
  assert.ok(y2050.level.apart.middle > 0.002, `2050 level diff ${y2050.level.apart.middle}`);
});

test("combining permanent 48% floor with retirement age 69 has a real interaction: higher age cuts the cost of the floor", () => {
  const floor = REFORMS["Keep 48% floor permanently (§ 291b)"]!;
  const age69 = REFORMS["Retirement age to 69 (+1 mo/cohort from 1965)"]!;
  const combined = REFORMS["Combined: 48% floor + retirement age to 69"]!;
  const inter = interactionOf(sources, combined, [floor, age69], 2050);
  // Adding retirement age 69 raises the formula pension level, so the 48% floor costs less federal money when paired with it.
  assert.ok(inter.federal.interaction < 0, `expected negative federal cost interaction, got ${inter.federal.interaction}`);
  assert.ok(Math.abs(inter.federal.combined - (inter.federal.sumOfParts + inter.federal.interaction)) < 1e-12);
});
