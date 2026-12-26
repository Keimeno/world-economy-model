// The experiment on budget changes, by RULES.md. From the root of the project:
//   node experiments/budget-changes/run.ts open      learns, rehearses the scoring on the choosing countries, writes results/open.md and results/choice.json
//   node experiments/budget-changes/run.ts locked    scores the locked countries. Works once, and only after the choice has been committed
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { madeUpGrowth, restlessness } from "./made-up.ts";
import {
  byYears, type ByYears, type Case, casesIn, choose, compare, type Country, type EffectName, effectOn, errors, expect, type Frozen, type Growth, holds,
  judge, learn, leastSquares, type Learned, mean, miss, OUTCOMES, type Part, type Row, rowsOf, score, type Version, VERSION_NAMES,
  VERSIONS,
} from "./model.ts";

const here = (file: string) => new URL(file, import.meta.url);
const table = (file: string): Record<string, string>[] => {
  const [head, ...lines] = readFileSync(here(file), "utf8").trim().split(/\r?\n/).map((line) => line.split(","));
  return lines.map((cells) => Object.fromEntries(head!.map((name, i) => [name, cells[i]!])));
};
const countries = table("parts.csv").map(({ country, group, part }) => ({ code: country, group, part }) as Country);
const cases = table("data/cases.csv").map(({ country, year, taxes, spending, total }): Case =>
  ({ country: country!, year: Number(year), taxes: Number(taxes), spending: Number(spending), total: Number(total) }));
const growthIn = (...files: string[]): Growth => new Map([...Map.groupBy(files.flatMap(table), (row) => row.country!)]
  .map(([country, rows]) => [country, new Map(rows.map(({ year, growth }) => [Number(year), Number(growth)]))]));

const n = (value: number, digits = 2) => value.toFixed(digits);
const share = (value: number) => `${Math.round(100 * value)}%`;
const HORIZON: ByYears<string> = { 1: "same year", 2: "two years" };
type Cases = ByYears<readonly Row[]>;
const only = (all: Cases, keep: (row: Row) => boolean): Cases => byYears((years) => all[years].filter(keep));

/** What the countries of one part say about the size on their own: a line through zero, and one with a constant that all cases share. */
function ownEffect(learned: Learned, rows: readonly Row[]): Record<"through" | "throughError" | "constant" | "withConstant" | "withError", number> {
  const left = (row: Row) => row.actual - expect(learned, row);
  const lines = (some: readonly Row[]) => [leastSquares(some.map((row) => [row.size]), some.map(left))[0]!,
    ...leastSquares(some.map((row) => [1, row.size]), some.map(left))];
  const [through, constant, withConstant] = lines(rows), [throughError, , withError] = errors(rows, lines);
  return { through: through!, throughError: throughError!, constant: constant!, withConstant: withConstant!, withError: withError! };
}

