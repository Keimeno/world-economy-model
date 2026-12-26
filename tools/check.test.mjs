// node --test tools/check.test.mjs      Plants typical mistakes. Every rule has to refuse the bad examples and to accept the good ones next to them.
import { after, before, describe, it, test } from "node:test";
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { lostLines, lostPredictionLines } from "./check.mjs";
import { problemsIn } from "./check-structure.mjs";

const TOOLS = import.meta.dirname, ROOT = join(TOOLS, "..");
const BLOCK = "blocks/work/run.ts", RULE = "rules/de/pension/value.ts", PACKAGE = "packages/runner/index.ts", CASE = "cases/de/report.ts";

const REFUSED = [
  ["a block reads a file", BLOCK, `import { readFileSync } from "node:fs";`, /may not import node:fs$/],
  ["a block uses a package from outside", BLOCK, `import { mean } from "lodash";`, /may not import lodash$/],
  ["a block uses another block", BLOCK, `import { forecast } from "../people/forecast.ts";`, /may not import blocks\/people\/forecast\.ts, only its types/],
  ["a block passes another block on", BLOCK, `export { forecast } from "../people/forecast.ts";`, /only its types/],
  ["a block loads another block while running", BLOCK, `const { forecast } = await import("../people/forecast.ts");`, /only its types/],
  ["a block loads whatever it is told", BLOCK, `export const load = (name: string) => import(name);`, /an address that nobody knows before running/],
  ["a type import that still loads the other block", BLOCK, `import { type People } from "../people/types.ts";`, /only its types with "import type"/],
  ["a block fetches a law itself", BLOCK, `import { pensionValue } from "../../rules/de/pension/value.ts";`, /may not import rules\/de.*only its types/],
  ["a block reads the numbers of a law", BLOCK, `import law from "../../rules/de/pension/law.json" with { type: "json" };`, /may not import rules\/de\/pension\/law\.json$/],
  ["a block reads the figures of another block", BLOCK, `import start from "../people/start.json" with { type: "json" };`, /may not import blocks\/people\/start\.json$/],
  ["a block looks up figures", BLOCK, `import { open } from "../../packages/records/index.ts";`, /may not import packages\/records/],
  ["a block takes a path", BLOCK, `import { pay } from "../../paths/de/pay.ts";`, /may not import paths\/de\/pay\.ts$/],
  ["a block uses code of a neighbour", BLOCK, `import { tax } from "../../../zenarios/tax.ts";`, /may not import \.\.\/zenarios\/tax\.ts$/],
  ["a law uses a block", RULE, `import { forecast } from "../../../blocks/people/forecast.ts";`, /may not import blocks\/people\/forecast\.ts$/],
  ["a law knows the types of a block", RULE, `import type { People } from "../../../blocks/people/types.ts";`, /may not import blocks\/people\/types\.ts$/],
  ["a law reads the numbers of another law", RULE, `import tax from "../tax/tax.json" with { type: "json" };`, /may not import rules\/de\/tax\/tax\.json$/],
  ["a law uses the law of another country", RULE, `import { pension } from "../../se/pension/value.ts";`, /may not import rules\/se\/pension\/value\.ts$/],
  ["a law reads a file", RULE, `import fs from "fs";`, /may not import fs$/],
  ["a block takes code from a test", BLOCK, `import { half } from "./half.test.ts";`, /may not import blocks\/work\/half\.test\.ts$/],
  ["a block takes code from a list of planted mistakes", BLOCK, `import { pay } from "../../packages/money/mistakes.ts";`, /may not import packages\/money\/mistakes\.ts$/],
  ["a path uses a package from outside", "paths/de/pay.ts", `import { mean } from "lodash";`, /may not import lodash$/],
  ["a replay uses code of a neighbour", "replays/de-pensions/run.ts", `import { tax } from "../../../zenarios/tax.ts";`, /may not import \.\.\/zenarios/],
  ["a package uses a law", PACKAGE, `import { pensionValue } from "../../rules/de/pension/value.ts";`, /may not import rules\/de\/pension\/value\.ts$/],
  ["a package knows the types of a law", PACKAGE, `import type { ValueRules } from "../../rules/de/pension/types.ts";`, /may not import rules\//],
  ["a package knows the types of a law, written in place", PACKAGE, `export type Rules = import("../../rules/de/pension/types.ts").ValueRules;`, /may not import rules\//],
  ["a package uses a block", PACKAGE, `import { forecast } from "../../blocks/people/forecast.ts";`, /may not import blocks\//],
  ["a package uses a path", PACKAGE, `import { pay } from "../../paths/de/pay.ts";`, /may not import paths\//],
  ["a package is tied to one file with figures", PACKAGE, `import prices from "../../data/prices.json" with { type: "json" };`, /may not import data\/prices\.json$/],

  ["a block uses a case", BLOCK, `import { reportCase } from "../../cases/de/report.ts";`, /may not import cases\/de\/report\.ts$/],
  ["a block knows the types of a case", BLOCK, `import type { ReportCase } from "../../cases/de/report.ts";`, /may not import cases\/de\/report\.ts$/],
  ["a package uses a case", PACKAGE, `import { reportCase } from "../../cases/de/report.ts";`, /may not import cases\//],
  ["a law uses a case", RULE, `import { reportCase } from "../../../cases/de/report.ts";`, /may not import cases\//],
  ["a case uses the law of another country", CASE, `import { pension } from "../../rules/se/pension/value.ts";`, /may not import rules\/se\/pension\/value\.ts$/],
  ["a case uses the case of another country", CASE, `import { pensioners } from "../se/pensioners.ts";`, /may not import cases\/se\/pensioners\.ts$/],
  ["a case fetches a path itself", CASE, `import { pay } from "../../paths/de/pay.ts";`, /may not import paths\//],
  ["a case uses a replay", CASE, `import { score } from "../../replays/people/replay.ts";`, /may not import replays\//],
  ["a case starts programs", CASE, `import { execFile } from "node:child_process";`, /may not import node:child_process$/],
  ["a case takes code from a test", CASE, `import { within } from "./report.test.ts";`, /may not import cases\/de\/report\.test\.ts$/],
  ["a case reads the clock", CASE, `export const today = new Date().toISOString();`, /uses Date,/],

  ["the clock", BLOCK, `export const year = new Date().getFullYear();`, /uses Date,/],
  ["the clock as a type", RULE, `export const lawKnownOn = (day: Date): string => String(day);`, /uses Date,/],
  ["the stopwatch", BLOCK, `export const start = performance.now();`, /uses performance,/],
  ["dice", BLOCK, `export const births = (): number => Math.random();`, /uses Math\.random,/],
  ["dice under another name", BLOCK, `const { random } = Math;`, /uses Math\.random,/],
  ["dice in brackets", BLOCK, `export const births = Math["random"]();`, /uses Math\.random,/],
  ["other dice", BLOCK, `export const id = crypto.randomUUID();`, /uses crypto,/],
  ["the network", RULE, `export const law = await fetch("https://example.org/law.json");`, /uses fetch,/],
  ["the settings of the computer", RULE, `export const rate = process.env.RATE;`, /uses process,/],
  ["the computer handed on", BLOCK, `export const tools = { process };`, /uses process,/],
  ["the clock by a detour", BLOCK, `export const now = globalThis["Date"].now();`, /uses globalThis,/],

  ["the clock by another detour", BLOCK, `export const now = global.Date.now();`, /uses global,/],
  ["text run as code", BLOCK, `export const now = eval("Date.now()");`, /uses eval,/],
  ["an open line to the network", BLOCK, `export const line = new WebSocket("wss://example.org");`, /uses WebSocket,/],

  ["an amount of a law", RULE, `export const taxable = (pay: number): number => Math.max(0, pay - 12_348);`, /holds the amount 12_348,/],
  ["the smallest amount", RULE, `export const lump = 1000;`, /amount 1000,/],
  ["an amount as a power of ten", BLOCK, `export const million = 1e6;`, /amount 1e6,/],
  ["an amount below zero", RULE, `export const refund = -4548.5;`, /amount 4548\.5,/],
  ["an amount that looks like a year", RULE, `export const cap = 1_900;`, /amount 1_900,/],
  ["before the years", RULE, `export const pay = 1899;`, /amount 1899,/],
  ["after the years", RULE, `export const pay = 2101;`, /amount 2101,/],
  ["a table of thresholds", RULE, `export const zones = { 66760: 0.42 };`, /amount 66760,/],
  ["an amount as a big whole number", BLOCK, `export const people = 83_000_000n;`, /amount 83_000_000n,/],

  ["a country by its code", BLOCK, `export const early = (place: string): boolean => place === "DE";`, /names a country: DE \(Germany\)/],
  ["half a country", BLOCK, `export const west = "DE-W";`, /names a country: DE \(Germany\)/],
  ["a code put together", BLOCK, "export const code = (part: string): string => `DE-${part}`;", /names a country: DE \(Germany\)/],
  ["a table by country", PACKAGE, `export const rates = { FR: 0.28 };`, /names a country: FR \(France\)/],
  ["a country inside a name", BLOCK, `export const RATE_DE = 0.186;`, /names a country: DE$/],
  ["a country as an adjective", BLOCK, `export const germanRate = 0.186;`, /names a country: german$/],
  ["a country in a message", PACKAGE, `throw new Error("no figure for South Korea");`, /names a country: South Korea$/],
  ["a country as a folder", PACKAGE, `export const home = "data/facts/de-pensions";`, /names a country: de$/],
  ["a country as the name of a file", "blocks/work/germany.ts", `export const share = 0.5;`, /germany\.ts:1 names a country: germany$/],

  ["a line that is too long", BLOCK, `export const share = 0.5; // ${"x".repeat(132)}`, /run\.ts:1 is 161 characters long, at most 160$/],
  ["a file that cannot be read", BLOCK, `export const = 3;`, /not valid TypeScript/],
];
for (const [what, file, code, reason] of REFUSED) test(`refuses: ${what}`, () => {
  const problems = problemsIn(file, code);
  assert.match(problems.join("\n"), reason);
  assert.equal(problems.length, 1, `one mistake, one reason, not ${problems.join(" and ")}`);
});

const ACCEPTED = [
  ["a block with the types of a law and of another block", BLOCK, `import type { ValueRules } from "../../rules/de/pension/types.ts";\nexport type { People } from "../people/types.ts";`],
  ["a block with money, its own files and its own figures", BLOCK, `import { add } from "../../packages/money/index.ts";\nimport { rates } from "./rates.ts";\nimport start from "./start.json" with { type: "json" };`],
  ["a law with money, another law and its own numbers", RULE, `import { add } from "../../../packages/money/index.ts";\nimport { incomeTax } from "../tax/index.ts";\nimport law from "./law.json" with { type: "json" };`],
  ["a package that reads files", PACKAGE, `import { readFileSync } from "node:fs";\nimport { open } from "../records/index.ts";`],
  ["a replay that brings everything together", "replays/de-pensions/run.ts",
    `import { readFileSync } from "node:fs";\nimport { run } from "../../blocks/work/run.ts";\nimport { pay } from "../../paths/de/pay.ts";`],
  ["a case that puts the parts of its country together", CASE,
    `import { readFileSync } from "node:fs";\nimport { run } from "../../blocks/work/run.ts";\nimport { open } from "../../packages/records/index.ts";
import { pensionValue } from "../../rules/de/pension/value.ts";\nimport { people } from "./people.ts";\nexport const place = "DE", million = 1e6;`],
  ["a replay that runs a case", "replays/de-pensions/run.ts", `import { reportCase } from "../../cases/de/report.ts";`],
  ["a line of just the right length", BLOCK, `export const share = 0.5; // ${"x".repeat(131)}`],
  ["Math without dice", BLOCK, `export const share = (x: number): number => Math.min(1, Math.max(0, x));`],
  ["fields that are called like the clock or the computer", BLOCK, `export const plan = ({ process: first }: { process: string }) => ({ Date: first, performance: 1 }).performance;`],
  ["dice, clock and amounts in a package", PACKAGE, `export const draws = 2_000, seed = Math.random(), now = Date.now();`],
  ["years, shares and rounding", RULE, `export const last = 2100, first = 1900, rate = 0.186, digits = 10 ** 4, limit = 999.99, table = { 2027: 0.188 };`],
  ["a law that knows its country", RULE, `export const place = "DE-W", germanRate = 0.186;`],
  ["words that look like codes", BLOCK, `export const NO_CHANGE = "no cut", AS_OF = "EUR", runID = "AI", unknownRegion = "at risk";`],
  ["comments may say anything", BLOCK, `/** For example DE: Germany had 83_000_000 people in 2024, see {@link Date}. */\nexport const share = 0.5; // Math.random() is not used`],
];
for (const [what, file, code] of ACCEPTED) test(`accepts: ${what}`, () => assert.deepEqual(problemsIn(file, code), []));

test("published lines may move and get company, but none may change or go", () => {
  const before = "doc,value\na,1\na,1\n\nb,2\n";
  assert.deepEqual(lostLines(before, before), []);
  assert.deepEqual(lostLines(before, "doc,value\nb,2\nc,3\na,1\na,1"), []);
  assert.deepEqual(lostLines(before, "doc,value\na,1\na,1\nb,2.1\n"), ["b,2"]);
  assert.deepEqual(lostLines(before, "doc,value\na,1\nb,2\n"), ["a,1"]);
  assert.deepEqual(lostLines(before.replaceAll("\n", "\r\n"), before), [], "only the line endings differ");
  assert.deepEqual(lostLines(before, ""), ["doc,value", "a,1", "a,1", "b,2"]);
});

test("published prediction rows may only fill in an empty outcome, never change or go", () => {
  const before = "id,middle,outcome\na,44.3,\nb,45.0,45.2\nc,46.0,\n";
  assert.deepEqual(lostPredictionLines(before, before), []);
  assert.deepEqual(lostPredictionLines(before, "id,middle,outcome\na,44.3,44.5\nb,45.0,45.2\nc,46.0,\"46.1, revised\"\nd,47.0,\n"), []);
  assert.deepEqual(lostPredictionLines(before, "id,middle,outcome\na,44.4,\nb,45.0,45.2\nc,46.0,\n"), ["a,44.3,"]);
  assert.deepEqual(lostPredictionLines(before, "id,middle,outcome\na,44.3,\nb,45.0,45.9\nc,46.0,\n"), ["b,45.0,45.2"]);
  assert.deepEqual(lostPredictionLines(before, "id,middle,outcome\na,44.3,\nb,45.0,\nc,46.0,\n"), ["b,45.0,45.2"]);
  assert.deepEqual(lostPredictionLines(before, "id,middle,outcome\na,44.3,44.5,extra\nb,45.0,45.2\nc,46.0,\n"), ["a,44.3,"]);
  assert.deepEqual(lostPredictionLines("id,outcome\na,\na,1\n", "id,outcome\na,1\n"), ["a,"]);
});

// From here on the whole check runs, on a small planted project with one mistake at a time.
const RECORDS = "packages/records/index.ts", TEST = "blocks/work/run.test.ts", FIGURES = "data/facts/pensions/figures/law.csv", NAMES = "data/facts/pensions/names.csv";
const LOCKED = "replays/de-pensions/results/locked.md", EXP_LOCKED = "experiments/budget/results/locked.md";
const PRED = "predictions/de-pensions/predictions.csv", LOG = "predictions/log/answers.csv";
const oneTest = (body, options = "{}") => `import { test } from "node:test";\ntest("half", ${options}, () => { ${body} });\n`;
const HEALTHY = {
  "package.json": `{ "type": "module" }\n`,
  "tsconfig.json": readFileSync(join(ROOT, "tsconfig.json"), "utf8"),
  "DECISIONS.md": "# Decisions\n\n**1. We count in euros.** Owner.\n",
  "node_modules/typescript/bin/tsc": "", // a compiler without complaints: the real one would take most of the time
  [NAMES]: "figure,unit\nrate,share\n",
  [FIGURES]: "figure,about,value\nrate,2026,0.186\nrate,2027,0.188\n",
  "data/facts/pensions/README.md": "Rates of the law.\n",
  [LOCKED]: "# Locked\nscore 0.96\n",
  [EXP_LOCKED]: "# Locked\nscore 1.02\n",
  [PRED]: "id,middle,outcome\np1,44.3,\np2,45.0,45.2\n",
  [LOG]: "question,by,middle\nq1,AI,2.1\n",
  "packages/money/index.ts": "export const add = (a: number, b: number): number => a + b;\n",
  [RECORDS]: "export const check = (folder: string): readonly string[] => (folder ? [] : [folder]);\n",
  [RULE]: "export const rise = (before: number, now: number): number => now / before - 1;\n",
  [CASE]: "export const place = \"DE\";\n",
  [BLOCK]: "export const half = (x: number): number => x / 2;\n",
  [TEST]: oneTest("if (half(4) !== 2) throw new Error();").replace("\n", `\nimport { half } from "./run.ts";\n`),
};
const home = mkdtempSync(join(tmpdir(), "check-")), healthy = join(home, "healthy");
// Nothing of the surroundings may reach the planted projects: not the running test, not the settings of git, not the repository of a git hook.
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(GIT_|NODE_TEST_CONTEXT$|PUBLISHED$)/.test(name))),
  ...{ GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "test", GIT_AUTHOR_EMAIL: "test@example.org", GIT_COMMITTER_NAME: "test", GIT_COMMITTER_EMAIL: "test@example.org" },
};
const git = (folder, ...args) => execFileSync("git", args, { cwd: folder, env, stdio: "pipe" });
const publish = (folder) => { git(folder, "add", "-A"); git(folder, "commit", "-qm", "published"); git(folder, "update-ref", "refs/remotes/origin/main", "HEAD"); };

/** Writes the files, or deletes those that are null. */
function change(folder, files) {
  for (const [file, text] of Object.entries(files)) {
    if (text === null) rmSync(join(folder, file), { recursive: true });
    else { mkdirSync(dirname(join(folder, file)), { recursive: true }); writeFileSync(join(folder, file), text); }
  }
}
/** A copy of the healthy project with some files changed. */
function copy(files = {}) {
  const folder = mkdtempSync(join(home, "planted-"));
  cpSync(healthy, folder, { recursive: true, verbatimSymlinks: true });
  change(folder, files);
  return folder;
}
function withRealCompiler(folder) {
  change(folder, { node_modules: null });
  symlinkSync(join(ROOT, "node_modules"), join(folder, "node_modules"));
  return folder;
}
const check = (folder, { published = "", seconds = 50 } = {}) => new Promise((done) => {
  execFile(process.execPath, [join(TOOLS, "check.mjs"), folder, seconds], { env: { ...env, PUBLISHED: published } }, (error, out) => done({ exit: error?.code ?? 0, out }));
});
const failedParts = (out) => [...out.matchAll(/^FAILED {2}(\S+)/gm)].map((found) => found[1]);

before(() => {
  change(healthy, HEALTHY);
  writeFileSync(join(healthy, ".gitignore"), "node_modules\n");
  git(healthy, "init", "-q");
  publish(healthy);
});
after(() => rmSync(home, { recursive: true, force: true }));

const BROKEN = [
  ["no compiler", { node_modules: null }, "types", /cannot run: Error: Cannot find module .*tsc/],
  ["a block that rolls dice", { [BLOCK]: "export const half = (x: number): number => x * Math.random();\n", [TEST]: oneTest("") }, "structure", /run\.ts:1 uses Math\.random/],
  ["a layer without code", { rules: null }, "structure", /rules\/ holds no code, so nothing was checked/],
  ["a test that fails without a word", { [TEST]: oneTest("throw new Error();") }, "tests", /run\.test\.ts:2 "half": failed without a message/],
  ["a test that fails", { [TEST]: oneTest(`throw new Error("three\\n is not two");`) }, "tests", /run\.test\.ts:2 "half": three is not two/],
  ["a test file that breaks off", { [TEST]: `import "./gone.ts";\n` }, "tests", /run\.test\.ts: Error \[ERR_MODULE_NOT_FOUND\].*gone\.ts/],
  ["a test file without a test", { [TEST]: "export const nothing = 0;\n" }, "tests", /run\.test\.ts: holds no test/],
  ["a test that is skipped", { [TEST]: oneTest("", "{ skip: true }") }, "tests", /"half": skipped, so it proves nothing/],
  ["a test that is skipped and still to do", { [TEST]: oneTest("", `{ skip: true, todo: "later" }`) }, "tests", /"half": skipped, so it proves nothing/],
  ["no tests at all", { [TEST]: null }, "tests", /cannot run: not a single test has run/],
  ["a figure that was changed", { [FIGURES]: HEALTHY[FIGURES].replace("0.188", "0.189") }, "add-only", /law\.csv has lost or changed a published line: rate,2027,0\.188/],
  ["a file with figures that is gone", { [FIGURES]: null }, "add-only", /law\.csv is published and has to stay/],
  ["a decision that was edited", { "DECISIONS.md": HEALTHY["DECISIONS.md"].replace("euros", "dollars") }, "add-only", /DECISIONS\.md has lost .* We count in euros/],
  ["a locked replay result that was edited", { [LOCKED]: HEALTHY[LOCKED].replace("0.96", "0.80") }, "add-only", /locked\.md has lost or changed a published line: score 0\.96/],
  ["a locked experiment result that was edited", { [EXP_LOCKED]: HEALTHY[EXP_LOCKED].replace("1.02", "0.90") }, "add-only", /locked\.md has lost or changed a published line: score 1\.02/],
  ["a published prediction that was edited", { [PRED]: HEALTHY[PRED].replace("44.3", "44.5") }, "add-only", /predictions\.csv has lost or changed a published line: p1,44\.3,/],
  ["a settled prediction outcome that was edited", { [PRED]: HEALTHY[PRED].replace("45.2", "45.9") }, "add-only", /predictions\.csv has lost or changed a published line: p2,45\.0,45\.2/],
  ["a log answer that was edited", { [LOG]: HEALTHY[LOG].replace("2.1", "2.5") }, "add-only", /answers\.csv has lost or changed a published line: q1,AI,2\.1/],
  ["figures that are refused", { [RECORDS]: `export const check = (folder: string) => [folder && "law.csv, line 2: no unit"];\n` }, "facts", /data\/facts\/pensions\/law\.csv, line 2: no unit/],
  ["figures without names", { "data/facts/jobs/figures/law.csv": "figure\n", [RECORDS]: `import { readFileSync } from "node:fs";\nexport const check = (folder: string) => [readFileSync(folder + "/names.csv", "utf8")];\n` },
    "facts", /cannot run: ENOENT.*jobs\/names\.csv/],
  ["records that cannot be read", { [RECORDS]: "export const read = 1;\n" }, "facts", /cannot run: check is not a function/],
];
describe("the whole check", { concurrency: true }, () => {
  it("passes a healthy project", async () => {
    const { exit, out } = await check(withRealCompiler(copy()));
    assert.deepEqual([exit, out.match(/^ok {6}\S+/gm)?.length], [0, 5], out);
  });
  it("fails: a wrong type", async () => {
    const { exit, out } = await check(withRealCompiler(copy({ [BLOCK]: "export const half = (x: number): string => x / 2;\n" })));
    assert.deepEqual([exit, failedParts(out)], [1, ["types"]], out);
    assert.match(out, /run\.ts\(1,\d+\): error TS2322/);
  });
  for (const [what, files, part, reason] of BROKEN) it(`fails: ${what}`, async () => {
    const { exit, out } = await check(copy(files));
    assert.deepEqual([exit, failedParts(out)], [1, [part]], out);
    assert.match(out, reason);
  });
  it("fails: a test that never ends", async () => {
    const { exit, out } = await check(copy({ [TEST]: oneTest("for (;;);") }), { seconds: 3 });
    assert.equal(exit, 1);
    assert.match(out, /run\.test\.ts: .*timeout/);
  });
  it("accepts new lines, new files, filled prediction outcomes, and other words around the figures", async () => {
    const more = {
      [FIGURES]: `${HEALTHY[FIGURES]}rate,2028,0.199\n`,
      [PRED]: `${HEALTHY[PRED].replace("p1,44.3,", "p1,44.3,44.4")}p3,46.0,\n`,
      "predictions/de-pensions/README.md": "Notes updated.\n",
      "data/facts/pensions/figures/new.csv": "figure,about,value\n",
      "data/facts/pensions/README.md": "Changed.\n",
    };
    assert.equal((await check(copy(more))).exit, 0);
  });
  it("lists a test marked todo as a known fault, and says so when it is none any more", async () => {
    const marked = (body) => copy({ [TEST]: oneTest(body, `{ todo: "always too low" }`) });
    const fails = await check(marked("throw new Error();")), passes = await check(marked(""));
    assert.deepEqual([fails.exit, passes.exit], [0, 0], fails.out + passes.out);
    assert.match(fails.out, /ok +tests .*0 passed in 1 files, known faults: 1\n +known fault: blocks\/work\/run\.test\.ts:2 "half": always too low/);
    assert.match(passes.out, /known fault: .*"half": passes, so the mark "todo" can go/);
  });
  it("lets the register of names change", async () => {
    assert.deepEqual(failedParts((await check(copy({ [NAMES]: "figure,unit\nrate,percent\n" }))).out), []);
  });
  it("runs the tests of the other tools too", async () => {
    const { exit, out } = await check(copy({ "tools/other.test.mjs": oneTest("throw new Error();") }));
    assert.deepEqual([exit, failedParts(out)], [1, ["tests"]], out);
  });
  it("lets figures change until they are published", async () => {
    const fresh = "data/facts/pensions/figures/fresh.csv", folder = copy({ [fresh]: "figure,about,value\nrate,2028,0.199\n" }), changed = { [fresh]: "figure,about,value\nrate,2028,0.2\n" };
    change(folder, changed);
    assert.deepEqual(failedParts((await check(folder)).out), []);
    publish(folder);
    change(folder, { [fresh]: "figure,about,value\nrate,2028,0.201\n" });
    assert.deepEqual(failedParts((await check(folder)).out), ["add-only"]);
  });
  it("names folders in data/facts that it cannot check", async () => {
    assert.match((await check(copy({ "data/facts/people/x.json": "{}" }))).out, /ok +facts .*pensions; not in this format, so not checked: people/);
  });
  it("does without the facts as long as there are no records", async () => {
    const { exit, out } = await check(copy({ "packages/records": null }));
    assert.deepEqual([exit, /ok +facts .*does not exist yet/.test(out)], [0, true], out);
  });
  it("fails: nothing published to compare with", async () => {
    const without = copy(), empty = copy({ data: null, "DECISIONS.md": null, replays: null, experiments: null, predictions: null });
    git(without, "update-ref", "-d", "refs/remotes/origin/main");
    publish(empty);
    assert.match((await check(without)).out, /FAILED {2}add-only.*\n.*cannot run: fatal: Not a valid object name origin\/main/);
    assert.match((await check(empty)).out, /FAILED {2}add-only.*\n.*cannot run: origin\/main holds nothing to compare with/);
  });
  it("prints at most 20 reasons, and says how many more there are", async () => {
    const { out } = await check(copy({ [RECORDS]: `export const check = () => Array.from({ length: 23 }, (_, i) => "line " + i);\n` }));
    assert.deepEqual([out.match(/pensions\/line \d/g)?.length, /and 3 more/.test(out)], [20, true], out);
  });
  it("in CI the push is compared with the commit before it", async () => {
    const folder = copy({ [FIGURES]: HEALTHY[FIGURES].replace("0.188", "0.189") });
    publish(folder);
    assert.deepEqual(failedParts((await check(folder)).out), [], "origin/main has moved with the push, so nothing shows");
    assert.deepEqual(failedParts((await check(folder, { published: "HEAD^" })).out), ["add-only"]);
    assert.match((await check(folder, { published: "HEAD^^" })).out, /FAILED {2}add-only.*\n.*cannot run/);
  });
});
