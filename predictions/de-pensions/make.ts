// Makes the pension prediction of 26 December 2026. Rows that already stand in predictions.csv are never changed, new ones are added.
//   node predictions/de-pensions/make.ts            prints the rows and how the next rise is made up
//   node predictions/de-pensions/make.ts --write    adds the rows that are missing
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { openLedger } from "../../cases/de/facts.ts";
import { forecast, openSources, startAt, type Choice, type Sources, type Start } from "../../cases/de/forecast.ts";
import { startSecond } from "../../cases/de/second.ts";
import type { Figure, Ledger } from "../../packages/records/index.ts";
import type { Target } from "../../replays/de-pensions/outcomes.ts";
import { average, closest, expected, longest, NO_CHANGE, only, OURS, pastMisses, quantiles, REPORT, t90, widened }
  from "../../replays/de-pensions/past-misses.ts";
import type { Method, Miss, Misses, Way } from "../../replays/de-pensions/past-misses.ts";
import { noChange, reportSays, type Said } from "../../replays/de-pensions/rivals.ts";
import { said, secondMisses } from "../../replays/de-pensions/second.ts";
import type { ValueInputs } from "../../rules/de/pension/types.ts";
import { pensionValue } from "../../rules/de/pension/value.ts";
import { longRun } from "../../views/long-run.ts";

export const MADE = "2026-12-26";
const REPORT_YEAR = 2026;
export const HEAD = "id,made,figure,about,low,middle,high,method,known_when,source,outcome";
/** The same calculation with the people of the statistics office: 250,000 migrants a year instead of 497,000. Not the tested method, so without a range. */
export const OFFICE = "ours with official migration";
/** Other people and another correction of contributors (cases/de/second.ts), decided by written rules after the first had been made. Untested. */
export const SECOND = "ours second version";
export const CORRECTED = "ours corrected", PARTS = "ours from parts", SET = "already set";
type Bounds = { readonly low?: number; readonly middle: number; readonly high?: number };
export type Row = Bounds & { readonly figure: string; readonly about: string; readonly method: string; readonly known: string; readonly source: string };

// --- The next rise, July 2027, from its parts ---

/** One past year, the rule of today put to the regulation of `year`: what could be said in December before, and what the regulation printed. */
export type PastRise = {
  readonly year: number;
  /** Growth of pay of the year before: three quarters (today's state of the data), as the report of that autumn saw it, as the regulation printed it. */
  readonly threeQuarters: number;
  readonly byReport: number;
  readonly printed: number;
  /** Growth of insured pay two years before: as the report of the autumn saw it, as the regulation printed it. */
  readonly insuredSeen: number;
  readonly insuredPrinted: number;
  /** Pension value with three quarters, with the report's growth of pay, and as it came. */
  readonly value: number;
  readonly valueByReport: number;
  readonly came: number;
  /** Pay factor with three quarters against the official one, share. */
  readonly miss: number;
  readonly missByReport: number;
};

export type Rise = {
  readonly pay: number;
  readonly correction: number;
  readonly value: Required<Bounds>;
  /** The same with the government's growth of pay. */
  readonly valueByReport: number;
  /** Standard deviation and number of past years of each part. */
  readonly parts: Readonly<Record<
    "last quarter" | "state of the data" | "insured pay",
    { readonly mean: number; readonly spread: number; readonly years: number }
  >>;
  readonly past: readonly PastRise[];
};

type Example = { readonly year: number; readonly place: string; readonly inputs: ValueInputs };
const EXAMPLES = new URL("../../rules/de/pension/value.examples.json", import.meta.url);
/** The regulations of 2025 and 2026 print no figures for the formula, because the value follows the guaranteed level. They play no part then. */
const NOT_PRINTED = { rate: { last: 0.186, beforeLast: 0.186 }, saving: { last: 0.04, beforeLast: 0.04 }, ratio: { last: 0.5, beforeLast: 0.5 } };
/** The reports print the growth of insured pay for a closed year since 2020. */
const FIRST_TEST = 2021;
/** Regulations that print both years of pay in one state of the data. */
const ONE_STATE = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