/** The same table for the choosing and for the locked countries. What counts comes first. */
function scored(frozen: Frozen, all: Cases): { lines: string[]; figures: Record<string, unknown> } {
  const { learned, widths, version: chosen } = frozen, verdict = judge(frozen, all);
  const versions = VERSIONS.map((version) => ({ version, ...compare(learned, version, 0, all),
    misses: byYears((years) => miss(learned[years], version, all[years])),
    holds: byYears((years) => holds(learned[years], version, widths[version][years], all[years])) }));
  const none = byYears((years) => miss(learned[years], 0, all[years]));
  const parts: readonly [string, Cases][] = [
    ["all", all], ["without 2010 to 2013 in Europe", only(all, (row) => !row.famous)], ["rich countries", only(all, (row) => row.group === "rich")],
    ["Latin America", only(all, (row) => row.group === "latin")], ["mostly taxes", only(all, (row) => row.kind === "taxes")],
    ["mostly spending", only(all, (row) => row.kind === "spending")], ["budget tightened by 1% or more", only(all, (row) => row.size >= 1)],
  ];
  const shown = parts.map(([name, some]) => ({ name, cases: byYears((years) => some[years].length),
    none: byYears((years) => miss(learned[years], 0, some[years])),
    misses: byYears((years) => miss(learned[years], chosen, some[years])), score: score(learned, chosen, 0, some),
    againstCommon: score(learned, chosen, 1, some) }));
  const own = byYears((years) => ownEffect(learned[years], all[years]));
  const ownCalm = byYears((years) => ownEffect(learned[years], all[years].filter((row) => !row.famous)));
  const differentYears = (years: 1 | 2) => new Set(all[years].map((row) => row.year)).size;
  const slope = (effect: number, error: number) => `${n(effect)} (${n(error)})`;
  return {
    figures: { cases: byYears((years) => all[years].length), years: byYears(differentYears), verdict, none, versions, shown, own, ownCalm },
    lines: [
      `**What counts.** Chosen: version ${chosen}, ${VERSION_NAMES[chosen]}. ${all[1].length} cases in ${differentYears(1)} years (same year), `
        + `${all[2].length} in ${differentYears(2)} (two years).`, "",
      "| Against | Miss divided by the rival's | One standard error | With four-year blocks | |", "| --- | --- | --- | --- | --- |",
      ...verdict.rivals.map((one) => `| ${one.rival === 0 ? "no effect" : "version 1"} | ${n(one.score, 3)} | ${n(one.error, 3)} | `
        + `${n(one.errorInBlocks, 3)} | ${one.verdict} |`),
      "", `80% ranges hold in ${OUTCOMES.map((years) => `${share(verdict.holds[years])} (${HORIZON[years]})`).join(" and ")} of the cases; `
        + "they have to in 70 to 90%.", "",
      "**All versions.** Average miss in points of growth; the ratio is against \"no effect\", both outcomes counting the same.", "",
      "| Version | Miss, same year | Miss, two years | Ratio | One standard error | Ranges hold, same year | two years |",
      "| --- | --- | --- | --- | --- | --- | --- |",
      `| no effect | ${n(none[1])} | ${n(none[2])} | 1.000 | | | |`,
      ...versions.map((one) => `| ${one.version}. ${VERSION_NAMES[one.version]}${one.version === chosen ? " **(chosen)**" : ""} | `
        + `${n(one.misses[1])} | ${n(one.misses[2])} | ${n(one.score, 3)} | ${n(one.error, 3)} | ${share(one.holds[1])} | ${share(one.holds[2])} |`),
      "", "**Shown, not counted: parts of the cases,** chosen version.", "",
      "| Cases | Number, same year | two years | Miss, same year: no effect | chosen | two years: no effect | chosen | Ratio | Against version 1 |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      ...shown.map((one) => `| ${one.name} | ${one.cases[1]} | ${one.cases[2]} | ${n(one.none[1])} | ${n(one.misses[1])} | `
        + `${n(one.none[2])} | ${n(one.misses[2])} | ${n(one.score, 3)} | ${n(one.againstCommon, 3)} |`),
      "", "**Shown, not counted: what these countries say on their own.** Points of growth per 1% of GDP after \"no effect\" is taken off, "
        + "standard error in brackets.", "",
      "| Outcome | Line through zero | Line with a constant | the constant | Through zero, without 2010 to 2013 in Europe |", "| --- | --- | --- | --- | --- |",
      ...OUTCOMES.map((years) => `| ${HORIZON[years]} | ${slope(own[years].through, own[years].throughError)} | `
        + `${slope(own[years].withConstant, own[years].withError)} | ${n(own[years].constant)} | `
        + `${slope(ownCalm[years].through, ownCalm[years].throughError)} |`),
    ],
  };
}

const NAMES: Readonly<Record<EffectName, string>> = {
  common: "1. everywhere the same", taxes: "2. mostly taxes", spending: "2. mostly spending", weak: "3. after a weak year", normal: "3. otherwise",
  rich: "4. rich countries", latin: "4. Latin America",
};
const belongs = (name: EffectName) => (row: Row): boolean => name === "common" || row.kind === name || row.group === name || (name === "weak" && row.weak)
  || (name === "normal" && !row.weak);
const RULES_LINE = (part: string) => `Growth: World Bank, copy of 25 December 2026, today's figures, revised since. ${part}`;

