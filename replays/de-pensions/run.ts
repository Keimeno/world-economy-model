// Puts the calculator back to the pension reports and scores it. The rules were fixed before any result: README.md.
//   node replays/de-pensions/run.ts open                      all 27 choices and both kinds of ranges on the reports of 2005 to 2014
//   node replays/de-pensions/run.ts locked [--again "why"]    the choice in choice.json, once, on the reports of 2015 to 2025
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CHOICES, forecast, openSources, rangesFromDraws, startAt, type Choice, type Sources } from "../../cases/de/forecast.ts";
import { outcomes, type Outcomes } from "./outcomes.ts";
import { lockedPage, openPage } from "./pages.ts";
import { noChange, reportRanges, reportSays } from "./rivals.ts";
import { casesOf, DECIDING, NO_CHANGE, rangeFromMisses, REPORT, scoreRanges, scores } from "./score-table.ts";
import type { Case, Forecast, RangeScore, Score } from "./score-table.ts";

const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
export const OPEN = years(2005, 2014), LOCKED = years(2015, 2025);
/** Choosing counts outcomes up to here only (README.md, additions, 1). */
const CHOSEN_WITH = 2015, ALL = 2026;
/** The accounts of 2015 were printed at the end of 2016, so whoever stood at the end of 2015 had one covering rate less. Shown as a check. */
const END_OF_CHOOSING = "2015-12-31";
/** Draws per range: few enough that the open part ends within a minute. */
const DRAWS = { open: 100, locked: 2000 };

export type RangeKind = "draws" | "misses";
export type Decision = Choice & { readonly ranges: RangeKind };
export const nameOf = ({ pay, contributors, points }: Choice): string => `pay ${pay}, contributors ${contributors}, points ${points}`;

/** Forecasts of the choices, with ranges from draws, and of the two rivals. */
export function forecastsOf(reports: readonly number[], choices: readonly Choice[], sources: Sources, n: number): Forecast[] {
  return reports.flatMap((report): Forecast[] => {
    const start = startAt(report, sources), { published } = start, said = reportSays(sources.ledger, report), none = new Map();
    return [
      ...choices.map((choice): Forecast => ({
        method: nameOf(choice), report, published, ranges: rangesFromDraws(start, choice, n),
        said: forecast(start, choice).map(({ year, value, covering, accounts, level }) => ({ year, value, covering, rate: accounts.rate, level })),
      })),
      { method: REPORT, report, published, said, ranges: reportRanges(sources.ledger, report) },
      { method: NO_CHANGE, report, published, said: noChange(said, sources.world.facts), ranges: none },
    ];
  });
}

/** The same cases with ranges from earlier misses; cases for which nobody knew enough of them are left out. */
export const withMissRanges = (cases: readonly Case[], earlier: readonly Case[]): Case[] => cases.flatMap((c) => {
  const range = rangeFromMisses(earlier, c);
  return range ? [{ ...c, range }] : [];
});

export type RangeResult = {
  readonly method: string;
  readonly target: Case["target"];
  /** Both on the cases that have both, undefined if there are none. */
  readonly draws: RangeScore | undefined;
  readonly misses: RangeScore | undefined;
  readonly allDraws: RangeScore;
};

/** Both kinds of ranges on the cases that have both. */
function rangeResults(cases: readonly Case[], methods: readonly string[]): RangeResult[] {
  return methods.flatMap((method) => DECIDING.map((target): RangeResult => {
    const own = cases.filter((c) => c.method === method && c.target === target), byMisses = withMissRanges(own, own);
    const same = own.filter((c) => byMisses.some((m) => m.report === c.report && m.year === c.year));
    return { method, target, draws: scoreRanges(same), misses: scoreRanges(byMisses), allDraws: scoreRanges(own)! };
  }));
}

export type OpenResult = {
  readonly reports: readonly number[];
  /** Outcomes up to 2015: these decide. */
  readonly choosing: readonly Score[];
  /** Only outcomes that had been printed by the end of 2015. */
  readonly printedThen: readonly Score[];
  readonly all: readonly Score[];
  readonly ranges: { readonly choosing: readonly RangeResult[]; readonly all: readonly RangeResult[] };
  readonly forecasts: readonly Forecast[];
};

export function openPart(reports: readonly number[], choices: readonly Choice[], sources: Sources, came: Outcomes, n: number): OpenResult {
  const late = reports.find((report) => !OPEN.includes(report));
  if (late !== undefined) throw new Error(`the report of ${late} is locked`);
  const forecasts = forecastsOf(reports, choices, sources, n), methods = choices.map(nameOf);
  const [first, all] = [CHOSEN_WITH, ALL].map((until) => casesOf(forecasts, came, until)) as [Case[], Case[]];
  return {
    reports, forecasts,
    choosing: scores(first), printedThen: scores(first.filter((c) => c.known <= END_OF_CHOOSING)), all: scores(all),
    ranges: { choosing: rangeResults(first, methods), all: rangeResults(all, methods) },
  };
}

export type LockedResult = {
  readonly decision: Decision;
  readonly reports: readonly number[];
  readonly scores: readonly Score[];
  readonly ranges: Readonly<Record<(typeof DECIDING)[number], RangeScore>>;
  readonly good: boolean;
  readonly forecasts: readonly Forecast[];
};