export function nextRise(ledger: Ledger): Rise {
  const inputs = new Map((JSON.parse(readFileSync(EXAMPLES, "utf8")) as { examples: Example[] }).examples.filter((e) => e.place !== "DE-E")
    .map((e): [number, ValueInputs] => [e.year, { ...NOT_PRINTED, ...e.inputs }]));
  const now = (figure: string, year: number) => ledger.known(figure, year, { place: "DE", world: MADE })!.value;
  const quarters = (year: number) => now("pay_growth_three_quarters", year), fullYear = (year: number) => now("pay_growth_domestic", year);
  const printed = (year: number) => { const { last, beforeLast } = inputs.get(year)!.pay; return last / beforeLast - 1; };
  const closed = years(2006, REPORT_YEAR - 1), gaps = closed.map((year) => fullYear(year) - quarters(year));

  const past = years(FIRST_TEST, REPORT_YEAR).map((year): PastRise => {
    const official = inputs.get(year)!, { pay } = official, seen = growthIn(ledger, year - 1);
    const insuredPrinted = pay.insuredBeforeLast / pay.insuredThirdLast - 1, insuredSeen = seen("insured_pay_growth", year - 2);
    const guess = (growth: number) => pensionValue(withPay(official, growth, insuredSeen)), truth = pensionValue(official);
    const [own, theirs] = [guess(quarters(year - 1)), guess(seen("pay_growth", year - 1))];
    return {
      year, threeQuarters: quarters(year - 1), byReport: seen("pay_growth", year - 1), printed: printed(year), insuredSeen, insuredPrinted,
      value: own.value, valueByReport: theirs.value, came: truth.value,
      miss: own.payFactor / truth.payFactor - 1, missByReport: theirs.payFactor / truth.payFactor - 1,
    };
  });
  const parts = {
    "last quarter": spreadOf(gaps),
    "state of the data": spreadOf(ONE_STATE.map((year) => printed(year) - fullYear(year - 1))),
    "insured pay": spreadOf(past.map((p) => p.insuredPrinted - p.insuredSeen)),
  };
  const official = inputs.get(REPORT_YEAR)!, seen = growthIn(ledger, REPORT_YEAR), insured = seen("insured_pay_growth", REPORT_YEAR - 1);
  const pay = quarters(REPORT_YEAR) + parts["last quarter"].mean;
  const valueWith = (growth: number) => pensionValue(withPay(nextInputs(official, now), growth, insured)).value;
  // The three errors have nothing to do with each other. The fewest years decide how much wider the range has to be.
  const fewest = Math.min(...Object.values(parts).map((p) => p.years));
  const away = t90(fewest - 1) * Math.sqrt(1 + 1 / fewest) * Math.hypot(...Object.values(parts).map((p) => p.spread));
  const correction = (1 + insured) / (official.pay.last / official.pay.beforeLast);
  const value = { low: valueWith(pay - away), middle: valueWith(pay), high: valueWith(pay + away) };
  return { pay, correction, value, valueByReport: valueWith(seen("pay_growth", REPORT_YEAR)), parts, past };
}

/** The inputs with another growth of pay last year and of insured pay the year before. */
const withPay = (inputs: ValueInputs, growth: number, insured: number): ValueInputs => ({
  ...inputs,
  pay: { ...inputs.pay, last: Math.round(inputs.pay.beforeLast * (1 + growth)), insuredBeforeLast: inputs.pay.insuredThirdLast * (1 + insured) },
});

/** July 2027 follows July 2026. The level of pay of 2025 in the state of the data of next spring is not known and hardly matters, so that of 2026 stands in. */
function nextInputs(official: ValueInputs, now: (figure: string, year: number) => number): ValueInputs {
  const { value, netPay } = pensionValue(official), year = official.year + 1, { pay, floor } = official;
  const health = now("health_rate", year) + now("health_extra_rate", year);
  return {
    ...official, year, valueBefore: value, catchUpBefore: 1,
    pay: { ...pay, beforeLast: pay.last, beforeLastThen: pay.last, thirdLastThen: pay.beforeLast, insuredThirdLast: pay.insuredBeforeLast },
    floor: {
      ...floor!, netPayBefore: netPay!, netShareBefore: floor!.netShareNow, netShareNow: 1 - now("social_contribution_employee", year),
      netSharePension: 1 - health / 2 - now("care_rate", year),
    },
  };
}

