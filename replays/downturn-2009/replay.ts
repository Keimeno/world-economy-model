// The first joined replay: what the downturn that everybody forecast early in 2009 does to German pension values and contributions, against going on as the
// pension report of 2008 expected. Rules, fixed before the first run: RULES.md. Prints the tables of RESULT.md: node replays/downturn-2009/replay.ts
import { FACTS } from "../../cases/de/facts.ts";
import { forecast, startAt, type Choice, type ForecastYear, type Start } from "../../cases/de/forecast.ts";
import { open, type Ledger } from "../../packages/records/index.ts";
import type { Draw } from "../../packages/runner/index.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import { openKnown, realFor, withReal, type Known } from "../de-pensions/why.ts";

const REPORT = 2008;
export const DAYS = ["2009-01-31", "2009-04-30"] as const;
export type Day = (typeof DAYS)[number];
export const YEARS = [2009, 2010, 2011, 2012] as const;
/** Years for which the forecasts were made. Later ones grow as in the report. */
const FORECAST_YEARS = [2009, 2010] as const;
export const OUTCOMES = ["value", "covering"] as const;
export type Outcome = (typeof OUTCOMES)[number];
/** The official and joint forecasts, oldest first, and who made them. */
const FORECASTS = [
  { doc: "report-2009-01", by: "government" },
  { doc: "institutes-2009-04", by: "institutes" },
  { doc: "spring-2009-04", by: "government" },
] as const;
const MIDDLE = "pay-middle/work-middle";
/** choice.json, but employees "as the report of 2008 expected". */
const CHOICE: Choice = { pay: "report", contributors: "report", points: "ours" };

export type Sources = { readonly known: Known; readonly downturn: Ledger };
export const openAll = (): Sources => ({ known: openKnown(), downturn: open(new URL("de-downturn-2009", FACTS).pathname) });

const mean = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;
const must = (x: number | undefined, what: string): number => {
  if (x === undefined) throw new Error(`no ${what}`);
  return x;
};

export type Inputs = { readonly pay: number; readonly employees: number; /** Thousand more than the year before. */ readonly unemployed: number };

/** What one forecast says about a year, or undefined where it prints nothing. */
export function saidBy(ledger: Ledger, doc: string, year: number): { readonly [input in keyof Inputs]: number | undefined } {
  const world = ledger.from(doc)[0]!.published;
  const of = (figure: string, about: number) => ledger.known(figure, about, { place: "DE", variant: "forecast", world, doc })?.value;
  const step = (figure: string, change: (now: number, before: number) => number) => {
    const [now, before] = [of(figure, year), of(figure, year - 1)];
    return now === undefined || before === undefined ? undefined : change(now, before);
  };
  return {
    pay: of("pay_growth", year),
    employees: of("employees_growth", year) ?? step("employees", (now, before) => now / before - 1),
    unemployed: of("unemployed_change", year) ?? step("unemployed", (now, before) => now - before),
  };
}

/** Average of the forecasts published by the day, input by input. Undefined for a year that none of them covers. */
export function expected(ledger: Ledger, day: Day, year: number, newestOnly = false): Inputs | undefined {
  const published = FORECASTS.filter(({ doc }) => ledger.from(doc)[0]!.published <= day);
  const counted = published.filter(({ by }, i) => !newestOnly || !published.slice(i + 1).some((later) => later.by === by));
  const said = counted.map(({ doc }) => saidBy(ledger, doc, year));
  const average = (input: keyof Inputs) => {
    const printed = said.flatMap((one) => one[input] ?? []);
    return printed.length === 0 ? undefined : mean(printed);
  };
  const [pay, employees, unemployed] = [average("pay"), average("employees"), average("unemployed")];
  return pay === undefined || employees === undefined || unemployed === undefined ? undefined : { pay, employees, unemployed };
}

/** The report of 2008 under the law of the day. */
export function startOn(day: Day, { known: { sources }, downturn }: Sources, lawOf: string = day): Start {
  const start = startAt(REPORT, sources), { path } = start.input;
  const rate = (from: string) => downturn.known("health_rate_shared", from, { place: "DE", world: day })?.value;
  const [before, after] = [rate("2009-01-01"), rate("2009-07-01")];
  const health = path.health.map((asInReport, i) => {
    if (before === undefined || after === undefined || path.from + i < 2009) return asInReport;
    return path.from + i === 2009 ? (before + after) / 2 : after;
  });
  return { ...start, input: { ...start.input, law: lawKnownOn(lawOf, { withBills: true }), path: { ...path, health } } };
}

/** The downturn against the report: factors for growth by year, 1 where nothing was forecast. */
export type Against = { readonly pay: ReadonlyMap<number, number>; readonly contributors: ReadonlyMap<number, number>; readonly workers: readonly number[] };

/** `say`: another reading of the forecasts. `share`: another share of contributions that moves with the unemployed. Both only for what is shown. */
export type Reading = { readonly say?: (year: number) => Inputs | undefined; readonly share?: number };

