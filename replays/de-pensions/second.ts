// How far the second version of the forecast (cases/de/second.ts) would have been off in the reports of 2005 to 2025, next to the first version, the report
// and "no change". All outcomes were known when it was built, so this explains the past and proves nothing. It reads the stored results of the first version
// and writes nothing. Prints the tables of SECOND.md: node replays/de-pensions/second.ts
import { sum } from "../../blocks/people/history.ts";
import { learn } from "../../blocks/people/learn.ts";
import { forecast, openSources, startAt, type Choice, type ForecastYear, type Sources, type Start } from "../../cases/de/forecast.ts";
import { pathOfEdition, startSecond, type Second } from "../../cases/de/second.ts";
import { skill } from "../../packages/runner/index.ts";
import { outcomes, type Outcomes, type Target } from "./outcomes.ts";
import { average, closest, expected, heldBy, longest, METHODS, only, OURS, pastMisses, VIEWS, widened, type Method, type Miss } from "./past-misses.ts";
import type { Said } from "./rivals.ts";
import { AHEAD, blockOf, casesOf, DECIDING } from "./score-table.ts";

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
export const REPORTS = range(2005, 2025);
const LAST_OUTCOME = 2026;
/** As in choice.json: only people and the correction differ between the versions, and both sit in `own`. */
export const CHOICE: Choice = { pay: "report", contributors: "ours", points: "ours" };

export const said = (rows: readonly ForecastYear[]): Said[] =>
  rows.map(({ year, value, covering, accounts, level }) => ({ year, value, covering, rate: accounts.rate, level }));

/** Misses in the form of past-misses.ts, under the name of our method there: the ways to make a range look for that name. */
export function missesOf(starts: readonly Start[], came: Outcomes): Miss[] {
  const made = starts.map((start) =>
    ({ method: OURS, report: start.report, published: start.published, said: said(forecast(start, CHOICE)), ranges: new Map() }));
  return casesOf(made, came, LAST_OUTCOME).map(({ target, report, ahead, miss }) => ({ method: OURS, target, report, ahead, miss }));
}

/** What the ranges of the second version are made of. */
export const secondMisses = (sources: Sources, reports: readonly number[] = REPORTS): Miss[] =>
  missesOf(reports.map((report) => startSecond(report, sources)), outcomes(sources.ledger));

/** The first version with only the people or only the correction of the second. */
export function halfSteps(first: Start, second: Second): { readonly people: Start; readonly correction: Start } {
  /** An index that was slowed down by `before`, slowed down by `now` instead. */
  const slowed = (index: readonly number[], before: number, now: number) => index.map((x, ahead) => x * ((1 + before) / (1 + now)) ** ahead);
  return {
    people: { ...first, own: { points: second.own.points, contributors: slowed(second.own.contributors, second.tooFast, first.tooFast) } },
    correction: { ...first, own: { points: first.own.points, contributors: slowed(first.own.contributors, first.tooFast, second.tooFast) } },
  };
}

// ---- tables ----

