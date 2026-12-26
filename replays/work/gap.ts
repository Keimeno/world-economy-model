// Why our index of contributors grows faster than the official number, in parts, and what the forecasts of 2005 to 2025 would have said with a correction
// made of those parts. All outcomes are known: this explains the past and proves nothing (RULES.md, part B).
// Prints the tables of GAP.md: node replays/work/gap.ts
import { startAt, type Start } from "../../cases/de/forecast.ts";
import { FIRST_GAP, gapYear, insuredPayGrowth, LAST_GAP, LOOP_PARTS, OFFICIAL_PARTS, partsCorrection } from "../../cases/de/parts.ts";
import type { Correction, GapYear } from "../../cases/de/parts.ts";
import { table as facts } from "../../cases/de/facts.ts";
import { FIRST, LAST, mean, openKnown, realFor, type Known } from "../de-pensions/why.ts";

export const AHEAD = [1, 2, 5, 10] as const;
const TODAY = "2026-12-25", LAST_CLOSED = 2025;
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const total = (list: readonly number[]): number => list.reduce((all, x) => all + x, 0);

export const gapYears = (known: Known): GapYear[] => range(FIRST_GAP, LAST_GAP).map((year) => gapYear(year, known.sources));

/** The years in which every part is known and the official number is that of the law. */
export const FULL = [2006, 2023] as const;

export type Compared = {
  readonly start: Start;
  readonly correction: Correction;
  /** Of the old correction: what comes from the reports' own estimates of insured pay, later replaced by final figures. */
  readonly fromEstimates: number;
  /** What came, 1 in the year of the report: all contributions without those for children, as in why.ts, and those from work alone. By rate and insured pay. */
  readonly came: { readonly all: readonly number[]; readonly work: readonly number[] };
};

export function compare(known: Known, reports = range(FIRST, LAST)): Compared[] {
  const printed = facts("de-work/parts.csv").filter((r) => r.figure === "contributions_compulsory");
  const compulsory = new Map(printed.map((r) => [Number(r.date!.slice(0, 4)), Number(r.value)]));
  const { sources, law } = known, rate = (year: number) => sources.ledger.known("contribution_rate", year, { place: "DE", world: TODAY })!.value;
  const paid = (year: number) => (compulsory.get(year)! - law.contributionsOnce(year)) / rate(year);
  return reports.map((report) => {
    const start = startAt(report, sources), real = realFor(start, known), { path } = real;
    let pay = 1;
    const work = range(report, LAST_CLOSED).map((year) => {
      if (year > report) pay *= 1 + path.insuredPay[year - path.from]!;
      return paid(year) / paid(report) / pay;
    });
    const correction = partsCorrection(report, sources.ledger, sources);
    return { start, correction, fromEstimates: estimates(known, start), came: { all: real.contributors, work } };
  });
}

/** Average gap between the insured pay that the correction in use takes for the closed years and the final figures known on the same day. */
function estimates({ sources: { ledger } }: Known, { report, published }: Start): number {
  const said = (year: number) => {
    const look = { world: published, doc: `rvb-${year}`, variant: "pay-middle/work-middle" };
    return ["DE", "DE-W"].map((place) => ledger.known("insured_pay_growth", year, { ...look, place })?.value).find((x) => x !== undefined)!;
  };
  const years = range(Math.max(2001, report - 10), report - 1);
  return total(years.filter((y) => y >= 2005).map((y) => Math.log(1 + said(y)) - insuredPayGrowth(ledger, published, y).west!)) / years.length;
}

/** The four ways to go on with our index. "parts": what is inside the item of that report. "work only": benefits and other contributions always apart. */
export const WAYS = ["old", "parts", "work only", "none"] as const;
export type Way = (typeof WAYS)[number];

/** How far the contributors were off, as a share of what came. Below 0: too few. */
export function missOf({ start, correction, came }: Compared, way: Way, outcome: keyof Compared["came"], ahead: number): number {
  const index = start.own.contributors[ahead]! * (1 + start.tooFast) ** ahead; // without any correction
  const taken = { old: start.tooFast, parts: correction.tooFast, "work only": correction.workOnly, none: 0 }[way];
  return index / (1 + taken) ** ahead / came[outcome][ahead]! - 1;
}

