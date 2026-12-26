import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { read } from "../cases/de/what-if.ts";
import type { Question } from "../packages/questions/index.ts";
import { householdIncome } from "../rules/de/benefits/household.ts";
import { EXAMPLES, lawOfYear, leftOf100, monthPage, NotPossible, questionPage, readHousehold, tables } from "./household.ts";

const text = (file: string): string => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const page = (given: object): string => {
  const { household, year } = readHousehold(JSON.stringify(given));
  return monthPage(household, year);
};
const refused = (words: RegExp, given: object | string) => assert.throws(() => {
  const { household, year } = readHousehold(typeof given === "string" ? given : JSON.stringify(given));
  monthPage(household, year);
}, (error) => error instanceof NotPossible && words.test(error.message), String(words));
const SINGLE = { adults: 1, pay: 2100, rent: 520, heating: 90 };
const FAMILY = { adults: 2, pay: [3200, 900], children: [4, 9], rent: 900, heating: 120, rentLevel: 4, year: 2027 };
const load = (file: string, changes?: (row: Record<string, unknown>) => Record<string, unknown>): Question => {
  const file_ = JSON.parse(text(file)), result = read(changes ? { ...file_, changes: file_.changes.map(changes) } : file_);
  assert.ok(result.ok, JSON.stringify(result));
  return result.question;
};
/** The numbers of a table by the name of the row. */
const rowsOf = (shown: string): Map<string, number[]> => new Map(shown.split("\n").filter((line) => line.startsWith("| ")).map((line) => {
  const [name, ...cells] = line.split("|").slice(1, -1).map((cell) => cell.trim());
  return [name!, cells.map((cell) => Number(cell.replaceAll(",", "")))];
}));

