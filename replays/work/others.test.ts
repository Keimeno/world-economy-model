// The second try: the stored choice is the one the rule gives, the version in use is the rule in use, and the script for the locked part works before its only run.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { nameOf, VERSIONS, IN_USE, type Case } from "./others.ts";
import { at, choose, missOf, openCases, STAYS } from "./others-open.ts";
import { score } from "./others-locked.ts";
import { casesOf, DECIDING, OPEN_UNTIL, places, VERSIONS as FIRST_TRY } from "./versions.ts";

const read = (file: string) => readFileSync(new URL(`results/${file}`, import.meta.url), "utf8"), cases = openCases();

test("the stored choice is the one the rule gives on Europe up to 2014", () => {
  assert.equal(VERSIONS.length, 12);
  assert.ok(cases.every((c) => c.start + c.ahead <= OPEN_UNTIL && c.place !== "DE"));
  assert.equal(nameOf(VERSIONS[choose(cases)]!), (JSON.parse(read("second-choice.json")) as { version: string }).version);
});

test("with its own trend and no catching up it is the rule in use, calculated in another way", () => {
  const first = casesOf(places(OPEN_UNTIL), FIRST_TRY.slice(0, 2), 1983, OPEN_UNTIL);
  const key = (c: { place: string; start: number; ahead: number }) => `${c.place} ${c.start} ${c.ahead}`;
  const before = new Map(first.map((c) => [key(c), c]));
  for (const c of cases) {
    const same = before.get(key(c))!;
    assert.ok(Math.abs(c.said[STAYS]! / same.said[0]! - 1) < 1e-9, `${key(c)}, stays`);
    // From 65 on the survey has no count. The block gives those ages one worker in 10,000 there, this file leaves them out: at most 0.01% of all.
    assert.ok(Math.abs(c.said[IN_USE]! / same.said[1]! - 1) < 1e-4, `${key(c)}: ${c.said[IN_USE]} instead of ${same.said[1]}`);
    assert.ok(Math.abs(c.low[IN_USE]! - same.swing.low) < 1e-4 && Math.abs(c.high[IN_USE]! - same.swing.high) < 1e-4, `${key(c)}, range`);
  }
});

test("rehearsal on open years: the script scores as the rules say", () => {
  const rehearsal = openCases([1, 3, 5, 10]), chosen = choose(cases), { result } = score(rehearsal, chosen);
  result.rows.forEach((row, i) => assert.equal(row.miss[0], missOf(at(cases, DECIDING[i]!), chosen)));
});

if (existsSync(new URL("results/second-locked.json", import.meta.url))) test("the locked result is stored as it came out, and its page says the same", () => {
  const stored = JSON.parse(read("second-locked.json")) as { chosen: string; cases: Case[] };
  assert.equal(score(stored.cases, VERSIONS.findIndex((version) => nameOf(version) === stored.chosen)).text, read("second-locked.md"));
});
