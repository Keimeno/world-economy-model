// The one check.   npm run check      (node tools/check.mjs <folder> <seconds> checks another copy of the project or changes the time limit)
// All parts run at the same time. A part that cannot run counts as failed, because a check that says nothing looks like one that passed.
import { execFile } from "node:child_process";
import { existsSync, globSync, readFileSync, realpathSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, join, relative } from "node:path";
import { run } from "node:test";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

/**
 * Each part gets the folder of the project and a signal to stop. It returns its problems and a note, or throws if it cannot run. Known faults are listed too, but do
 * not fail the check.
 */
const PARTS = { types, structure, tests, "add-only": addOnly, facts };
/** The tests of the tools belong here too: a new lever in cases/ once broke a test of the timeline, and nobody saw it. */
const TESTS = [
  "{packages,rules,blocks,cases,paths,predictions,replays,views,experiments}/**/*.test.{ts,mjs}",
  "data/facts/**/extract/*.test.{ts,mjs}",
  "tools/*.test.mjs",
];
const ADD_ONLY = ["data/facts", "DECISIONS.md", "predictions", "replays", "experiments"];
/** Only published figures, decisions, prediction CSVs, and locked replay/experiment results are add-only. */
const MAY_CHANGE = new RegExp([
  String.raw`^data/.*(/extract/|/names[^/]*\.csv$|\.(md|py|mjs|gitignore)$)`,
  String.raw`^predictions/(?!.*\.csv$)`,
  String.raw`^replays/(?!de-pensions/results/|[^/]+/results/[^/]*locked)`,
  String.raw`^experiments/(?!.*(/results/[^/]*locked|locked-outcomes\.csv$))`,
].join("|"));
const command = promisify(execFile);

