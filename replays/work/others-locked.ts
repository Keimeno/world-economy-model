// Second try, locked part: OECD countries outside Europe, scored once with the version chosen on Europe up to 2014.
//   node replays/work/others-locked.ts run     needs data/facts/de-work/outside-europe.csv; refuses if there is a result already
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { bySex } from "../../blocks/work/history.ts";
import { table } from "../../cases/de/facts.ts";
import { average, skill } from "../../packages/runner/index.ts";
import { AGES, casesOf, IN_USE, nameOf, VERSIONS, type Case, type Country } from "./others.ts";
import { at, missOf, STAYS } from "./others-open.ts";
import { DECIDING, LOCKED_UNTIL, SHOWN } from "./versions.ts";

const RESULT = new URL("results/second-locked.json", import.meta.url), PAGE = new URL("results/second-locked.md", import.meta.url);

/** Countries of outside-europe.csv, for the years in which every group has people and people at work. */
export function outsideEurope(): Country[] {
  const rows = Map.groupBy(table("de-work/outside-europe.csv"), (r) => r.place!);
  return [...rows].map(([code, lines]) => {
    const cell = new Map(lines.map((r) => [[r.year, r.sex, r.age, r.figure].join(), 1000 * Number(r.thousand)]));
    const groups = (year: string, figure: string) => bySex((sex) => AGES.map((from) => cell.get([year, sex, `${from}-${from + 4}`, figure].join()) ?? 0));
    const years = [...new Set(lines.map((r) => r.year!))].sort();
    const whole = years.map((year) => ({ year: Number(year), people: groups(year, "people"), working: groups(year, "working") }))
      .filter(({ people, working }) => [people, working].every(({ men, women }) => [...men, ...women].every((n) => n > 0)));
    return { code, people: new Map(whole.map((w) => [w.year, w.people])), working: new Map(whole.map((w) => [w.year, w.working])) };
  });
}

export type Row = {
  readonly ahead: number;
  readonly cases: number;
  readonly countries: number;
  readonly miss: readonly [chosen: number, inUse: number, stays: number];
  readonly betterThanInUse: readonly [share: number, error: number];
  readonly betterThanStays: readonly [share: number, error: number];
  readonly sign: readonly [chosen: number, inUse: number, stays: number];
  /** Share of cases inside the 80% range: the chosen version and the one in use. */
  readonly held: readonly [chosen: number, inUse: number];
  readonly width: number;
};

export function rowOf(cases: readonly Case[], ahead: number, chosen: number): Row {
  const some = at(cases, ahead), years = some.map((c) => c.start + c.ahead), three = [chosen, IN_USE, STAYS] as const;
  const off = (version: number) => some.map((c) => Math.abs(c.said[version]! / c.came - 1));
  const against = (version: number) => {
    const { better, standardError } = skill(off(chosen), off(version), years);
    return [better, standardError] as const;
  };
  const held = (version: number) => average(some.map((c) => {
    const middle = c.said[version]!;
    return c.came >= middle * c.low[version]! && c.came <= middle * c.high[version]! ? 1 : 0;
  }), years);
  const each = (of: (version: number) => number) => three.map(of) as unknown as readonly [number, number, number];
  return {
    ahead, cases: some.length, countries: new Set(some.map((c) => c.place)).size,
    miss: each((version) => missOf(some, version)),
    betterThanInUse: against(IN_USE), betterThanStays: against(STAYS),
    sign: each((version) => average(some.map((c) => c.said[version]! / c.came - 1), years)),
    held: [held(chosen), held(IN_USE)],
    width: average(some.map((c) => (c.said[chosen]! * (c.high[chosen]! - c.low[chosen]!)) / c.came), years),
  };
}

export const passed = (rows: readonly Row[]) => ({
  closer: rows.every(({ miss: [chosen, inUse, stays] }) => chosen < inUse && chosen < stays),
  ranges: rows.every(({ held: [chosen] }) => chosen >= 0.7 && chosen <= 0.9),
});

const percent = (x: number, digits = 2): string => (100 * x).toFixed(digits);
const lines = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string[] =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`);
const HEAD = ["Years ahead", "Cases", "Countries", "Miss, chosen", "In use", "Stays", "Better than in use, %", "Better than stays, %",
  "With sign: chosen / in use / stays", "Range held, %: chosen / in use", "Width"];

export function score(cases: readonly Case[], chosen: number) {
  const [rows, shown] = [DECIDING, SHOWN].map((horizons) => horizons.map((ahead) => rowOf(cases, ahead, chosen))) as [Row[], Row[]];
  const { closer, ranges } = passed(rows);
  const plusMinus = ([x, error]: readonly [number, number]) => `${percent(x, 1)} ± ${percent(error, 1)}`;
  const cells = (r: Row) => [
    r.ahead, r.cases, r.countries, ...r.miss.map((x) => percent(x)), plusMinus(r.betterThanInUse), plusMinus(r.betterThanStays),
    r.sign.map((x) => percent(x, 1)).join(" / "), r.held.map((x) => percent(x, 0)).join(" / "), percent(r.width, 1),
  ];
  const all = [...VERSIONS.map(nameOf), "stays"].map((name, i) => [name, ...DECIDING.map((ahead) => percent(missOf(at(cases, ahead), i)))]);
  const verdict = [
    `${closer ? "Closer" : "Not closer"} than both rivals after 5 and after 10 years;`,
    `the ranges ${ranges ? "held" : "did not hold"} in 70 to 90% of the cases.`,
    closer && ranges ? "Passed." : "Not passed.",
  ];
  const text = `${["# Share at work, second try, locked part: OECD countries outside Europe", "",
    `Decided before on Europe up to 2014: ${nameOf(VERSIONS[chosen]!)}. Rules: [RULES.md](../RULES.md). Run once.`,
    "Misses are in percent of the number of people at work that came. Every outcome year counts once. ± is one standard error over outcome years.", "",
    `**${verdict.join(" ")}**`, "", ...lines(HEAD, rows.map(cells)), "",
    "Shown, not counted:", "", ...lines(HEAD, shown.map(cells)), "",
    "All versions. These countries are used up now: no version may be chosen by this table.", "",
    ...lines(["Version", "5 years", "10 years"], all)].join("\n")}\n`;
  return { result: { chosen: nameOf(VERSIONS[chosen]!), passed: { closer, ranges }, rows, shown, cases }, text };
}

if (import.meta.main) {
  if (process.argv[2] !== "run") throw new Error("say: node replays/work/others-locked.ts run");
  if (existsSync(RESULT)) throw new Error("the locked part has been run. It is never run again (RULES.md)");
  const choice = JSON.parse(readFileSync(new URL("results/second-choice.json", import.meta.url), "utf8")) as { version: string };
  const chosen = VERSIONS.findIndex((version) => nameOf(version) === choice.version);
  if (chosen < 0) throw new Error(`no version is called "${choice.version}"`);
  const { result, text } = score(casesOf(outsideEurope(), { from: 1900, to: LOCKED_UNTIL }, [...SHOWN, ...DECIDING]), chosen);
  writeFileSync(RESULT, `${JSON.stringify(result, null, 1)}\n`);
  writeFileSync(PAGE, text);
  console.log(text);
}
