// Writes the results as pages to read.
import { lawEntries } from "../../rules/de/pension/law.ts";
import { TARGETS, type Outcomes, type Target } from "./outcomes.ts";
import type { LockedResult, OpenResult, RangeResult } from "./run.ts";
import { AHEAD, DECIDING, NO_CHANGE, REPORT, type RangeScore, type Score } from "./score-table.ts";

const percent = (x: number | undefined, digits = 2): string => (x === undefined ? "" : (100 * x).toFixed(digits));
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
const isRival = ({ method }: { readonly method: string }) => method === REPORT || method === NO_CHANGE;

const NAMES: Readonly<Record<Target, string>> = {
  value: "Pension value, %",
  covering: "Covering rate, points",
  rate: "Contribution rate, points",
  level: "Level, points",
};
const UNITS = "Misses: pension value in percent of what came, the others in points.";
const SURE = `"Better" gives every block of two target years the same weight, so it differs from the plain averages next to it. ± is one standard error over
these blocks (packages/runner, \`skill\`). There are only a few blocks, so it is rough itself.`;
const BETTER = "better than the report by %";

const better = ({ better: skill, method }: Score, target: (typeof DECIDING)[number]): string =>
  (method === REPORT ? "" : `${percent(skill[target].better, 0)} ± ${percent(skill[target].standardError, 0)}`);

/** What the README leaves open and the code settles, fixed before the first run. */
const DETAILS = `- **Past pay:** plain average of the ten closed years before the report. Up to 2004 as the Council of Economic Experts printed it in
  November 2005, later as each report saw its own year.
- **Contributors from our blocks:** our index has not grown like the official number. The average yearly difference over the closed years
  since 2001, at most ten, is taken out of the forecast. The official number is worked out as contributions divided by rate and insured pay,
  in the figures of the time. For the reports of 2005 to 2008 there are only 4 to 7 such years, and in them our index grew more slowly, not
  faster.
- **Ranges from draws:** surprises in yearly growth of pay, contributors and points from the year after the report on, each drawn on its
  own. Their size is how much growth swung in the same closed years. The report's estimate of its own year is taken as right, so the range
  of the next pension value is often a single number.
- **Ranges from earlier misses:** all misses known on the day, divided by the root of the years ahead, their 80% point to both sides. Fewer
  than nine: no range.
- **Later knowledge that stays, besides what the README names:** how much of two past trends of the pensioners block goes on was chosen on
  Germany itself, on starts of 2005 to 2014 with outcomes up to 2024 (blocks/pensioners/README.md). It touches points "ours" and "average".
- **Law:** bills that a report counted with count for our forecast as well, although some of them came into the gazette later or never.
- **No change:** the covering rate that the report estimates for its own year stays.`;

const missHead = (target: Target) => [`${NAMES[target]}: all years`, ...AHEAD.map((ahead) => `${ahead}`)];
const missCells = ({ misses }: Score, target: Target) => [0, ...AHEAD].map((ahead) => percent(misses[target].get(ahead)));

/** The two targets that decide. */
const main = (scores: readonly Score[]): string => table(
  ["Forecast", "Together, report = 1", ...DECIDING.flatMap((target) => [...missHead(target), BETTER])],
  scores.map((s) => [s.method, s.together.toFixed(3), ...DECIDING.flatMap((target) => [...missCells(s, target), better(s, target)])]));

const others = (scores: readonly Score[]): string => table(
  ["Forecast", "Rise next year, points", ...missHead("rate"), ...missHead("level")],
  scores.map((s) => [s.method, percent(s.rise), ...missCells(s, "rate"), ...missCells(s, "level")]));

const rangeCells = (found: RangeScore | undefined) => [percent(found?.score), percent(found?.held, 0), percent(found?.width)];
const rangeHead = (kind: string) => [`${kind}: score`, "held %", "width"];
const ranges = (rows: readonly RangeResult[]): string => table(
  ["Forecast", "Target", "Cases", ...rangeHead("Draws"), ...rangeHead("Earlier misses"), "All cases", ...rangeHead("Draws")],
  rows.map(({ method, target, draws, misses, allDraws }) =>
    [method, NAMES[target], draws?.cases ?? 0, ...rangeCells(draws), ...rangeCells(misses), allDraws.cases, ...rangeCells(allDraws)]));