/** Growth of a year as the report of `report` gives it, in the West where it still has two values. */
function growthIn(ledger: Ledger, report: number): (figure: string, year: number) => number {
  const figures = ledger.from(`rvb-${report}`), kinds = ["pay-middle/work-middle", "actual"], places = ["DE-W", "DE"];
  return (figure, year) => {
    const fits = (f: Figure) => f.figure === figure && f.year === year && kinds.includes(f.variant);
    const found = places.map((place) => figures.find((f) => fits(f) && f.place === place)).find((f) => f !== undefined);
    if (!found) throw new Error(`the report of ${report} prints no ${figure} for ${year}`);
    return found.value;
  };
}

function spreadOf(list: readonly number[]) {
  const mean = average(list);
  return { mean, spread: Math.sqrt(list.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (list.length - 1)), years: list.length };
}

// --- The rows ---

/** The government's forecast of the reserve for the next year against what the report two years later prints. Above 0: too high. */
export function reserveMisses(ledger: Ledger): Readonly<Record<"report" | "no change", readonly number[]>> {
  const of = (report: number, year: number, variant: string) =>
    ledger.from(`rvb-${report}`).find((f) => f.figure === "reserve_months" && f.year === year && f.variant === variant)!.value;
  const reports = years(2005, REPORT_YEAR - 2), middle = "pay-middle/work-middle";
  const miss = (ahead: number) => reports.map((report) => of(report, report + ahead, middle) - of(report + 2, report + 1, "actual"));
  return { report: miss(1), "no change": miss(0) };
}

/** Level that the law guarantees until 2031: past misses, from years without that guarantee or with another one, say nothing about it. */
const GUARANTEED_UNTIL = 2031;
/** Taking off the average miss helped from the third year on, for the pension value only (past-misses.ts). */
const CORRECTED_FROM = 3;
const TARGETS = { pension_value: "value", contribution_rate: "rate", level_before_tax: "level" } as const;
type FigureName = keyof typeof TARGETS;

const KNOWN: Readonly<Record<FigureName, (year: number) => Pick<Row, "known" | "source">>> = {
  pension_value: (year) => ({ known: `by May ${year}`, source: `pension regulation ${year} (Rentenwertbestimmungsverordnung)` }),
  contribution_rate: (year) => ({ known: `December ${year - 1}`, source: `pension report ${year - 1}; law gazette` }),
  level_before_tax: (year) => ({ known: `December ${year + 1}`, source: `pension report ${year + 1} (Rentenversicherungsbericht)` }),
};

const CHOICE: Choice = { pay: "report", contributors: "ours", points: "ours" };
const AS_IN_REPORT: Choice = { pay: "report", contributors: "report", points: "report" };

/**
 * The rate that the law sets if costs miss the forecast as they did before. Past misses of the rate itself say little, because a law held it from 2019 to 2025.
 * `off` is the miss of the covering rate, above 0 = the forecast was too high. More or fewer contributors bring it about, and the law does the rest.
 */
export function ratesIfCostsMiss(start: Start, choice: Choice, off: (ahead: number) => number): ReadonlyMap<number, number> {
  const later = forecast(start, choice).slice(1), wanted = new Map(later.map(({ year, covering }) => [year, covering - off(year - start.report)]));
  const more = new Map(later.map(({ year }) => [year, 1]));
  const run = () => forecast(start, choice, (what, year) => (what === "contributors" ? more.get(year!)! / (more.get(year! - 1) ?? 1) - 1 : 0)).slice(1);
  let rows = run();
  // The value and federal money answer a little to the number of contributors, so it takes a few rounds.
  for (let round = 0; round < 12; round += 1) {
    for (const { year, covering } of rows) more.set(year, (more.get(year)! * covering) / wanted.get(year)!);
    rows = run();
  }
  // The rate moves in steps of 0.1 points, and federal money with it, so costs settle to within half a step.
  const worst = Math.max(...rows.map(({ year, covering }) => Math.abs(covering - wanted.get(year)!)));
  if (!(worst < 0.0005)) throw new Error(`the costs do not settle where they should: ${worst}`);
  return new Map(rows.map(({ year, accounts }) => [year, accounts.rate]));
}