export function against(day: Day, { known, downturn }: Sources, to: number, reading: Reading = {}): Against {
  const { say = (year: number) => expected(downturn, day, year), share = paidForUnemployed({ known, downturn }, day) } = reading;
  const { ledger } = known.sources, day2008 = ledger.from(`rvb-${REPORT}`)[0]!.published;
  const inReport = (figure: string, year: number) =>
    must(ledger.known(figure, year, { place: "DE", variant: MIDDLE, world: day2008, doc: `rvb-${REPORT}` })?.value, `${figure} of ${year}`);
  const pay = new Map<number, number>(), contributors = new Map<number, number>(), workers = [1];
  let [atWork, persons, unemployed, level] = [1, inReport("unemployed", REPORT), 1, 1];
  for (let year = REPORT + 1; year <= to; year += 1) {
    const said = (FORECAST_YEARS as readonly number[]).includes(year) ? say(year) : undefined;
    if (said) {
      pay.set(year, (1 + said.pay) / (1 + inReport("pay_growth", year)));
      atWork *= (1 + said.employees) / (1 + inReport("employees_growth", year));
      persons += said.unemployed;
      unemployed = persons / inReport("unemployed", year);
    }
    const now = (1 - share) * atWork + share * unemployed;
    contributors.set(year, now / level);
    level = now;
    workers.push(atWork);
  }
  return { pay, contributors, workers };
}

/** Share of contributions that is paid for the unemployed, without those for children: the last year known. */
export function paidForUnemployed({ known: { sources }, downturn }: Sources, day: Day): number {
  const paid = (figure: string) => must(downturn.known(figure, 2007, { place: "DE", world: day })?.value, `${figure} of 2007`);
  const children = must(sources.ledger.known("income_children", 2007, { place: "DE", variant: MIDDLE, world: day, doc: "rvb-2007" })?.value, "children 2007");
  return paid("income_unemployed") / (paid("income_contributions") - children);
}

/** The years from 2008 on: as the report expected, or with the downturn against it. */
export function follow(start: Start, downturn?: Against, choice: Choice = CHOICE): ForecastYear[] {
  if (!downturn) return forecast(start, choice);
  const { contributors } = start.input.volumes, workers = contributors.map((x, i) => x * downturn.workers[i]!);
  const draw: Draw = (what, year) => (what === "points" ? 1 : downturn[what as "pay" | "contributors"].get(year!) ?? 1) - 1;
  return forecast({ ...start, own: { ...start.own, workers } }, choice, draw);
}

export type Row = { readonly year: number; readonly value: number; readonly covering: number; readonly rate?: number };
export type Path = { readonly name: string; readonly rows: readonly Row[] };

export const PATHS = { without: "no downturn", with: "downturn as expected then" } as const;
export const SHOWN = {
  lawWithout: "no downturn, law of July 2009", lawWith: "downturn, law of July 2009", newest: "downturn, newest forecast of each author only",
  pointsWithout: "no downturn, points of the report", pointsWith: "downturn, points of the report",
  real: "pay and jobs as they came", realLaw: "pay and jobs as they came, law of July 2009",
} as const;
/** The day the law without any cut of pensions stood in the gazette (law-value.json). */
const NO_CUT = "2009-07-21";

/** Both paths that count, then all that is only shown. */
export function pathsOn(day: Day, all: Sources): Path[] {
  const start = startOn(day, all), later = startOn(day, all, NO_CUT), { to } = start.input, downturn = against(day, all, to);
  const ofReport: Choice = { ...CHOICE, points: "report" };
  const real = (from: Start) => withReal(from, realFor(from, all.known), from.input.law, new Set(["pay", "contributors"] as const));
  const paths = {
    [PATHS.without]: follow(start), [PATHS.with]: follow(start, downturn),
    [SHOWN.lawWithout]: follow(later), [SHOWN.lawWith]: follow(later, downturn),
    [SHOWN.newest]: follow(start, against(day, all, to, { say: (year) => expected(all.downturn, day, year, true) })),
    [SHOWN.pointsWithout]: follow(start, undefined, ofReport), [SHOWN.pointsWith]: follow(start, downturn, ofReport),
    [SHOWN.real]: real(start), [SHOWN.realLaw]: real(later),
  };
  const short = ({ year, value, covering, accounts }: ForecastYear): Row => ({ year, value, covering, rate: accounts.rate });
  return Object.entries(paths).map(([name, rows]) => ({ name, rows: rows.map(short) }));
}

export const cameIn = ({ came }: Known): Row[] => YEARS.map((year) =>
  ({ year, value: came.value.get(year)!.value, covering: came.covering.get(year)!.value, rate: came.rate.get(year)!.value }));

/** The value as a share of what came, the covering rate as a share of pay. Above 0: too high. */
export const missOf = (said: Row, came: Row, outcome: Outcome): number => (outcome === "value" ? said.value / came.value - 1 : said.covering - came.covering);

export const averageMiss = (rows: readonly Row[], came: readonly Row[], outcome: Outcome): number =>
  mean(came.map((real) => Math.abs(missOf(rows.find(({ year }) => year === real.year)!, real, outcome))));