async function types(root, signal) {
  try {
    await command(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", root], { cwd: root, signal });
    return { problems: [] };
  } catch (error) {
    if (!error.stdout) throw error; // the compiler itself did not run
    return { problems: error.stdout.trim().split("\n") };
  }
}

/** Loaded only here, so that a missing TypeScript stops this part and not the others. */
async function structure(root) {
  const { checkStructure } = await import("./check-structure.mjs");
  return checkStructure(root);
}

async function tests(root, signal) {
  const files = globSync(TESTS, { cwd: root }).map((file) => join(root, file)), problems = [], known = [], printed = new Map();
  let passed = 0;
  // "true" would leave one processor idle, and GitHub has only four.
  for await (const { type, data } of run({ files, cwd: root, concurrency: availableParallelism(), signal })) {
    if (type === "test:stderr") printed.set(data.file, (printed.get(data.file) ?? "") + data.message);
    if (type !== "test:pass" && type !== "test:fail") continue;
    const place = `${relative(root, data.file)}${data.name === data.file ? "" : `:${data.line} "${data.name}"`}`;
    if (data.todo !== undefined && data.skip === undefined) {
      known.push(`${place}: ${type === "test:pass" ? "passes, so the mark \"todo\" can go" : data.todo || "no reason given"}`);
      continue;
    }
    const reason = whyNotPassed(type, data, printed.get(data.file) ?? "");
    if (reason) problems.push(`${place}: ${reason}`);
    else if (type === "test:pass" && data.details.type !== "suite") passed += 1;
  }
  if (passed + problems.length + known.length === 0) throw new Error("not a single test has run");
  return { problems, known, note: `${passed} passed in ${files.length} files${known.length ? `, known faults: ${known.length}` : ""}` };
}

/** A test that was skipped proves nothing. A file without any test and one that breaks off show up under their own name. */
function whyNotPassed(type, { name, file, skip, details: { error } }, printed) {
  if (skip !== undefined) return "skipped, so it proves nothing";
  if (type === "test:pass") return name === file ? "holds no test" : undefined;
  if (error.failureType === "subtestsFailed") return undefined; // the test inside is listed itself
  return (name === file && errorLine(printed)) || error.cause?.message || error.message || "failed without a message"; // an empty reason would count as none
}

/**
 * Published figures and decisions stay as they are, a correction is a new line. A file that is not published yet may still change.
 * In CI the push has already moved origin/main: check.yml names what was before.
 */
async function addOnly(root, signal) {
  const published = process.env.PUBLISHED || "origin/main";
  const git = async (...args) => (await command("git", args, { cwd: root, signal, maxBuffer: Infinity })).stdout;
  const all = (await git("ls-tree", "-r", "-z", "--name-only", published, "--", ...ADD_ONLY)).split("\0");
  const files = all.filter((file) => file && !MAY_CHANGE.test(file));
  if (files.length === 0) throw new Error(`${published} holds nothing to compare with`);
  const problems = await Promise.all(files.map(async (file) => {
    if (!existsSync(join(root, file))) return [`${file} is published and has to stay`];
    const before = await git("show", `${published}:${file}`), now = readFileSync(join(root, file), "utf8");
    const lost = isOutcomeTable(file, before) ? lostPredictionLines(before, now) : lostLines(before, now);
    return lost.map((line) => `${file} has lost or changed a published line: ${line}`);
  }));
  return { problems: problems.flat(), note: `${files.length} files against ${published}` };
}

/** Lines are counted, so that of two equal ones none can go unseen. Their order and the kind of line ending may change. */
export function lostLines(before, now) {
  const left = Map.groupBy(now.split(/\r?\n/), (line) => line);
  return before.split(/\r?\n/).filter((line) => line.trim() && !left.get(line)?.pop());
}

/** A predictions table with a trailing `outcome` column lets an empty outcome be filled in once; every other cell stays as published. */
const isOutcomeTable = (file, before) => file.startsWith("predictions/") && /,outcome\r?$/.test(before.split(/\r?\n/, 1)[0] ?? "");
const WITH_OUTCOME = /^(.*,)(?:[^",]+|"(?:[^"]|"")*")$/;

export function lostPredictionLines(before, now) {
  const exact = Map.groupBy(now.split(/\r?\n/).filter((line) => line.trim()), (line) => line);
  const unmatched = before.split(/\r?\n/).filter((line) => line.trim() && !exact.get(line)?.pop());
  const filled = new Map();
  for (const lines of exact.values()) {
    for (const line of lines) {
      const match = WITH_OUTCOME.exec(line);
      if (match) filled.set(match[1], [...(filled.get(match[1]) ?? []), line]);
    }
  }
  return unmatched.filter((line) => !(line.endsWith(",") && filled.get(line)?.pop()));
}

/** Every folder in data/facts with names or figures is a record of figures (BUILD.md). The others are named, so that nobody takes them for checked. */
async function facts(root) {
  if (!existsSync(join(root, "packages/records"))) return { problems: [], note: "packages/records does not exist yet" };
  const { check } = await import(pathToFileURL(join(root, "packages/records/index.ts")));
  const all = globSync("data/facts/*/", { cwd: root }).map((folder) => basename(folder)).sort();
  const isRecord = (folder) => ["names.csv", "figures"].some((part) => existsSync(join(root, "data/facts", folder, part)));
  const records = all.filter(isRecord), others = all.filter((folder) => !isRecord(folder));
  if (records.length === 0) throw new Error("no folder in data/facts has a names.csv");
  const problems = records.flatMap((folder) => check(join(root, "data/facts", folder)).map((problem) => `data/facts/${folder}/${problem}`));
  return { problems, note: records.join(", ") + (others.length ? `; not in this format, so not checked: ${others.join(", ")}` : "") };
}

/** The line of a long message that names the error. */
const errorLine = (text) => /^(\w*Error\b|fatal:).*/m.exec(text)?.[0] ?? text;
const oneLine = (text) => text.replace(/\s+/g, " ").trim().replace(/^(.{300}).+/, "$1 ...");
const secondsSince = (start) => `${((performance.now() - start) / 1000).toFixed(1)} s`;

/** Runs one part and prints it as soon as it is done, with the first 20 reasons if it failed and all known faults. */
async function report(name, part, root, signal) {
  const start = performance.now();
  const { problems, known = [], note = "" } = await Promise.try(part, root, signal).catch((error) => ({ problems: [`cannot run: ${errorLine(error.message)}`] }));
  console.log(`${problems.length ? "FAILED" : "ok    "}  ${name.padEnd(9)}  ${secondsSince(start).padStart(6)}  ${note}`.trimEnd());
  for (const reason of problems.slice(0, 20)) console.log(`          ${oneLine(reason)}`);
  if (problems.length > 20) console.log(`          and ${problems.length - 20} more`);
  for (const fault of known) console.log(`          known fault: ${oneLine(fault)}`);
  return problems.length === 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [folder = join(import.meta.dirname, ".."), seconds = 55] = process.argv.slice(2);
  const start = performance.now(), root = realpathSync(folder), signal = AbortSignal.timeout(Number(seconds) * 1000);
  const passed = await Promise.all(Object.entries(PARTS).map(([name, part]) => report(name, part, root, signal)));
  const failed = passed.filter((ok) => !ok).length;
  console.log(`${failed ? `${failed} of ${passed.length} parts failed` : "everything passed"}, ${secondsSince(start)}`);
  process.exitCode = failed ? 1 : 0;
}