type Bound = { readonly low: number; readonly high: number };
/** One method: what it says from the report's year on, how far it was off before (under the name it has there), and its lower and upper rates by year. */
type Voice = {
  readonly method: string;
  readonly says: readonly Said[];
  readonly seen: (target: Target) => readonly Miss[];
  readonly rate: (year: number) => Bound | undefined;
};

/** Lower and upper rates by year, from the misses of the costs. */
function rateBounds(start: Start, choice: Choice, costs: readonly Miss[], way: Way): Voice["rate"] {
  const furthest = longest(costs), wider = widened(costs, way), off = (ahead: number) => expected(costs, Math.min(ahead, furthest), way, wider)!;
  const low = ratesIfCostsMiss(start, choice, (ahead) => off(ahead).high), high = ratesIfCostsMiss(start, choice, (ahead) => off(ahead).low);
  return (year) => (year - REPORT_YEAR > furthest ? undefined : { low: low.get(year)!, high: high.get(year)! });
}

/** The row of one method, and for ours a second one with the average miss taken off. */
function rowsOf({ method, says, seen, rate }: Voice, figure: FigureName, year: number, way: Way): Row[] {
  const target = TARGETS[figure], middle = says.find((s) => s.year === year)![target], ahead = year - REPORT_YEAR;
  const base = { figure, about: figure === "pension_value" ? `${year}-07-01` : String(year), ...KNOWN[figure](year) };
  if (figure === "contribution_rate") {
    const bounds = rate(year);
    return [{ ...base, method, middle, ...(bounds ? around(middle, bounds.low, bounds.high) : {}) }];
  }
  const guaranteed = figure === "level_before_tax" && year <= GUARANTEED_UNTIL, own = seen(target);
  const off = guaranteed ? undefined : expected(own, ahead, way, widened(own, way));
  // A value is missed by a share of what comes, the others by points.
  const came = (miss: number) => (target === "value" ? middle / (1 + miss) : middle - miss);
  const bounds = off ? around(middle, came(off.high), came(off.low)) : {};
  const rows: Row[] = [{ ...base, method, middle, ...bounds }];
  if (off && method === OURS && target === "value" && ahead >= CORRECTED_FROM) rows.push({ ...base, method: CORRECTED, ...bounds, middle: came(off.mean) });
  return rows;
}

/** The second version, with ranges made in the same way from its own past misses, as replays/de-pensions/second.ts works them out. */
export function secondRows(sources: Sources, misses: readonly Miss[]): Row[] {
  const start = startSecond(REPORT_YEAR, sources), way = closest(misses), seen = (target: Target) => only(misses, OURS, target);
  const voice: Voice = { method: SECOND, says: said(forecast(start, CHOICE)), seen, rate: rateBounds(start, CHOICE, seen("covering"), way) };
  const rows = (figure: FigureName, wanted: readonly number[]) => wanted.flatMap((year) => rowsOf(voice, figure, year, way));
  return [
    ...rows("pension_value", [2028, 2030, 2035, 2040]),
    ...rows("contribution_rate", [2028, 2029, 2030, 2035, 2040]),
    ...rows("level_before_tax", [2035, 2040]),
  ];
}