export const SECOND = "second", FIRST = "first";
type Named = Readonly<Record<string, readonly Miss[]>>;
const row = (...parts: readonly (string | number)[]): string => `| ${parts.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [row(...head), row(...head.map(() => "---")), ...rows].join("\n");
const TITLES = { value: "Pension value, %", covering: "Covering rate, points" } as const;
const DIGITS = { value: 1, covering: 2 } as const;
export const show = (x: number, digits: number): string => (100 * x).toFixed(digits).replace(/^-(0\.0+)$/, "$1");
const at = (misses: readonly Miss[], target: Target, ahead: number) => misses.filter((m) => m.target === target && m.ahead === ahead);

/** Averages over the reports, one line per target and distance. */
function averages(methods: Named, of: (miss: number) => number): string {
  const names = Object.keys(methods);
  return table(["", "Years ahead", "Reports", ...names], DECIDING.flatMap((target) => AHEAD.map((ahead) =>
    row(TITLES[target], ahead, at(methods[names[0]!]!, target, ahead).length,
      ...names.map((name) => show(average(at(methods[name]!, target, ahead).map((m) => of(m.miss))), DIGITS[target]))))));
}

/** One line of the table by report: the first version's miss and the second's. */
export function byReport(report: number, first: readonly Miss[], second: readonly Miss[]): string {
  return row(report, ...DECIDING.flatMap((target) => AHEAD.map((ahead) => {
    const [one, two] = [first, second].map((misses) => at(misses, target, ahead).find((m) => m.report === report)?.miss);
    return one === undefined || two === undefined ? "" : `${show(one, DIGITS[target])} → ${show(two, DIGITS[target])}`;
  })));
}

/** How much smaller the misses of one are than those of another, all years ahead, every block of two target years counting the same. */
function closer(one: readonly Miss[], other: readonly Miss[], target: Target): string {
  const [a, b] = [one, other].map((misses) => misses.filter((m) => m.target === target)) as [Miss[], Miss[]];
  const sizes = (misses: readonly Miss[]) => misses.map((m) => Math.abs(m.miss));
  const { better, standardError } = skill(sizes(a), sizes(b), a.map(({ report, ahead }) => blockOf({ year: report + ahead })));
  return `${show(better, 0)} ± ${show(standardError, 0)}`;
}

/** Net migration a year in persons, average of the ten years from the report on; what else went in. */
export function inputLine(first: Start, second: Second, { world: { history } }: Sources): string {
  const { men, women } = learn(history, first.report).middle.migration, ours = sum(men) + sum(women), path = pathOfEdition(second.edition, history);
  const office = average(range(first.report, first.report + 9).map((year) => sum(path(year).migration.men) + sum(path(year).migration.women)));
  const thousand = (n: number) => String(Math.round(n / 1000)), grown = (index: readonly number[]) => show(index[10]! - 1, 1);
  return row(first.report, first.published, second.edition, thousand(ours), thousand(office), thousand((ours + office) / 2), show(first.tooFast, 2),
    show(second.tooFast, 2), ...(["contributors", "points"] as const).map((what) => `${grown(first.own[what])} → ${grown(second.own[what])}`));
}

function rangeLines(name: string, misses: readonly Miss[]): string[] {
  const way = closest(misses);
  return (["value", "covering", "level"] as const).map((target) => {
    const own = only(misses, OURS, target), wider = widened(own, way), digits = target === "value" ? 1 : 2;
    const next = [2, 4, 9].map((ahead) => {
      const { low, high } = expected(own, ahead, way, wider)!;
      return `${show(low, digits)} to ${show(high, digits)}`;
    });
    return row(name, target === "level" ? "Level, points" : TITLES[target], way, longest(own), wider.toFixed(2),
      show(heldBy(own, way, VIEWS["known then"], undefined, wider).held, 0), ...next);
  });
}

export function tables(sources: Sources): string[] {
  const came = outcomes(sources.ledger), stored = pastMisses(sources.ledger), of = (method: Method) => stored.filter((m) => m.method === method);
  const firsts = REPORTS.map((report) => startAt(report, sources)), seconds = REPORTS.map((report) => startSecond(report, sources));
  const halves = firsts.map((first, i) => halfSteps(first, seconds[i]!)), second = missesOf(seconds, came), first = of(OURS);
  const [, report, noChange] = METHODS, rivals: Named = { [SECOND]: second, [FIRST]: first, [report]: of(report), [noChange]: of(noChange) };
  const steps: Named = {
    [FIRST]: first, "only the people": missesOf(halves.map((h) => h.people), came), "only the correction": missesOf(halves.map((h) => h.correction), came),
    [SECOND]: second,
  };
  const against = Object.keys(rivals).slice(1);
  return [
    averages(rivals, Math.abs), averages(rivals, (miss) => miss),
    table(["Second version closer by, %", ...against],
      DECIDING.map((target) => row(TITLES[target], ...against.map((name) => closer(second, rivals[name]!, target))))),
    averages(steps, Math.abs),
    table(["Report", ...["value", "rate"].flatMap((what) => AHEAD.map((ahead) => `${what} ${ahead}`))], REPORTS.map((year) => byReport(year, first, second))),
    table(["Report", "Published", "Edition", "Migration: ours", "office", "taken", "Correction: first", "second", "Contributors after 10 years, %",
      "Pensions in points, %"], firsts.map((start, i) => inputLine(start, seconds[i]!, sources))),
    table(["Version", "", "Way", "Up to years ahead", "Widened", "Held with misses known then, %", "2 years", "4 years", "9 years"],
      [...rangeLines(FIRST, stored), ...rangeLines(SECOND, second)]),
  ];
}

if (import.meta.main) console.log(tables(openSources()).join("\n\n"));