/** For how many of the choices each kind of range scored better. */
const wins = (rows: readonly RangeResult[]): string => DECIDING.map((target) => {
  const some = rows.filter((r) => r.target === target);
  const better = some.filter(({ misses, draws }) => misses && draws && misses.score < draws.score).length;
  return `${NAMES[target].split(",")[0]}: earlier misses better for ${better} of ${some.length} choices`;
}).join("; ");

const everyChoice = ({ choosing, printedThen, all }: OpenResult): string => table(
  ["Forecast", "Together, up to 2015", "by blocks", "printed by the end of 2015", "Together, all outcomes", "by blocks"],
  choosing.map((s) => {
    const [printed, later] = [printedThen, all].map((list) => list.find((x) => x.method === s.method)!) as [Score, Score];
    return [s.method, ...[s.together, s.byBlocks, printed.together, later.together, later.byBlocks].map((x) => x.toFixed(3))];
  }));

/** Best choices by the outcomes that count, then the rivals. */
const bestAndRivals = (scores: readonly Score[], order: readonly string[]): Score[] =>
  [...order, REPORT, NO_CHANGE].map((method) => scores.find((s) => s.method === method)!);

export function openPage(result: OpenResult, came: Outcomes): string {
  const best = result.choosing.filter((s) => !isRival(s)).slice(0, 5).map((s) => s.method);
  const only = (rows: readonly RangeResult[]) => rows.filter((r) => best.includes(r.method));
  const [first, last] = [result.reports[0]!, result.reports.at(-1)!];
  return `# Open part: reports of ${first} to ${last}

Written by \`node replays/de-pensions/run.ts open\`. Rules: [README](../README.md).
${UNITS} ${SURE}

## The five best choices, outcomes up to 2015

This table decides. "Together" is the average of the two misses, each divided by that of the report.

${main(bestAndRivals(result.choosing, best))}

## The same five with all outcomes

They reach into the years on which the locked reports are scored, so they decide nothing.

${main(bestAndRivals(result.all, best))}

## Ranges

80% ranges on the cases for which both kinds exist. Score: width plus ten times the distance outside, smaller is better.

Outcomes up to 2015. ${wins(result.ranges.choosing)}.

${ranges(only(result.ranges.choosing))}

All outcomes. ${wins(result.ranges.all)}.

${ranges(only(result.ranges.all))}

## Shown, not counted

Outcomes up to 2015.

${others(bestAndRivals(result.choosing, best))}

All outcomes.

${others(bestAndRivals(result.all, best))}

## All choices

"By blocks" gives every block of two target years the same weight. "Printed by the end of 2015" leaves out the covering rate of 2015, which was
printed a year later.

${everyChoice(result)}

## What came

${table(["Year", ...TARGETS.map((target) => NAMES[target].split(",")[0]!)], [...came.value.keys()].map((year) => [year, ...TARGETS.map((target) => {
    const found = came[target].get(year);
    return found ? `${target === "value" ? found.value.toFixed(2) : percent(found.value)} (${found.doc}, page ${found.page})` : "";
  })]))}

## Details

${DETAILS}

## Laws passed after the first report

They hit all forecasts alike and are not corrected.

${laws(`${first}-12-31`)}
`;
}

export function lockedPage({ decision, reports, scores, ranges, good }: LockedResult): string {
  return `# Locked part: reports of ${reports[0]} to ${reports.at(-1)}

Decided before: ${JSON.stringify(decision)}. Rules: [README](../README.md).
${UNITS} ${SURE}

**By the rule of the README the forecast is ${good ? "good" : "not good"}.**

${main(scores)}

${table(["Target", "Cases", "Range: score", "held %", "width"], DECIDING.map((target) => [NAMES[target], ranges[target].cases, ...rangeCells(ranges[target])]))}

Shown, not counted:

${others(scores)}

Laws passed after the first of these reports:

${laws(`${reports[0]}-12-31`)}
`;
}

/** Days on which parts of the law changed, from the dated entries of the law module. */
function laws(after: string): string {
  const days = Map.groupBy(lawEntries.filter((e) => e.known_since !== null && e.known_since > after), (e) => e.known_since!);
  return table(["In the gazette", "Parts of the law"], [...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, entries]) =>
    [day, [...new Set(entries.map((e) => `${e.part ?? e.what} (${e.paragraph})`))].join("; ")]));
}