function open(): void {
  const growth = growthIn("outcomes.csv"), rows = (part: Part) => byYears((years) => rowsOf(part, years, countries, cases, growth));
  const learning = rows("learn"), choosing = rows("choose"), frozen = choose(learning, choosing), { learned } = frozen;
  const learningCases = byYears((years) => casesIn(learning[years])), choosingCases = byYears((years) => casesIn(choosing[years]));
  const names = Object.keys(NAMES) as EffectName[];
  const figures = (some: readonly Row[]) => { const { expected, effects } = learn(some); return [...expected, ...names.map((name) => effects[name])]; };
  const error = byYears((years) => errors(learning[years], figures)), inBlocks = byYears((years) => errors(learning[years], figures, 4));
  const calmRows = byYears((years) => learning[years].filter((row) => !row.famous));
  const calm = byYears((years) => ({ effects: learn(calmRows[years]).effects, error: errors(calmRows[years], figures) }));
  const effectLine = (name: EffectName, i: number) => `| ${NAMES[name]} | ` + OUTCOMES.map((years) => `${learningCases[years].filter(belongs(name)).length} | `
    + `${n(learned[years].effects[name])} | ${n(error[years][4 + i]!)} | ${n(inBlocks[years][4 + i]!)} | `
    + `${n(calm[years].effects[name])} (${n(calm[years].error[4 + i]!)}) |`).join(" ");
  const ratios = VERSIONS.map((version) =>
    ({ version, learning: score(learned, version, 0, learningCases), choosing: score(learned, version, 0, choosingCases) }));
  const rehearsal = scored(frozen, choosingCases), verdict = judge(frozen, choosingCases);
  const quiet = byYears((years) => learning[years].length - learningCases[years].length);

  const text = [
    "# Budget changes: learning and choosing countries", "",
    `Written by \`node experiments/budget-changes/run.ts open\`. ${RULES_LINE("No locked outcome was read.")}`, "",
    "## Expected without a measure", "",
    `Learned on years without a measure in the learning countries: ${quiet[1]} for the same year, ${quiet[2]} for two years. `
      + "Standard error in brackets.", "",
    "| Outcome | Constant | Growth of the year before | Average of the ten years before | Gap of the other countries in that year |",
    "| --- | --- | --- | --- | --- |",
    ...OUTCOMES.map((years) => `| ${HORIZON[years]} | ${learned[years].expected.map((value, i) => `${n(value)} (${n(error[years][i]!)})`).join(" | ")} |`),
    "", "## Effects, learned on the learning countries", "",
    "Points of growth for 1% of GDP of tax rises or spending cuts. Errors: every year left out once, and blocks of four years. Last column: learned "
      + "without 2010 to 2013 in Europe.", "",
    `| Version and effect | ${OUTCOMES.map((years) => `Cases, ${HORIZON[years]} | Effect | Error | in blocks | without 2010-13`).join(" | ")} |`,
    `| --- | ${"--- | ".repeat(10).trim()}`, ...names.map(effectLine),
    "", "Version 5 lies halfway between 3 and 1: "
      + OUTCOMES.map((years) => `${n((learned[years].effects.weak + learned[years].effects.common) / 2)} after a weak year and `
        + `${n((learned[years].effects.normal + learned[years].effects.common) / 2)} otherwise (${HORIZON[years]})`).join("; ") + ".",
    "", "## Choice", "", "Miss divided by that of \"no effect\", both outcomes counting the same. The smallest in the choosing countries is taken.", "",
    "| Version | Learning countries | Choosing countries |", "| --- | --- | --- |",
    ...ratios.map((one) => `| ${one.version}. ${VERSION_NAMES[one.version]} | ${n(one.learning, 3)} | ${n(one.choosing, 3)}`
      + `${one.version === frozen.version ? " **(chosen)**" : ""} |`),
    "", "## Misses in the learning countries", "", "| Version | Same year | Two years |", "| --- | --- | --- |",
    ...([0, ...VERSIONS] as const).map((version) => `| ${version === 0 ? "no effect" : `${version}. ${VERSION_NAMES[version]}`} | `
      + `${OUTCOMES.map((years) => n(miss(learned[years], version, learningCases[years]))).join(" | ")} |`),
    "", "80% ranges, added to the forecast of the chosen version: "
      + OUTCOMES.map((years) => frozen.widths[frozen.version][years].map((value) => n(value)).join(" to ") + ` (${HORIZON[years]})`).join("; ") + ".",
    "", "## Rehearsal: the choosing countries scored as if they were locked", "", `**${verdict.passed ? "Would pass" : "Would not pass"}:** ${verdict.why}.`,
    "The choice was made on the same countries, so this looks better than it is.", "", ...rehearsal.lines,
    "", "## Could the program find an effect at all?", "", ...power(growth), "",
  ];
  writeFileSync(here("results/open.md"), text.join("\n"));
  writeFileSync(here("results/choice.json"), `${JSON.stringify({ chosen: `version ${frozen.version}: ${VERSION_NAMES[frozen.version]}`,
    rule: "smallest average miss in the choosing countries, both outcomes counting the same, each divided by \"no effect\"", ratios, ...frozen }, null, 1)}\n`);
  console.log(`chosen: version ${frozen.version}, ${VERSION_NAMES[frozen.version]}. Rehearsal: ${verdict.why}`);
}

