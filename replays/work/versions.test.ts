// The choice stands as the written rule gives it, nothing later was used for it, and the script for the locked part works before its only run.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { score, type Row } from "./locked.ts";
import { choose, openCases, type Choice } from "./open.ts";
import { DECIDING, OPEN_UNTIL, rangesOf, scoreOf, VERSIONS } from "./versions.ts";

const read = (file: string) => readFileSync(new URL(`results/${file}`, import.meta.url), "utf8"), choice = JSON.parse(read("choice.json")) as Choice;
const cases = openCases();

test("the stored choice is the one the rule gives on outcomes up to 2014", () => {
  assert.equal(VERSIONS.length, 26);
  assert.equal(new Set(VERSIONS.map(({ name }) => name)).size, 26);
  assert.ok(cases.every((c) => c.start + c.ahead <= OPEN_UNTIL && c.place !== "DE"));
  assert.deepEqual(choose(cases).choice, choice);
});

test("a range uses misses of other countries only, and none that came after the start", () => {
  const c = cases.find((x) => x.start === 2004 && x.ahead === 10)!, version = 1, [, own] = rangesOf(c, version, cases);
  const tooLate = cases.map((p) => (p.place === c.place || p.start + p.ahead > c.start ? { ...p, came: 9 } : p));
  assert.deepEqual(rangesOf(c, version, tooLate)[1], own);
});

test("rehearsal on open years: the script scores as the rules say", () => {
  const { result } = score(openCases([1, 3, 5, 10]), choice), index = VERSIONS.findIndex(({ name }) => name === choice.version);
  assert.deepEqual(result.rows.map((r) => r.ahead), [...DECIDING]);
  const relative = result.rows.reduce((sum, r) => sum + r.miss.chosen / r.miss.stays, 0) / DECIDING.length;
  assert.ok(Math.abs(relative - scoreOf(cases, index, 0)) < 1e-12);
  assert.equal(result.passed.closer, result.rows.every((r) => r.miss.chosen < r.miss.byAge && r.miss.chosen < r.miss.stays));
});

if (existsSync(new URL("results/locked.json", import.meta.url))) test("the locked result is stored as it came out, and its page says the same", () => {
  const stored = JSON.parse(read("locked.json")) as { cases: Parameters<typeof score>[0]; rows: Row[]; choice: Choice };
  const again = score(stored.cases, stored.choice);
  assert.deepEqual(stored.choice, choice);
  assert.equal(again.text, read("locked.md"));
  assert.deepEqual(JSON.parse(JSON.stringify(again.result.rows)), stored.rows);
});
