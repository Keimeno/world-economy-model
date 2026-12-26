import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bySex, OLDEST } from "../../blocks/people/history.ts";
import type { Path } from "../../blocks/people/project.ts";
import {
  causeTable, censusYears, CHECK, casesOf, choose, corrections, driftTable, fading, fallTable, files, forecast, forecastAll, futureTable, germanCauses, historyOf,
  IN_USE, inGroup, nameOf, OPEN, outcomeTable, rangeTable, shareTable, trialOf, trials, versionTable, written,
} from "./older.ts";
import { casesOf as casesOfBlock } from "./replay.ts";

const page = readFileSync(new URL("OLDER.md", import.meta.url), "utf8"), chosen = written(page)!, germany = historyOf("DE");
/** What fails is printed as it should stand in OLDER.md. */
const inPage = (text: string) => assert.ok(page.includes(text), `OLDER.md should hold this table:\n${text}\n`);
const near = (a: number, b: number, within: number) => assert.ok(Math.abs(a - b) <= within, `${a} is not ${b}`);
const open = casesOf(OPEN), check = casesOf(CHECK), openTrials = trials(open), checkTrials = trials(check);

test("the version in use is the forecast of blocks/people, middle and ranges", () => {
  const block = files.flatMap((file) => casesOfBlock(file, OPEN.starts)), key = (c: { place: string; start: number; ahead: number }) => `${c.place} ${c.start} ${c.ahead}`;
  const known = new Map(block.map((c) => [key(c), c.apart.slice(2)]));
  for (const row of forecastAll(open, IN_USE, true)) row.ranges!.forEach((range, i) => {
    const same = known.get(key(row))![i]!;
    for (const part of ["low", "middle", "high"] as const) near(range[part] / same[part], 1, 1e-12);
  });
});

test("open part and check share no outcome", () => {
  assert.ok(open.every((c) => c.start <= 2000 && c.start + c.ahead <= 2014));
  assert.ok(check.every((c) => c.start >= 2005 && c.start + c.ahead >= 2015));
});

test("a fall that keeps 0.98 of itself adds up as written, from the first year after the last known one", () => {
  const ages = (n: number) => bySex(() => new Float64Array(OLDEST + 1).fill(n));
  const path: Path = { longevity: { year: 2000, rates: ages(0.1), fall: ages(0.02), drift: 0 },
    births: { year: 2000, perWoman: 0, drift: 0, alive: bySex(() => 1) }, migration: ages(0) };
  const after = (years: number) => fading(path, 0.98)(2000 + years).longevity.fall.men[70]! * years;
  near(after(1), 0.02 * 0.98, 1e-12);
  near(after(3), 0.02 * (0.98 + 0.98 ** 2 + 0.98 ** 3), 1e-12);
});

test("Germany's census of 2011 corrected what the statistics office's two counts of 31 December 2010 show: 14,892.6 and 1,951.8 thousand became less", () => {
  assert.deepEqual(censusYears(germany), [1971, 1988, 2011, 2023]);
  const [, old, oldest] = corrections(germany, 2015).at(-1)!.by, now = { men: [germany.people.get(2011)!.men], women: [germany.people.get(2011)!.women] };
  [[14_892.6, old!], [1_951.8, oldest!]].forEach(([before, by], group) =>
    near(Math.exp(by!), inGroup({ place: "DE", from: 2011, ...now }, 0, group) / (1000 * before!), 0.002));
});

test("the drift knows only censuses up to the start, and lowers the count at the next one", () => {
  assert.deepEqual(corrections(germany, 2010).map((c) => c.census), [1988]);
  const [plain, drift] = [false, true].map((d) => forecast(germany, 2015, 2025, { ...IN_USE, drift: d }).middle);
  assert.equal(inGroup(drift!, 7, 1), inGroup(plain!, 7, 1));
  assert.ok(inGroup(drift!, 8, 1) < inGroup(plain!, 8, 1));
});

test("the four causes add up to the miss, and they stand in OLDER.md", () => {
  const causes = germanCauses();
  for (const c of causes) near(c.count + c.thinner + c.deaths + c.migration, c.forecast - c.came, 0.01);
  inPage(shareTable(causes));
  inPage(causeTable(causes));
  inPage(driftTable(["DE"], 2026));
  inPage(fallTable(germany, [1995, 2005, 2010, 2015]));
});

test("the choice is the one the open part gives", () => {
  assert.equal(nameOf(choose(openTrials).version), nameOf(chosen));
  inPage(versionTable(openTrials));
});

test("the check: a lower average miss than the version in use, though not the lowest of all", () => {
  assert.ok(trialOf(checkTrials, chosen).score.all < trialOf(checkTrials, IN_USE).score.all);
  inPage(versionTable(checkTrials));
});

test("ranges, years of outcomes and Germany from 2026 on", () => {
  const two = [IN_USE, chosen];
  for (const [name, cases] of [["open", open], ["check", check]] as const) {
    inPage(rangeTable(name, cases, two));
    inPage(outcomeTable(cases, two));
  }
  inPage(futureTable(germany, 2026, two));
});
