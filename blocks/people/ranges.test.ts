import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readHistory, sum } from "./history.ts";
import { projectWithRanges, type Count } from "./ranges.ts";

const germany = readHistory(JSON.parse(readFileSync(new URL("../../data/facts/people/DE.json", import.meta.url), "utf8")));
const aged = (from: number, to?: number): Count => ({ men, women }, i) => sum(men[i]!, from, to) + sum(women[i]!, from, to);

test("Germany can be put back to any year since 1980", () => {
  for (let start = 1980; start <= 2026; start += 1) {
    const { middle, range } = projectWithRanges(germany, start, start + 20);
    assert.equal(middle.men.length, 21);
    assert.deepEqual(middle.men[0], germany.people.get(start)!.men);
    for (const count of [aged(0, 20), aged(20, 65), aged(65, 85), aged(85)]) {
      const { apart, together } = range(count, 20);
      const rising = [together.low, apart.low, apart.middle, apart.high, together.high];
      assert.ok(rising.every((n, i) => i === 0 || rising[i - 1]! < n), `${start}: ${rising}`);
    }
  }
});

test("ranges begin at nothing and grow", () => {
  const { range } = projectWithRanges(germany, 2005, 2025);
  const width = (years: number) => {
    const { low, high } = range(aged(65, 85), years).apart;
    return high - low;
  };
  assert.equal(width(0), 0);
  assert.ok(width(5) < width(10) && width(10) < width(20));
});

test("a ratio has its range too, though more migration lowers it and longer lives raise it", () => {
  const { at, range } = projectWithRanges(germany, 2005, 2025);
  const ratio: Count = (people, i) => aged(65)(people, i) / aged(20, 65)(people, i);
  const { apart, together } = range(ratio, 20);
  assert.ok(ratio(at({ migration: 1 }), 20) < apart.middle && ratio(at({ longevity: 1 }), 20) > apart.middle);
  assert.ok(apart.low < together.low && together.high < apart.high, "opposite effects cancel out when all are high");
  assert.ok(apart.low < ratio(at({ migration: 1 }), 20) && ratio(at({ migration: -1 }), 20) < apart.high);
});