export const withOutcome = (cases: readonly Compared[], ahead: number): Compared[] => cases.filter(({ start }) => start.report + ahead <= LAST_CLOSED);

const show = (x: number | undefined, digits = 2): string => (x === undefined ? "" : (100 * x).toFixed(digits).replace(/^-(0\.?0*)$/, "$1"));
const row = (...cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [row(...head), row(...head.map(() => "---")), ...rows].join("\n");
const OFFICIAL_NAMES = ["Hours", "Small jobs", "Insured pay", "Average pay", "Benefits", "Others", "Unexplained"];
const LOOP_NAMES = ["Structure", "East", "Small jobs", "Benefits", "Others", "Unexplained"];

export function tables(known: Known): string[] {
  const years = gapYears(known), all = compare(known), full = years.filter(({ year }) => year >= FULL[0] && year <= FULL[1]);
  const line = (name: string | number, g: Omit<GapYear, "year" | "byLaw">) => row(name, show(g.index), show(g.heads), show(g.structure), show(g.official),
    show(g.official === undefined ? undefined : g.index - g.official), ...OFFICIAL_PARTS.map((part) => show(g.parts[part])));
  const summary = (of: (list: readonly number[]) => number) => ({
    index: of(full.map((g) => g.index)),
    heads: of(full.map((g) => g.heads)),
    structure: of(full.map((g) => g.structure)),
    official: of(full.map((g) => g.official!)),
    parts: Object.fromEntries(OFFICIAL_PARTS.map((part) => [part, of(full.map((g) => g.parts[part]!))])) as GapYear["parts"],
  });
  const misses = (outcome: "all" | "work") => WAYS.map((way) => row(way, ...[(x: number) => x, Math.abs].flatMap((size) =>
    AHEAD.map((ahead) => show(mean(withOutcome(all, ahead).map((c) => size(missOf(c, way, outcome, ahead)))), 1)))));
  const missHead = ["Correction", ...["with sign", "distance"].flatMap((kind) => AHEAD.map((ahead) => `${kind}, ${ahead}`))];
  return [
    table(["Year", "Our index", "Heads", "Structure", "Official", "Gap", ...OFFICIAL_NAMES], [
      ...years.map((g) => line(g.byLaw || g.official === undefined ? g.year : `${g.year} *`, g)),
      line(`${FULL.join(" to ")}, a year`, summary(mean)), line(`${FULL.join(" to ")}, together`, summary(total))]),
    table(["Report", "Old", "of it from estimates", "Parts", "Work only", ...LOOP_NAMES], all.map(({ start, correction, fromEstimates }) =>
      row(start.report, show(start.tooFast), show(fromEstimates), show(correction.tooFast), show(correction.workOnly),
        ...LOOP_PARTS.map((part) => (correction.inside.has(part) ? show(correction.parts[part]) : `(${show(correction.parts[part])})`))))),
    table(missHead, misses("all")),
    table(missHead, misses("work")),
    table(["Report", ...AHEAD.flatMap((ahead) => WAYS.map((way) => `${way} ${ahead}`))], all.map((c) => row(c.start.report,
      ...AHEAD.flatMap((ahead) => WAYS.map((way) => (c.start.report + ahead <= LAST_CLOSED ? show(missOf(c, way, "all", ahead), 1) : "")))))),
  ];
}

/** What the change would mean for the forecast of today: contributors after so many years against the correction in use. */
export function today({ sources }: Known, report = 2026) {
  const { tooFast } = startAt(report, sources), correction = partsCorrection(report, sources.ledger, sources);
  return { old: tooFast, parts: correction.tooFast, contributors: [5, 10, 14].map((ahead) => ((1 + tooFast) / (1 + correction.tooFast)) ** ahead - 1) };
}

if (import.meta.main) {
  const known = openKnown(), { old, parts, contributors } = today(known);
  const later = contributors.map((x) => show(x)).join(" / ");
  console.log([...tables(known), `report of 2026: old ${show(old)}, parts ${show(parts)}, contributors after 5 / 10 / 14 years ${later}%`].join("\n\n"));
}