export type Comparison = { readonly day: Day; readonly outcome: Outcome; readonly without: number; readonly with: number; readonly closer: boolean };

/** Pay per employee and contributors, the unemployed included, against 2008: expected by the report, expected with the downturn, and as they came. */
export function drivers(day: Day, all: Sources) {
  const start = startOn(day, all), { path, volumes, to } = start.input, real = realFor(start, all.known), downturn = against(day, all, to);
  const upTo = (year: number, of: (year: number) => number) => YEARS.filter((y) => y <= year).reduce((level, y) => level * of(y), 1);
  return YEARS.map((year) => {
    const byReport = { pay: upTo(year, (y) => 1 + path.pay[y - path.from]!), contributors: volumes.contributors[year - REPORT]! };
    const gone = (what: "pay" | "contributors") => byReport[what] * upTo(year, (y) => downturn[what].get(y) ?? 1);
    return {
      year,
      pay: [byReport.pay, gone("pay"), upTo(year, (y) => 1 + real.path.pay[y - path.from]!)],
      contributors: [byReport.contributors, gone("contributors"), real.contributors[year - REPORT]!],
    };
  });
}

/** The four comparisons that decide. */
export function compare(paths: ReadonlyMap<Day, readonly Path[]>, came: readonly Row[]): Comparison[] {
  return DAYS.flatMap((day) => OUTCOMES.map((outcome) => {
    const of = (name: string) => averageMiss(paths.get(day)!.find((path) => path.name === name)!.rows, came, outcome);
    const [without, withIt] = [of(PATHS.without), of(PATHS.with)];
    return { day, outcome, without, with: withIt, closer: withIt < without };
  }));
}

export const passed = (comparisons: readonly Comparison[]): boolean => comparisons.length === 4 && comparisons.every(({ closer }) => closer);

// ---- tables ----

const show = (x: number, digits: number): string => (100 * x).toFixed(digits).replace(/^-(0\.0+)$/, "$1");
const signed = (x: number, digits: number): string => (x > 0 ? "+" : "") + show(x, digits);
const line = (...cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [line(...head), line(...head.map(() => "---")), ...rows].join("\n");
const TITLES = { value: "pension value, %", covering: "covering rate, points" } as const;

export function tables(all: Sources): string[] {
  const came = cameIn(all.known), paths = new Map(DAYS.map((day) => [day, pathsOn(day, all)] as const)), comparisons = compare(paths, came);
  const inputs = DAYS.flatMap((day) => FORECAST_YEARS.flatMap((year) => {
    const said = expected(all.downturn, day, year);
    if (!said) return [line(day, year, "report", "report", "report")];
    return [line(day, year, `${signed(said.pay, 2)}%`, `${signed(said.employees, 2)}%`, Math.round(said.unemployed))];
  }));
  const verdict = comparisons.map((c) => line(c.day, TITLES[c.outcome], show(c.without, 3), show(c.with, 3), c.closer ? "yes" : "no"));
  const byYear = (kind: "value" | "covering" | "rate") => {
    const text = (row: Row) => (kind === "value" ? row.value.toFixed(2) : show(row[kind]!, kind === "rate" ? 1 : 2));
    const cells = (rows: readonly Row[]) => YEARS.map((year, i) => {
      const row = rows.find((one) => one.year === year)!;
      return kind === "rate" ? text(row) : `${text(row)} (${signed(missOf(row, came[i]!, kind), 2)})`;
    });
    return table(["Day", "Path", ...YEARS.map(String)], [
      line("", "came", ...came.map(text)),
      ...DAYS.flatMap((day) => paths.get(day)!.slice(0, 2).map(({ name, rows }) => line(day, name, ...cells(rows)))),
    ]);
  };
  const shown = DAYS.flatMap((day) => paths.get(day)!.map(({ name, rows }) => {
    const misses = OUTCOMES.map((outcome) => show(averageMiss(rows, came, outcome), 2));
    return line(day, name, ...misses, ...YEARS.map((year) => rows.find((row) => row.year === year)!.value.toFixed(2)));
  }));
  const why = DAYS.flatMap((day) => drivers(day, all).map(({ year, pay, contributors }) =>
    line(day, year, ...[...pay, ...contributors].map((level) => signed(level - 1, 1)))));
  return [
    `Passed: ${passed(comparisons) ? "yes" : "no"}`,
    table(["Day", "Average miss", "No downturn", "Downturn", "Closer"], verdict),
    table(["Day", "Year", "Pay per employee", "Employees", "Unemployed, thousand more"], inputs),
    byYear("value"), byYear("covering"), byYear("rate"),
    table(["Day", "Path", "Miss of the value, %", "Miss of the covering rate, points", ...YEARS.map((year) => `Value ${year}`)], shown),
    table(["Day", "Year", "Pay: report", "downturn", "came", "Contributors: report", "downturn", "came"], why),
  ];
}

if (import.meta.main) console.log(tables(openAll()).join("\n\n"));