test("one household: every line adds up to what is left, and benefits say that they have to be applied for", () => {
  for (const given of [SINGLE, FAMILY, { adults: 1, pay: 0, children: [2, 13], maintenance: [100], rent: 600, heating: 100 },
    { adults: 2, pensions: [900, 300], pensionSince: 2015, rent: 500, heating: 90 }]) {
    const shown = page(given), rows = rowsOf(shown), left = rows.get("left in a month")![0]!;
    const lines = [...rows].filter(([name]) => name && !/^-|^left/.test(name)).reduce((sum, [, [x]]) => sum + x!, 0);
    assert.ok(Math.abs(lines - left) <= rows.size / 2, `${lines} is not ${left}`);
    assert.ok(!/NaN|undefined|Infinity/.test(shown));
    for (const name of rows.keys()) if (/benefit|supplement|advance|basic support \(/.test(name)) assert.ok(name.endsWith("*"), name);
  }
  assert.match(page(FAMILY), /Only on application: child benefit \(Kindergeld\), section 67 EStG; housing benefit/);
  assert.match(page({ ...SINGLE, pay: 6000 }), /No benefit is due/);
});

test("impossible households are refused with the reason", () => {
  refused(/not a household/, "{adults:1}");
  refused(/colour is not known/, { ...SINGLE, colour: 1 });
  refused(/"adults" has to be 1 or 2/, { ...SINGLE, adults: 3 });
  refused(/"pay" has 2 entries, but "adults" is 1/, { ...SINGLE, pay: [1000, 2000] });
  refused(/"pay" needs numbers from 0 on/, { ...SINGLE, pay: -1 });
  refused(/"rent" is missing/, { adults: 1, pay: 2000, heating: 90 });
  refused(/"pay" or "pensions" is missing/, { adults: 1, rent: 500, heating: 90 });
  refused(/2024 to 2027/, { ...SINGLE, year: 2031 });
  refused(/rent level 9/, { ...SINGLE, rentLevel: 9 });
  refused(/0 to 17 years old/, { ...SINGLE, children: [30] });
  refused(/"pensionSince" is missing/, { adults: 1, pensions: [1200], rent: 500, heating: 90 });
  refused(/partner of working age/, { adults: 2, pay: 1500, pensions: [1200], pensionSince: 2020, rent: 500, heating: 90 });
  refused(/pensioner with children/, { adults: 1, pensions: [1200], pensionSince: 2020, children: [9], rent: 500, heating: 90 });
  refused(/"maintenance" has 1 entries for 0 children/, { ...SINGLE, maintenance: [200] });
});

test("found by the second check: nothing that a person hands in is dropped or ends in a crash", () => {
  const OLD = { adults: 1, pensions: [1200], pensionSince: 2020, rent: 520, heating: 90 };
  refused(/"rent" is one number/, { ...SINGLE, rent: [520, 700] });
  refused(/"rentLevel" needs numbers/, { ...SINGLE, rentLevel: "3" });
  refused(/need "pensions"/, { ...SINGLE, pensionSince: 2020 });
  refused(/need "pensions"/, { ...SINGLE, insured33Years: true });
  refused(/"pensionSince" has 2 entries/, { ...OLD, pensionSince: [2019, 2020] });
  refused(/parents of 12 children/, { ...SINGLE, children: Array.from({ length: 12 }, (_, age) => age) });
  // Born in 1960 and before: 66 years and 4 months at most. Born in 1964 and later: 67 years (section 235 (2) SGB VI).
  refused(/work past the regular retirement age/, { ...SINGLE, ages: [70] });
  refused(/a pension before the regular retirement age/, { ...OLD, ages: [40] });
  for (const given of [{ ...SINGLE, ages: [66] }, { ...OLD, ages: [66] }]) assert.match(page(given), /^Left in a month/);
  const program = fileURLToPath(new URL("household.ts", import.meta.url));
  const missing = spawnSync(process.execPath, [program, JSON.stringify(SINGLE), "none.json"], { encoding: "utf8" });
  assert.deepEqual([missing.status, missing.stderr.trim()], [1, "none.json is no question file. The questions are in questions/de/"]);
});

test("each pension is taxed by the year in which it started", () => {
  const couple = (pensionSince: number | number[]): number =>
    rowsOf(page({ adults: 2, pensions: [3500, 3500], pensionSince, rent: 700, heating: 120 })).get("income tax")![0]!;
  const [early, both, late] = [couple(2005), couple([2005, 2026]), couple(2026)];
  assert.ok(early > both && both > late, `${early}, ${both}, ${late}`);
});

test("100 euros more pay: less can be left, and a richer household outside the rules does not hide the page", () => {
  const family = { adults: 2, pay: 1260, children: [5, 9], rent: 800, heating: 150 };
  assert.match(page(family), /With 100 euros more pay a month 40 euros less are left/);
  assert.ok(text("views/HOUSEHOLDS.md").includes("1,260 to 1,360 euros has 40 euros less"));
  assert.match(page({ adults: 1, pay: 503, children: [14], maintenance: [1500], rent: 0, heating: 0 }), /^Left in a month[^]*cannot be worked out/);
});

/** Worked out by a second program from the paragraphs, without the code of rules/. Euros a month by the law of the year: net pay, all together. */
test("households worked out a second time from the law", () => {
  const cases: readonly (readonly [object, number, number])[] = [
    [{ adults: 1, pay: 3500, rent: 500, heating: 90 }, 2333.25, 2333.25],
    [{ adults: 1, pay: 1593, rent: 500, heating: 90 }, 1263.48, 1501.00], // the last euro on basic support
    [{ adults: 1, pay: 1594, rent: 500, heating: 90 }, 1264.00, 1501.00], // the first on housing benefit
    [{ adults: 1, pay: 2000, children: [5], rent: 600, heating: 110 }, 1558.75, 2516.75],
    [{ adults: 1, pay: 1500, children: [8, 13], maintenance: [100], rent: 700, heating: 120, year: 2027 }, 1234.89, 3121.89],
    [{ adults: 2, pay: [3000, 600], children: [3, 8, 15], rent: 1000, heating: 170, rentLevel: 4, year: 2027 }, 2939.67, 4917.67],
    [{ adults: 2, pay: 2500, children: [3, 8, 15], rent: 1000, heating: 170, rentLevel: 4 }, 1983.75, 4472.75],
    [{ adults: 2, pay: [12_000, 3000], children: [7, 12, 16], rent: 1800, heating: 200 }, 9353.48, 10_362.31],
    [{ adults: 1, pay: 0, children: [2, 13], rent: 600, heating: 100 }, 0, 2292.34],
    [{ adults: 1, pensions: [1200], pensionSince: 2020, insured33Years: true, rent: 500, heating: 90 }, 1044.60, 1434.50],
    [{ adults: 2, pensions: [1700, 600], pensionSince: 2015, rent: 650, heating: 120, year: 2027 }, 1995.25, 1995.25],
  ];
  for (const [given, net, all] of cases) {
    const { household, year } = readHousehold(JSON.stringify(given)), income = householdIncome(lawOfYear(year), household);
    assert.ok(Math.abs(income.net - net) < 0.011 && Math.abs(income.disposable - all) < 0.011, `${JSON.stringify(given)}: ${income.net}, ${income.disposable}`);
  }
});

test("a question shows both columns, the change of every line and its starting point", () => {
  const { household } = readHousehold(JSON.stringify(FAMILY)), shown = questionPage(load("questions/de/programme-2025-die-linke.json"), household);
  const rows = rowsOf(shown), [before, after, change] = rows.get("left in a month")!;
  assert.ok(Math.abs(after! - before! - change!) <= 1 && change! > 0);
  assert.deepEqual(rows.get("child benefit (Kindergeld) *"), [500, 758, 258]);
  assert.match(shown, /starts from the law of 2024/);
  assert.throws(() => questionPage(load("questions/de/retirement-age-68.json"), household), /changes nothing about taxes, children or benefits/);
  const vague = load("questions/de/programme-2025-die-linke.json", (row) => (row.lever === "child_benefit_each_child"
    ? { ...row, to: { low: 260, middle: 300, high: 379, reason: "test" } } : row));
  assert.match(questionPage(vague, household), /lies between \+\d+ and \+\d+ in 8 of 10 readings/);
});

test("the order of benefit changes does not matter", () => {
  const { household } = readHousehold(JSON.stringify(FAMILY)), question = load("questions/de/programme-2025-fdp.json");
  assert.equal(questionPage({ ...question, changes: question.changes.toReversed() }, household).split("Taken for granted")[0],
    questionPage(question, household).split("Taken for granted")[0]);
});

test("the tables of HOUSEHOLDS.md are those of the calculator", () => {
  const written = text("views/HOUSEHOLDS.md");
  for (const { rows } of tables()) for (const row of rows) assert.ok(written.includes(row), `out of date: ${row}. New: node views/household.ts tables`);
  const law = lawOfYear(2026), family = EXAMPLES["Couple, one earner, children of 5 and 9"]!;
  assert.ok(Math.abs(leftOf100(law, family(3000)) - (householdIncome(law, family(3100)).disposable - householdIncome(law, family(3000)).disposable)) < 1e-9);
});
