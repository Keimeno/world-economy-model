import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { openLedger } from "../../cases/de/facts.ts";
import { forecast, openSources, startAt } from "../../cases/de/forecast.ts";
import { startSecond } from "../../cases/de/second.ts";
import { average, METHODS, only, pastMisses } from "../../replays/de-pensions/past-misses.ts";
import { added, HEAD, nextRise, ratesIfCostsMiss, reserveMisses, SECOND, toLine, type Row } from "./make.ts";

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
const [head, ...lines] = read("predictions.csv").trim().split("\n");
const rows = lines.map((line) => Object.fromEntries(head!.split(",").map((name, i) => [name, line.split(",")[i]!])));
const ledger = openLedger(), rise = nextRise(ledger);

test("every row of the file is complete, and no id stands twice", () => {
  assert.equal(head, HEAD);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const row of rows) {
    const [low, middle, high] = [row.low, row.middle, row.high].map((x) => (x === "" ? undefined : Number(x)));
    assert.ok(Number.isFinite(middle), row.id);
    assert.equal(low === undefined, high === undefined, row.id);
    if (low !== undefined) assert.ok(low <= middle! && middle! <= high!, row.id);
    for (const name of ["made", "about", "method", "known_when", "source"]) assert.ok(row[name], `${row.id}: ${name}`);
  }
});

test("our method, the report and no change stand next to each other for every figure that is still open", () => {
  const open = Map.groupBy(rows.filter((r) => r.method !== "already set"), (r) => `${r.figure} ${r.about}`);
  for (const [about, some] of open) {
    const methods = new Set(some.map((r) => r.method));
    assert.ok(["ours", "report", "no change"].every((method) => methods.has(method)), about);
  }
});

test("rows that stand in the file are never touched, only missing ones are added", () => {
  const row = (about: string, middle: number): Row => ({ figure: "pension_value", about, middle, method: "ours", known: "later", source: "a paper" });
  const before = `${HEAD}\n${toLine(row("2030-07-01", 48))}48.5\n`, after = added(before, [row("2030-07-01", 50), row("2031-07-01", 51)].map(toLine));
  assert.ok(after.startsWith(before));
  assert.equal(after.slice(before.length), `${toLine(row("2031-07-01", 51))}\n`);
});

test("the 57 rows made before the second version stand first in the file, to the letter apart from outcomes", () => {
  const before = lines.slice(0, 57).map((line) => line.slice(0, line.lastIndexOf(",") + 1)), file = [head, ...before].map((line) => `${line}\n`).join("");
  assert.equal(createHash("sha256").update(file).digest("hex"), "aac3eae1a5150f5d81adedf38f15755b614a550d0df48454b5f6a952b5b30f2d");
  assert.ok(before.every((line) => !line.includes(SECOND)));
});

test("the second version stands next to the first in the years asked for, and its middle values come from its own calculation", () => {
  const second = rows.filter((r) => r.method === SECOND), start = startSecond(2026, openSources());
  const said = new Map(forecast(start, { pay: "report", contributors: "ours", points: "ours" }).map((row) => [String(row.year), row]));
  assert.deepEqual(second.map((r) => `${r.figure} ${r.about!.slice(0, 4)}`), [
    ...[2028, 2030, 2035, 2040].map((year) => `pension_value ${year}`), ...[2028, 2029, 2030, 2035, 2040].map((year) => `contribution_rate ${year}`),
    ...[2035, 2040].map((year) => `level_before_tax ${year}`),
  ]);
  for (const { figure, about, middle, low } of second) {
    const year = about!.slice(0, 4), { value, level, accounts } = said.get(year)!;
    assert.equal(middle, figure === "pension_value" ? value.toFixed(2) : (figure === "contribution_rate" ? accounts.rate : level).toFixed(3), `${figure} ${year}`);
    // Fewer than nine of the old reports reach 14 years ahead.
    assert.equal(low === "", year === "2040", `${figure} ${year}`);
  }
});

test("the prediction for July 2027 has nothing of the second version", () => {
  const next = rows.filter((r) => r.about === "2027-07-01");
  assert.deepEqual(next.map((r) => [r.method, r.middle]), [["ours from parts", "44.33"], ["ours", "44.26"], ["report", "44.26"], ["no change", "43.96"]]);
  assert.equal(rise.value.middle.toFixed(2), "44.33");
});

test("with the government's growth of pay the parts give the government's value, to two cents", () => {
  const report = ledger.from("rvb-2026").find((f) => f.figure === "pension_value" && f.year === 2027 && f.variant === "pay-middle/work-middle")!;
  assert.ok(Math.abs(rise.valueByReport - report.value) < 0.025, `${rise.valueByReport} against ${report.value}`);
});