/** `earlier`: reports before the scored ones, for ranges from misses. */
export function lockedPart(reports: readonly number[], earlier: readonly number[], decision: Decision, sources: Sources, came: Outcomes,
  n: number): LockedResult {
  const forecasts = forecastsOf(reports, [decision], sources, n), cases = casesOf(forecasts, came, ALL), table = scores(cases);
  const method = nameOf(decision);
  const own = cases.filter((c) => c.method === method);
  const before = decision.ranges === "misses" ? casesOf(forecastsOf(earlier, [decision], sources, 1), came, ALL) : [];
  const ranged = decision.ranges === "misses" ? withMissRanges(own, [...before, ...own]) : own;
  const rated = (target: Case["target"]) => scoreRanges(ranged.filter((c) => c.target === target))!;
  const ranges = { value: rated("value"), covering: rated("covering") };
  const [ours, theirs] = [method, REPORT].map((name) => table.find((s) => s.method === name)!) as [Score, Score];
  // README.md, "When we call the forecast good", 3.
  const closer = (target: (typeof DECIDING)[number]) => ours.misses[target].get(0)! < theirs.misses[target].get(0)!;
  const good = DECIDING.every((target) => closer(target) && ranges[target].held >= 0.7 && ranges[target].held <= 0.9);
  return { decision, reports, scores: table, ranges, good, forecasts };
}

export type Guard = {
  /** Folder of the results, with a slash at the end. */
  readonly results: URL;
  readonly choice: URL;
  /** The file is in the last commit exactly as it is now. */
  readonly isCommitted: (file: URL) => boolean;
  /** Code, law and figures as well: otherwise nobody can say later what was run. */
  readonly codeIsCommitted: () => boolean;
  /** The commit the code stands at. */
  readonly commit: () => string;
  readonly today: string;
  /** Why it has to run once more. */
  readonly again?: string | undefined;
};

/** Runs the locked part once. Every run is written down before anybody sees a result. */
export function runLocked(guard: Guard, score: (decision: Decision) => LockedResult): LockedResult {
  const { results, choice, isCommitted, codeIsCommitted, commit, today } = guard, again = guard.again?.trim();
  if (!existsSync(choice)) throw new Error("choice.json is missing: decide first, with the results of the open part");
  if (!isCommitted(choice)) throw new Error("choice.json has to be committed as it is before the locked part runs");
  if (!codeIsCommitted()) throw new Error("code and figures have to be committed before the locked part runs");
  const decision = readDecision(readFileSync(choice, "utf8")), file = new URL("locked.json", results), log = new URL("log.csv", results);
  // A run that broke off after its line in the log may have shown something, so the log counts as well.
  if ((existsSync(file) || existsSync(log)) && !again) throw new Error('the locked part has been run. Another run needs --again "<reason>"');
  mkdirSync(results, { recursive: true });
  if (!existsSync(log)) writeFileSync(log, "date,commit,choice,reason\n");
  const quoted = (text: string) => `"${text.replaceAll('"', '""').replace(/\s+/g, " ")}"`;
  appendFileSync(log, `${today},${commit()},${quoted(`${nameOf(decision)}; ranges ${decision.ranges}`)},${quoted(again ?? "first run")}\n`);
  const result = score(decision), runs = readFileSync(log, "utf8").trim().split("\n").length - 1;
  // A later run stands next to the first one, it does not replace it.
  const name = runs === 1 ? "locked" : `locked-${runs}`;
  writeFileSync(new URL(`${name}.json`, results), toJson(result));
  writeFileSync(new URL(`${name}.md`, results), lockedPage(result));
  return result;
}

export function readDecision(text: string): Decision {
  const { pay, contributors, points, ranges } = JSON.parse(text) as Decision;
  const found = CHOICES.find((c) => c.pay === pay && c.contributors === contributors && c.points === points);
  if (!found || (ranges !== "draws" && ranges !== "misses")) throw new Error("choice.json names no choice of the README");
  return { ...found, ranges };
}

/** Six digits are far more than any forecast deserves, and keep the files small. */
const toJson = (result: OpenResult | LockedResult): string => `${JSON.stringify(result, (_, x: unknown) =>
  (x instanceof Map ? Object.fromEntries(x) : typeof x === "number" ? Number(x.toPrecision(6)) : x))}\n`;

function main([part, flag, reason]: readonly string[]): void {
  const results = new URL("results/", import.meta.url), sources = openSources(), came = outcomes(sources.ledger);
  if (part === "open") {
    const result = openPart(OPEN, CHOICES, sources, came, DRAWS.open), best = result.choosing.slice(0, 5).map((s) => s.method);
    mkdirSync(results, { recursive: true });
    const kept = result.forecasts.filter((f) => best.includes(f.method) || f.method === REPORT || f.method === NO_CHANGE);
    writeFileSync(new URL("open.json", results), toJson({ ...result, forecasts: kept }));
    writeFileSync(new URL("open.md", results), openPage(result, came));
  } else if (part === "locked") {
    const again = flag === "--again" ? reason : undefined;
    const choice = new URL("choice.json", import.meta.url), today = new Date().toISOString().slice(0, 10);
    runLocked({ results, choice, isCommitted, codeIsCommitted, commit, today, again },
      (decision) => lockedPart(LOCKED, OPEN, decision, sources, came, DRAWS.locked));
  } else throw new Error('say "open" or "locked"');
}

const git = (...args: string[]): string => execFileSync("git", args, { cwd: import.meta.dirname, encoding: "utf8" }).trim();

function isCommitted(file: URL): boolean {
  const path = fileURLToPath(file);
  return git("ls-files", "--", path) !== "" && git("status", "--porcelain", "--", path) === "";
}

/** Everything a forecast or a score is made of. The results are left out: the log of the run before may not be committed yet. */
const MADE_OF = ["../../blocks", "../../cases", "../../data/facts", "../../packages", "../../rules", ".", ":(exclude)results"];
const codeIsCommitted = (): boolean => git("status", "--porcelain", "--", ...MADE_OF) === "";
const commit = (): string => git("rev-parse", "--short", "HEAD");

if (import.meta.main) main(process.argv.slice(2));
