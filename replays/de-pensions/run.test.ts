// The locked part itself never runs here. Its path is tested with a made-up result and with open reports that are declared to be locked.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { pathToFileURL } from "node:url";
import { CHOICES, openSources } from "../../cases/de/forecast.ts";
import { outcomes } from "./outcomes.ts";
import { openPage } from "./pages.ts";
import { LOCKED, lockedPart, OPEN, openPart, readDecision, runLocked, type Decision, type Guard, type LockedResult } from "./run.ts";

const sources = openSources(), came = outcomes(sources.ledger);
const DECISION: Decision = { pay: "halfway", contributors: "average", points: "ours", ranges: "misses" };

function guardIn(t: TestContext, decision: unknown = DECISION): Guard {
  const folder = mkdtempSync(join(tmpdir(), "replay-"));
  t.after(() => rmSync(folder, { recursive: true }));
  const home = pathToFileURL(`${folder}/`), choice = new URL("choice.json", home);
  if (decision) writeFileSync(choice, JSON.stringify(decision));
  return { results: new URL("results/", home), choice, isCommitted: () => true, codeIsCommitted: () => true, commit: () => "abc1234", today: "2026-12-25" };
}
const mustNotRun = () => assert.fail("it was scored");
const twoReports = (decision: Decision): LockedResult => lockedPart([2012, 2013], [2005, 2006, 2007, 2008, 2009, 2010, 2011], decision, sources, came, 20);

test("the parts do not overlap", () => {
  assert.deepEqual([OPEN[0], OPEN.at(-1), LOCKED[0], LOCKED.at(-1)], [2005, 2014, 2015, 2025]);
});

test("the open part refuses a locked report before it calculates anything", () => {
  const untouchable = new Proxy(sources, { get: () => mustNotRun() });
  for (const report of LOCKED) assert.throws(() => openPart([2014, report], CHOICES, untouchable, came, 1), new RegExp(`${report} is locked`));
});

test("the open part scores choices and rivals on the same cases and writes them down", () => {
  const result = openPart([2009, 2013], CHOICES.slice(0, 2), sources, came, 10), page = openPage(result, came);
  assert.equal(result.choosing.length, 4);
  assert.ok(result.forecasts.every(({ report }) => OPEN.includes(report)));
  assert.equal(result.choosing.find((s) => s.method === "report")!.together, 1);
  for (const { method } of result.choosing) assert.ok(page.includes(`| ${method} |`), method);
  assert.ok(!/undefined|NaN/.test(page));
});

test("locked: no run without a decision, without a commit, or with a choice that is none of the 27", (t) => {
  assert.throws(() => runLocked(guardIn(t, null), mustNotRun), /choice.json is missing/);
  assert.throws(() => runLocked({ ...guardIn(t), isCommitted: () => false }, mustNotRun), /choice.json has to be committed/);
  assert.throws(() => runLocked({ ...guardIn(t), codeIsCommitted: () => false }, mustNotRun), /code and figures have to be committed/);
  assert.throws(() => runLocked(guardIn(t, { ...DECISION, pay: "mine" }), mustNotRun), /no choice of the README/);
  assert.throws(() => readDecision(JSON.stringify({ ...DECISION, ranges: "wide" })), /no choice of the README/);
});

test("locked: runs once, again only with a reason, and every run is in the log", (t) => {
  const guard = guardIn(t), log = () => readFileSync(new URL("log.csv", guard.results), "utf8").trim().split("\n");
  const { decision, reports, scores, ranges } = runLocked(guard, twoReports);
  assert.deepEqual([decision, reports, scores.length], [DECISION, [2012, 2013], 3]);
  assert.ok(ranges.value.cases === 27 && ranges.covering.cases === 25, "every year has a range from the earlier misses");
  assert.match(readFileSync(new URL("locked.md", guard.results), "utf8"), /\| pay halfway, contributors average, points ours \|/);
  assert.ok(existsSync(new URL("locked.json", guard.results)));
  assert.throws(() => runLocked(guard, mustNotRun), /has been run/);
  assert.throws(() => runLocked({ ...guard, again: "  " }, mustNotRun), /has been run/);
  const chosen = '"pay halfway, contributors average, points ours; ranges misses"', read = (name: string) => readFileSync(new URL(name, guard.results), "utf8");
  assert.deepEqual(log(), ["date,commit,choice,reason", `2026-12-25,abc1234,${chosen},"first run"`]);
  const first = read("locked.json");
  writeFileSync(guard.choice, JSON.stringify({ ...DECISION, points: "report" }));
  runLocked({ ...guard, again: 'a "wrong" figure' }, twoReports);
  assert.equal(log().at(-1), '2026-12-25,abc1234,"pay halfway, contributors average, points report; ranges misses","a ""wrong"" figure"');
  assert.equal(read("locked.json"), first, "a later run does not replace the first result");
  assert.match(read("locked-2.md"), /"points":"report"/);
});

test("locked: a run that breaks off is in the log and counts", (t) => {
  const guard = guardIn(t);
  assert.throws(() => runLocked(guard, () => { throw new Error("broke off"); }), /broke off/);
  assert.throws(() => runLocked(guard, mustNotRun), /has been run/);
});