test("the rule put to 2021 to 2026: official inputs give the official value, and the misses are those in the README", () => {
  for (const { year, came } of rise.past) {
    const printed = ["DE", "DE-W"].map((place) => ledger.known("pension_value", `${year}-07-01`, { place, world: "2026-12-25", doc: `rwb-${year}` }))
      .find((found) => found !== undefined)!;
    assert.equal(came, printed.value);
  }
  const average = (of: (p: (typeof rise.past)[number]) => number) => (100 * rise.past.reduce((sum, p) => sum + Math.abs(of(p)), 0)) / rise.past.length;
  assert.ok(read("README.md").includes(`${average((p) => p.miss).toFixed(2)}% with three quarters and ${average((p) => p.missByReport).toFixed(2)}% with`));
});

test("the government's forecast of next year's reserve was too low in 17 of 20 years", () => {
  const { report } = reserveMisses(ledger);
  assert.deepEqual([report.length, report.filter((miss) => miss < 0).length], [20, 17]);
});

test("the README begins with the failed test and its numbers", () => {
  const { good, ranges } = JSON.parse(read("../../replays/de-pensions/results/locked.json")), top = read("README.md").split("## ")[0]!;
  assert.equal(good, false);
  assert.match(top, /failed the test/);
  for (const { held } of [ranges.value, ranges.covering]) assert.ok(top.includes(`${Math.round(100 * held)}%`), String(held));
});

test("the table in the README shows what stands in the file", () => {
  const readme = read("README.md"), shown = (figure: string, digits: number, scale: number) => (method: string, about: string) => {
    const row = rows.find((r) => r.figure === figure && r.method === method && r.about!.startsWith(about))!;
    const number = (x: string) => (Number(x) * scale).toFixed(digits);
    return row.low ? `${number(row.middle!)} (${number(row.low)} to ${number(row.high!)})` : `${number(row.middle!)} (no range)`;
  };
  const value = shown("pension_value", 2, 1), rate = shown("contribution_rate", 1, 100), level = shown("level_before_tax", 1, 100);
  assert.ok(readme.includes(value("ours from parts", "2027")));
  for (const year of ["2028", "2030", "2035", "2040"]) assert.ok(readme.includes(value("ours", year)), value("ours", year));
  for (const year of ["2028", "2029", "2030", "2035", "2040"]) assert.ok(readme.includes(rate("ours", year)), rate("ours", year));
  for (const year of ["2035", "2040"]) assert.ok(readme.includes(level("ours", year)), level("ours", year));
  assert.ok(readme.includes(shown("reserve_months", 2, 1)("ours", "2027")));
  const section = readme.split("## ").find((part) => part.startsWith("A second version"))!;
  const line = (year: string) => section.split("\n").find((text) => text.startsWith(`| ${year} |`))!;
  for (const year of ["2028", "2030", "2035", "2040"]) assert.ok(line(year).includes(value(SECOND, year)), value(SECOND, year));
  for (const year of ["2028", "2029", "2030", "2035", "2040"]) assert.ok(line(year).includes(rate(SECOND, year)), rate(SECOND, year));
  for (const year of ["2035", "2040"]) assert.ok(line(year).includes(level(SECOND, year)), level(SECOND, year));
  assert.match(section, /untested/);
});

test("the README shows how far such forecasts were off", () => {
  const misses = pastMisses(), readme = read("README.md");
  for (const years of [1, 2, 5, 10]) {
    const cells = (["value", "covering"] as const).flatMap((target) => METHODS.map((method) =>
      (100 * average(only(misses, method, target).filter((m) => m.ahead === years).map((m) => Math.abs(m.miss)))).toFixed(target === "value" ? 1 : 2)));
    assert.ok(readme.includes(`| ${years} | ${cells.join(" | ")} |`), String(years));
  }
});

test("costs without a miss leave the rate as it is, lower costs never raise it, higher costs never lower it", () => {
  const start = startAt(2026, openSources()), choice = { pay: "report", contributors: "ours", points: "ours" } as const;
  const [same, lower, higher] = [0, 0.005, -0.005].map((off) => ratesIfCostsMiss(start, choice, () => off));
  for (const [year, rate] of same!) {
    assert.ok(lower!.get(year)! <= rate + 1e-9 && higher!.get(year)! >= rate - 1e-9, String(year));
  }
  assert.equal(same!.get(2028)!.toFixed(3), "0.195");
  assert.equal(lower!.get(2028)!.toFixed(3), "0.186");
});
