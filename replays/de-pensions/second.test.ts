import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { peopleIn, sum } from "../../blocks/people/history.ts";
import { project } from "../../blocks/people/project.ts";
import { openSources, startAt } from "../../cases/de/forecast.ts";
import { EDITIONS, pathOfEdition, startSecond, volumesOf } from "../../cases/de/second.ts";
import { history, MIDDLE, OLDER, officePeople, printed, startOf, WORKING } from "../people/office.ts";
import { only, OURS, pastMisses } from "./past-misses.ts";
import { AHEAD, DECIDING } from "./score-table.ts";
import { byReport, halfSteps, inputLine, REPORTS, secondMisses, show } from "./second.ts";

const page = readFileSync(new URL("SECOND.md", import.meta.url), "utf8"), sources = openSources();
/** All 21 reports take two seconds, so a few stand for them. */
const SOME = [2005, 2013, 2020];

test("the page says first that it proves nothing", () => {
  const top = page.split("## ")[0]!;
  assert.match(top, /explains the past and proves nothing/);
  assert.match(top, /untested/);
});

test("the middle and the first day of each edition are those of the comparison in replays/people", () => {
  for (const [name, { middle, start }] of Object.entries(EDITIONS)) assert.deepEqual([middle, start], [MIDDLE[name], startOf(name)], name);
});

test("from the office's own first day our reading of each old edition gives the people it printed, within 0.6%, the 15th within 0.9%", () => {
  let compared = 0;
  for (const [name, { start }] of Object.entries(EDITIONS)) {
    const people = project(peopleIn(history, start), pathOfEdition(name, history), start + 20);
    const years = new Set(printed.filter((p) => p.edition === name && p.figure === "people" && p.year >= start && p.year < start + 20).map((p) => p.year));
    for (const year of years) for (const { from, to } of [WORKING, OLDER]) {
      const theirs = officePeople(name, year, from, to), i = year + 1 - start;
      if (theirs === undefined) continue;
      const ours = sum(people.men[i]!, from, Math.min(101, to + 1)) + sum(people.women[i]!, from, Math.min(101, to + 1));
      assert.ok(Math.abs(ours / theirs - 1) < (name === "15" ? 0.009 : 0.006), `${name}, ${year}, from ${from}: ${ours} against ${theirs}`);
      compared += 1;
    }
  }
  assert.ok(compared > 200, String(compared));
});

test("the page shows what a fresh run gives for some of the reports", () => {
  const first = only(pastMisses(sources.ledger), OURS, "value").concat(only(pastMisses(sources.ledger), OURS, "covering")), second = secondMisses(sources, SOME);
  for (const report of SOME) {
    assert.ok(page.includes(byReport(report, first, second)), byReport(report, first, second));
    const line = inputLine(startAt(report, sources), startSecond(report, sources), sources);
    assert.ok(page.includes(line), line);
  }
});

test("the averages on the page are those of its table by report", () => {
  const lines = REPORTS.map((report) => page.split("\n").find((line) => line.startsWith(`| ${report} | `) && line.includes("→"))!.split(" | ").slice(1));
  const names = { value: ["Pension value, %", 1], covering: ["Covering rate, points", 2] } as const;
  DECIDING.forEach((target, t) => AHEAD.forEach((ahead, a) => {
    const pairs = lines.map((cells) => cells[t * AHEAD.length + a]!).filter((cell) => cell.includes("→")).map((cell) => cell.split(" → ").map(Number.parseFloat));
    const shown = page.split("\n").filter((line) => line.startsWith(`| ${names[target][0]} | ${ahead} | ${pairs.length} | `)).map((line) => line.split(" | ").slice(3));
    const average = (which: number, of: (x: number) => number) => pairs.reduce((all, pair) => all + of(pair[which]!), 0) / pairs.length;
    [Math.abs, (x: number) => x].forEach((of, i) => [1, 0].forEach((which, column) => {
      // Each cell is rounded, so the average of them may be off by one step.
      assert.ok(Math.abs(Number(shown[i]![column]) - average(which, of)) <= 1.01 * 10 ** -names[target][1], `${target} ${ahead}: ${shown[i]}`);
    }));
  }));
});

test("each half step changes one thing, and together they are the second version", () => {
  const first = startAt(2013, sources), second = startSecond(2013, sources), { people, correction } = halfSteps(first, second);
  const fresh = volumesOf(first, second.people, first.tooFast, sources);
  assert.deepEqual([correction.own.points, people.own.points], [first.own.points, fresh.points]);
  first.own.contributors.forEach((x, i) => {
    assert.ok(Math.abs(people.own.contributors[i]! / fresh.contributors[i]! - 1) < 1e-12, "people");
    const both = (people.own.contributors[i]! * correction.own.contributors[i]!) / x;
    assert.ok(Math.abs(both / second.own.contributors[i]! - 1) < 1e-12, show(both, 3));
  });
});
