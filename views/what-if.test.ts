import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { openSources } from "../cases/de/forecast.ts";
import { answerHouseholds } from "../cases/de/households.ts";
import { answer, germany, inputsFor, modelFor, partsOf, read, settingOn, type Answer } from "../cases/de/what-if.ts";
import { middleDraw } from "../cases/de/uncertain.ts";
import type { Question } from "../packages/questions/index.ts";
import { householdPage, level, page } from "./what-if.ts";

const ROOT = new URL("../", import.meta.url), sources = openSources(), country = germany();
const files = globSync("questions/de/*.json", { cwd: ROOT }).sort();
const load = (file: string): Question => {
  const result = read(JSON.parse(readFileSync(new URL(file, ROOT), "utf8")), country);
  assert.ok(result.ok, JSON.stringify(result));
  return result.question;
};
const saved = (file: string): string => readFileSync(new URL(file.replace("questions/de/", "views/what-if/").replace(".json", ".md"), ROOT), "utf8");
const asks = (part: "pensions" | "households") => (file: string): boolean => partsOf(load(file).changes).has(part);
const percent = (x: number): string => level(x, "share");

test("every question has its saved answer, and the numbers without surprises are still the same", () => {
  for (const file of files.filter(asks("pensions"))) {
    const question = load(file), { known, until, changes } = question, text = saved(file);
    const middle = middleDraw(Object.fromEntries(Object.entries(inputsFor(sources, changes)).map(([name, { input }]) => [name, input])));
    const model = modelFor(sources, settingOn(known), [2040, until], false), [before, after] = [model([], middle), model(changes, middle)];
    assert.ok(text.startsWith(`# ${question.question}\n`), file);
    for (const year of [2040, until]) for (const item of ["rate", "level"]) {
      const row = `| ${year} | ${percent(before[`${item} ${year}`]!)} | ${percent(after[`${item} ${year}`]!)} |`;
      assert.ok(text.includes(row), `${file} is out of date (${item} ${year}): node views/what-if.ts ${file}`);
    }
  }
});

test("a page names the law, both ranges, what decides, what is not counted, the grade and the sources", () => {
  const result: Answer = answer(load("questions/de/retirement-age-68.json"), sources, { draws: 10, seed: 1 }), text = page(result);
  for (const words of ["Law known on 2026-12-25", "drawn separately", "moving together", "What decides", "## Contributors", "## Pensioners",
    "## Federal budget", "## Typical lives", "## Not counted", "| replays | weak |", "bericht-alterssicherungskommission"]) assert.ok(text.includes(words), words);
  assert.ok(!/NaN|undefined|Infinity/.test(text));
  const [change] = result.question.changes, reading = { low: 67.5, middle: 68, high: 69, reason: "a | b\nc", min: 50, max: 80 };
  assert.ok(page({ ...result, question: { ...result.question, changes: [{ ...change!, reading }] } }).includes("(a reading: a \\| b c) | years"));
  for (const born of [1965, 1980, 1995, 2010]) assert.ok(text.includes(`| ${born} | average pay |`), String(born));
});

test("a question about taxes has its saved page, and every number on it is still the same", () => {
  const programmes = files.filter(asks("households"));
  assert.ok(programmes.length >= 7);
  for (const file of programmes) {
    const text = householdPage(answerHouseholds(load(file), { draws: 500, seed: 1 }));
    assert.ok(saved(file).endsWith(text), `${file} is out of date: node views/what-if.ts ${file}`);
    for (const words of ["| single | 40,000 |", "| couple, one earner | 180,000 |", "## Not counted", "Benefits:", "## Grade", "## Sources"]) assert.ok(text.includes(words), words);
    assert.ok(!/NaN|undefined|Infinity/.test(text));
  }
});