/** The real list of cases with made-up growth that is about as restless as the real one: how often would the whole experiment pass? */
function power(growth: Growth): string[] {
  const calm = restlessness(countries.filter(({ part }) => part !== "locked"), growth), WORLDS = 100;
  const worlds: readonly [string, (one: Case, afterWeakYear: boolean) => number][] = [
    ["none", () => 0], ["-0.5 everywhere", () => -0.5], ["-1 everywhere", () => -1], ["-2 everywhere", () => -2],
    ["-2 for taxes, 0 for spending", ({ taxes, spending }) => (taxes >= spending ? -2 : 0)],
    ["-2 after a weak year, -0.5 otherwise", (_, weak) => (weak ? -2 : -0.5)],
  ];
  const lines = worlds.map(([name, effect], w) => {
    const runs = Array.from({ length: WORLDS }, (_, i) => {
      const made = madeUpGrowth(countries, cases, { seed: 1000 * w + i, effect, ...calm });
      const rows = (part: Part) => byYears((years) => rowsOf(part, years, countries, cases, made)), frozen = choose(rows("learn"), rows("choose"));
      const locked = rows("locked"), verdict = judge(frozen, byYears((years) => casesIn(locked[years])));
      return { passed: verdict.passed, closer: verdict.rivals[0]!.verdict === "closer", common: frozen.learned[1].effects.common, version: frozen.version };
    });
    const count = (of: (run: (typeof runs)[number]) => boolean) => runs.filter(of).length;
    return `| ${name} | ${n(mean(runs.map((run) => run.common)))} | ${count((run) => run.closer)} | ${count((run) => run.passed)} | `
      + `${VERSIONS.map((version: Version) => count((run) => run.version === version)).join(", ")} |`;
  });
  return [`Made-up growth, the real sizes. Per true effect ${WORLDS} worlds, run through learning, choice and locked scoring.`, "",
    "| True effect per 1% of GDP | Found on average, version 1, same year | Closer than \"no effect\", of 100 | Passed, of 100 | Versions 1 to 5 chosen |",
    "| --- | --- | --- | --- | --- |", ...lines];
}

/** Scores the locked countries. Everything used was written down and committed before: version, effects, ranges. */
function locked(): void {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: here(".").pathname, encoding: "utf8" }).trim();
  if (existsSync(here("results/locked.json"))) throw new Error("the locked countries have been scored already; there is no second run");
  const files = ["RULES.md", "parts.csv", "outcomes.csv", "locked-outcomes.csv", "model.ts", "run.ts", "results/choice.json"];
  git("ls-files", "--error-unmatch", "--", ...files);
  if (git("status", "--porcelain", "--", ...files) !== "") throw new Error("commit the program and the choice first");
  const commit = git("log", "-1", "--format=%H", "--", "results/choice.json");
  const frozen = JSON.parse(readFileSync(here("results/choice.json"), "utf8")) as Frozen;
  writeFileSync(here("results/locked.json"), `{ "started": "${new Date().toISOString()}", "choice": "${commit}" }\n`, { flag: "wx" });

  const growth = growthIn("outcomes.csv", "locked-outcomes.csv");
  const all = byYears((years) => casesIn(rowsOf("locked", years, countries, cases, growth)));
  const { lines, figures } = scored(frozen, all), verdict = judge(frozen, all);
  const record = { run: new Date().toISOString(), choice: commit, version: frozen.version, ...figures };
  writeFileSync(here("results/locked.json"), `${JSON.stringify(record, null, 1)}\n`);
  writeFileSync(here("results/locked.md"), [
    `**${verdict.passed ? "Passed" : "Not passed"}:** ${verdict.why}.`, "",
    `Locked countries, scored once on ${record.run.slice(0, 10)}. Choice committed before in ${commit.slice(0, 10)}. ${RULES_LINE("")}`.trim(), "",
    ...lines, "",
  ].join("\n"));
  // Single cases with their sizes stay out of git (terms of the IMF).
  writeFileSync(here("data/scored-cases.csv"), ["country,year,years,actual,no_effect,forecast,effect_per_1pct",
    ...OUTCOMES.flatMap((years) => all[years].map((row) => [row.country, row.year, years, n(row.actual, 3), n(expect(frozen.learned[years], row), 3),
      n(expect(frozen.learned[years], row) + effectOn(frozen.learned[years], frozen.version, row) * row.size, 3),
      n(effectOn(frozen.learned[years], frozen.version, row), 3)].join(",")))].join("\n") + "\n");
  console.log(`${verdict.passed ? "Passed" : "Not passed"}: ${verdict.why}`);
}

const step = process.argv[2];
if (step === "open") open();
else if (step === "locked") locked();
else throw new Error("say open or locked");
