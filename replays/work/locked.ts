// The locked part of RULES.md, part A: outcomes of 2015 to 2025 in other countries, scored once with the version and the kind of range chosen before.
//   node replays/work/locked.ts run     needs data/facts/de-work/abroad-2015-2025.csv; refuses if there is a result already
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { average, skill } from "../../packages/runner/index.ts";
import { casesOf, DECIDING, LOCKED_UNTIL, missOf, OPEN_UNTIL, places, RANGES, rangesOf, SHOWN, VERSIONS, type Case } from "./versions.ts";
import type { Choice } from "./open.ts";

const RESULT = new URL("results/locked.json", import.meta.url), PAGE = new URL("results/locked.md", import.meta.url);
/** The survey changed its questions in this year. */
const NEW_SURVEY = 2021;
const HOLDS = { least: 0.7, most: 0.9 };

export type Row = {
  readonly ahead: number;
  readonly cases: number;
  readonly countries: number;
  readonly miss: { readonly chosen: number; readonly byAge: number; readonly stays: number };
  /** Share by which the chosen version misses less, and its standard error over outcome years. */
  readonly better: { readonly thanByAge: readonly [number, number]; readonly thanStays: readonly [number, number] };
  /** Average miss with its sign: below 0 = too few people at work were expected. */
  readonly sign: { readonly chosen: number; readonly byAge: number; readonly stays: number };
  readonly held: number;
  readonly width: number;
};

export function rowOf(cases: readonly Case[], ahead: number, choice: Choice): Row {
  const some = cases.filter((c) => c.ahead === ahead), years = some.map((c) => c.start + c.ahead);
  const index = (name: string) => VERSIONS.findIndex((v) => v.name === name);
  const [chosen, byAge, stays] = [index(choice.version), index("by age"), index("stays")];
  const kind = RANGES.findIndex((name) => name === choice.range), ranges = some.map((c) => rangesOf(c, chosen, cases)[kind]!);
  const off = (version: number) => some.map((c) => Math.abs(c.said[version]! / c.came - 1));
  const sign = (version: number) => average(some.map((c) => c.said[version]! / c.came - 1), years);
  const against = (version: number) => {
    const { better, standardError } = skill(off(chosen), off(version), years);
    return [better, standardError] as const;
  };
  return {
    ahead, cases: some.length, countries: new Set(some.map((c) => c.place)).size,
    miss: { chosen: missOf(some, chosen), byAge: missOf(some, byAge), stays: missOf(some, stays) },
    better: { thanByAge: against(byAge), thanStays: against(stays) },
    sign: { chosen: sign(chosen), byAge: sign(byAge), stays: sign(stays) },
    held: average(ranges.map(({ low, high }, i) => (some[i]!.came >= low && some[i]!.came <= high ? 1 : 0)), years),
    width: average(ranges.map(({ low, high }, i) => (high - low) / some[i]!.came), years),
  };
}

/** By the letter of the rules: both marks, at both horizons. */
export const passed = (rows: readonly Row[]) => ({
  closer: rows.every(({ miss }) => miss.chosen < miss.byAge && miss.chosen < miss.stays),
  ranges: rows.every(({ held }) => held >= HOLDS.least && held <= HOLDS.most),
});

const percent = (x: number, digits = 2): string => (100 * x).toFixed(digits);

const HEAD = ["Years ahead", "Cases", "Countries", "Miss, chosen", "By age", "Stays", "Chosen better than by age, %", "Better than stays, %",
  "With sign: chosen / by age / stays", "Range held, %", "Width"];
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string[] =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`);

type Miss = readonly [version: string, afterFive: number, afterTen: number];

function page(choice: Choice, rows: readonly Row[], shown: readonly Row[], without: readonly Row[], all: readonly Miss[]): string {
  const { closer, ranges } = passed(rows), plusMinus = ([x, error]: readonly [number, number]) => `${percent(x, 1)} ± ${percent(error, 1)}`;
  const cells = (r: Row) => [
    r.ahead, r.cases, r.countries, percent(r.miss.chosen), percent(r.miss.byAge), percent(r.miss.stays),
    plusMinus(r.better.thanByAge), plusMinus(r.better.thanStays),
    [r.sign.chosen, r.sign.byAge, r.sign.stays].map((x) => percent(x, 1)).join(" / "), percent(r.held, 0), percent(r.width, 1),
  ];
  const verdict = [
    closer ? "Closer than both rivals after 5 and after 10 years" : "Not closer than both rivals after 5 and after 10 years",
    `the ranges ${ranges ? "held" : "did not hold"} in 70 to 90% of the cases`,
  ];
  return `${[
    "# Share at work, locked part: outcomes of 2015 to 2025", "",
    `Decided before: ${choice.version}; range from ${choice.range}. Rules: [RULES.md](../RULES.md). Run once.`,
    "Misses are in percent of the number of employees that came. Every outcome year counts once. ± is one standard error over outcome years,",
    "which share their booms and slumps, so it is rough itself.", "",
    `**${verdict.join("; ")}. ${closer && ranges ? "Passed." : "Not passed."}**`, "",
    ...table(HEAD, rows.map(cells)), "", "Shown, not counted:", "", ...table(HEAD, shown.map(cells)), "",
    `Without cases that start before ${NEW_SURVEY} and end in it or later (the survey changed its questions):`, "", ...table(HEAD, without.map(cells)), "",
    "All 26 versions, miss after 5 and after 10 years. From now on these years are used up: no version may be chosen by this table.", "",
    ...table(["Version", "5 years", "10 years"], all.map(([name, five, ten]) => [name, percent(five), percent(ten)])),
  ].join("\n")}\n`;
}

/** Everything that is stored, from the cases to the verdict. */
export function score(cases: readonly Case[], choice: Choice) {
  const at = (some: readonly Case[], horizons: readonly number[]) => horizons.map((ahead) => rowOf(some, ahead, choice));
  const rows = at(cases, DECIDING), shown = at(cases, SHOWN);
  const without = at(cases.filter((c) => c.start >= NEW_SURVEY || c.start + c.ahead < NEW_SURVEY), DECIDING);
  const all = VERSIONS.map(({ name }, i): Miss => {
    const [five, ten] = DECIDING.map((ahead) => missOf(cases.filter((c) => c.ahead === ahead), i));
    return [name, five!, ten!];
  });
  return { result: { choice, passed: passed(rows), rows, shown, without, all, cases }, text: page(choice, rows, shown, without, all) };
}

if (import.meta.main) {
  if (process.argv[2] !== "run") throw new Error("say: node replays/work/locked.ts run");
  if (existsSync(RESULT)) throw new Error("the locked part has been run. It is never run again (RULES.md)");
  const choice = JSON.parse(readFileSync(new URL("results/choice.json", import.meta.url), "utf8")) as Choice;
  const { result, text } = score(casesOf(places(LOCKED_UNTIL), VERSIONS, OPEN_UNTIL + 1, LOCKED_UNTIL, [...SHOWN, ...DECIDING]), choice);
  writeFileSync(RESULT, `${JSON.stringify(result, null, 1)}\n`);
  writeFileSync(PAGE, text);
  console.log(text);
}