export function makeRows(sources: Sources, misses: readonly Miss[], rise: Rise): Row[] {
  const { ledger, world } = sources, way = closest(misses), report = reportSays(ledger, REPORT_YEAR);
  const start = startAt(REPORT_YEAR, sources), own = forecast(start, CHOICE);
  const voice = (method: Method, says: readonly Said[], choice?: Choice): Voice => ({
    method, says, seen: (target) => only(misses, method, target),
    rate: choice ? rateBounds(start, choice, only(misses, method, "covering"), way) : () => undefined,
  });
  const voices = [voice(OURS, said(own), CHOICE), voice(REPORT, report, AS_IN_REPORT), voice(NO_CHANGE, noChange(report, world.facts))];
  const table = (figure: FigureName, wanted: readonly number[]) => wanted.flatMap((year) => voices.flatMap((v) => rowsOf(v, figure, year, way)));

  const office = new Map(longRun(sources).map((r) => [r.year, r]));
  const withOffice = (figure: FigureName, wanted: readonly number[]) => wanted.map((year): Row => ({
    figure,
    about: figure === "pension_value" ? `${year}-07-01` : String(year),
    ...KNOWN[figure](year),
    method: OFFICE,
    middle: office.get(year)![TARGETS[figure]],
  }));

  const next = REPORT_YEAR + 1, off = reserveMisses(ledger), months = (of: number) => own[of]!.reserveMonths;
  const printed = (year: number) =>
    ledger.from(`rvb-${REPORT_YEAR}`).find((f) => f.figure === "reserve_months" && f.year === year && f.variant !== "actual")!.value;
  const reserve = (method: Method, middle: number, { low, high }: Misses): Row => ({
    figure: "reserve_months", about: `${next}-12-31`, method, middle, ...around(middle, middle - high, middle - low),
    known: `December ${next + 1}`, source: `pension report ${next + 1} (Rentenversicherungsbericht)`,
  });
  return [
    { figure: "pension_value", about: `${next}-07-01`, method: PARTS, ...rise.value, ...KNOWN.pension_value(next) },
    ...table("pension_value", [2027, 2028, 2030, 2035, 2040]),
    {
      figure: "contribution_rate", about: String(next), method: SET, middle: own[1]!.accounts.rate,
      known: "known when this was made", source: "pension report 2026",
    },
    ...table("contribution_rate", [2028, 2029, 2030, 2035, 2040]),
    ...table("level_before_tax", [2030, 2035, 2040]),
    // Our own past forecasts of the reserve were not stored, so the report's misses stand in for them.
    reserve(OURS, months(1), quantiles(off.report)),
    reserve(REPORT, printed(next), quantiles(off.report)),
    reserve(NO_CHANGE, printed(REPORT_YEAR), quantiles(off["no change"])),
    ...withOffice("pension_value", [2028, 2030, 2035, 2040]),
    ...withOffice("contribution_rate", [2028, 2029, 2030, 2035, 2040]),
    ...withOffice("level_before_tax", [2035, 2040]),
  ];
}

/** A method that was always off to one side has a range beside its middle. The middle still belongs to it. */
const around = (middle: number, low: number, high: number) => ({ low: Math.min(low, middle), high: Math.max(high, middle) });

const DIGITS: Readonly<Record<string, number>> = { pension_value: 2, contribution_rate: 3, level_before_tax: 3, reserve_months: 2 };

export function toLine({ figure, about, low, middle, high, method, known, source }: Row): string {
  const id = ["de-pensions", MADE.slice(0, 7), figure, about.slice(0, 4), method].join("-").replace(/[ _]/g, "-");
  const number = (x: number | undefined) => x?.toFixed(DIGITS[figure]) ?? "";
  return [id, MADE, figure, about, number(low), number(middle), number(high), method, known, source, ""].join(",");
}

/** What stands in the file stays, to the letter. A row counts as there if its id is. */
export function added(file: string, lines: readonly string[]): string {
  const idOf = (line: string) => line.slice(0, line.indexOf(",")), there = new Set(file.split("\n").map(idOf));
  return file + lines.filter((line) => !there.has(idOf(line))).map((line) => `${line}\n`).join("");
}

function years(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function main(write: boolean): void {
  const sources = openSources(), rise = nextRise(openLedger());
  const lines = [...makeRows(sources, pastMisses(sources.ledger), rise), ...secondRows(sources, secondMisses(sources))].map(toLine);
  const file = new URL("predictions.csv", import.meta.url), before = existsSync(file) ? readFileSync(file, "utf8") : `${HEAD}\n`;
  if (write) writeFileSync(file, added(before, lines));
  else console.log([HEAD, ...lines].join("\n"));
  console.log({ ...rise, past: undefined });
  console.table(rise.past);
}

if (import.meta.main) main(process.argv[2] === "--write");
