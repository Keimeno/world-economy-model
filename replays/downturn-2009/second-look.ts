// The second agent's look at this replay, written after the result was known: the verdict under other fair readings of the forecasts and of the rules, and the
// pension value worked out from the law without the calculator. Nothing here decides. Prints the table of RESULT.md: node replays/downturn-2009/second-look.ts
import type { Choice, Start } from "../../cases/de/forecast.ts";
import { reportSays } from "../de-pensions/rivals.ts";
import {
  against, cameIn, DAYS, expected, follow, missOf, openAll, OUTCOMES, saidBy, startOn, YEARS,
  type Against, type Day, type Inputs, type Reading, type Row, type Sources,
} from "./replay.ts";

const JANUARY = "report-2009-01", INSTITUTES = "institutes-2009-04", SPRING = "spring-2009-04";
const APRIL: Day = "2009-04-30";
const REPORTED: Choice = { pay: "report", contributors: "report", points: "ours" };
const INPUTS = ["pay", "employees", "unemployed"] as const;

const mean = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;
const median = (list: readonly number[]): number => {
  const sorted = list.toSorted((a, b) => a - b), half = sorted.length / 2;
  return mean(sorted.slice(Math.ceil(half) - 1, Math.floor(half) + 1));
};
const rootMeanSquare = (list: readonly number[]): number => Math.sqrt(mean(list.map((x) => x * x)));

type Look = {
  readonly say?: (day: Day, year: number) => Inputs | undefined;
  readonly share?: number;
  readonly choice?: Choice;
  readonly start?: (day: Day) => Start;
  readonly without?: readonly Row[];
  readonly years?: readonly number[];
  readonly together?: (misses: readonly number[]) => number;
};
export type Looked = {
  readonly name: string;
  /** Without and with the downturn: January value, January covering rate, April value, April covering rate. */
  readonly misses: readonly (readonly [number, number])[];
  readonly passed: boolean;
};

/** The reading of the rules first, then one thing changed at a time. */
export function looks(all: Sources): Looked[] {
  const came = cameIn(all.known), { ledger } = all.known.sources;
  const plain = (day: Day, year: number) => expected(all.downturn, day, year);
  const inApril = (say: (year: number) => Inputs | undefined): Look => ({ say: (day, year) => (day === APRIL ? say(year) : plain(day, year)) });
  const from = (docs: readonly string[], average = mean) => (year: number): Inputs | undefined => {
    const said = docs.map((doc) => saidBy(all.downturn, doc, year)), of = INPUTS.map((input) => said.flatMap((one) => one[input] ?? []));
    if (of.some((printed) => printed.length === 0)) return undefined;
    const [pay, employees, unemployed] = of.map((printed) => average(printed)) as [number, number, number];
    return { pay, employees, unemployed };
  };
  const inReport = (figure: string, year: number) =>
    ledger.known(figure, year, { place: "DE", variant: "pay-middle/work-middle", world: DAYS[0], doc: "rvb-2008" })!.value;
  const ofReport = (year: number): Inputs => ({
    pay: inReport("pay_growth", year),
    employees: inReport("employees_growth", year),
    unemployed: inReport("unemployed", year) - inReport("unemployed", year - 1),
  });
  const only = (pick: (said: Inputs, report: Inputs) => Inputs): Look =>
    ({ say: (day, year) => { const said = plain(day, year); return said && pick(said, ofReport(year)); } });

  const list: readonly (readonly [string, Look])[] = [
    ["as the rules have it", {}],
    ["April: spring projection alone", inApril(from([SPRING]))],
    ["April: institutes alone", inApril(from([INSTITUTES]))],
    ["April: middle one of the three", inApril(from([JANUARY, INSTITUTES, SPRING], median))],
    ["April: as if nothing new had come since January", inApril(from([JANUARY]))],
    ["January: 2010 like 2009", { say: (day, year) => plain(day, year) ?? plain(day, 2009) }],
    ["only pay from the forecasts", only((said, report) => ({ ...report, pay: said.pay }))],
    ["only employees and unemployed from the forecasts", only((said, report) => ({ ...said, pay: report.pay }))],
    ["unemployed left out", { share: 0 }],
    ["unemployed pay 10% of contributions", { share: 0.1 }],
    ["contributors from our own blocks, as in choice.json", { choice: { ...REPORTED, contributors: "ours" } }],
    ["April without the health rate of March 2009", { start: () => startOn(DAYS[0], all) }],
    ["no downturn: the report's own printed forecast", { without: reportSays(ledger, 2008) as readonly Row[] }],
    ["larger misses count more (root of the mean square)", { together: rootMeanSquare }],
    ["2010 to 2012 only", { years: [2010, 2011, 2012] }],
  ];
  return list.map(([name, { say, share, choice = REPORTED, start = (day: Day) => startOn(day, all), without, years = YEARS, together = mean }]) => {
    const misses = DAYS.flatMap((day) => {
      const begin = start(day), reading: Reading = { ...(say ? { say: (year) => say(day, year) } : {}), ...(share === undefined ? {} : { share }) };
      const paths = [without ?? follow(begin, undefined, choice), follow(begin, against(day, all, begin.input.to, reading), choice)] as const;
      const missed = (rows: readonly Row[], outcome: (typeof OUTCOMES)[number]) => together(came.filter(({ year }) => years.includes(year))
        .map((real) => Math.abs(missOf(rows.find(({ year }) => year === real.year)!, real, outcome))));
      return OUTCOMES.map((outcome) => [missed(paths[0], outcome), missed(paths[1], outcome)] as const);
    });
    return { name, misses, passed: misses.every(([no, yes]) => yes < no) };
  });
}

// ---- the pension value by hand ----

/** Section 255e (3) as of the law of 26 June 2008: share for private saving. */
const SAVING: Readonly<Record<number, number>> = { 2007: 0.02, 2008: 0.02, 2009: 0.025, 2010: 0.03, 2011: 0.035 };
const round = (x: number, digits: number): number => Math.round(x * 10 ** digits + 1e-6) / 10 ** digits;

/** Sections 68, 68a, 69 and 255g as they stood on both days. Taken from the replay: its inputs, and the contribution rates it found (`rates`, from 2008 on). */
export function valuesByHand({ input, own }: Start, downturn: Against | undefined, rates: ReadonlyMap<number, number>): Map<number, number> {
  const { path, history, volumes } = input, area = volumes.secondArea!;
  const step = (index: readonly number[], year: number) => index[year - 2008]! / index[year - 2009]!;
  const less = (year: number) => downturn?.pay.get(year) ?? 1;
  const pay = (year: number) => (1 + path.pay[year - path.from]!) * less(year);
  const insured = (year: number) => (1 + path.insuredPay[year - path.from]!) * less(year);
  const contributors = (year: number) => step(volumes.contributors, year) * (downturn?.contributors.get(year) ?? 1);
  const rate = (year: number) => rates.get(year) ?? history.rateBefore;
  /** Annex 1 for the running year: final pay of two years before, raised by twice its last growth. */
  const final = (year: number) => history.averagePayGrowth?.[year] ?? pay(year) - 1;
  const preliminary = (year: number) => ((1 + final(year - 2)) * (1 + 2 * final(year - 2))) / (1 + 2 * final(year - 3));

  const level = new Map([[2006, history.pay.beforeLast], [2007, history.pay.last]]), ratio = new Map([[2007, history.ratio.before], [2008, history.ratio.now]]);
  for (let year = 2008; year <= 2011; year += 1) level.set(year, level.get(year - 1)! * pay(year));
  for (let year = 2009; year <= 2011; year += 1) {
    const pensioners = step(own.points, year) / step(area.pensions, year) * step(area.contributions, year);
    ratio.set(year, (ratio.get(year - 1)! * pensioners) / ((contributors(year) * insured(year)) / preliminary(year)));
  }

  const values = new Map<number, number>();
  let [value, open] = [history.value.now, history.catchUp];
  for (const year of YEARS) {
    const [last, before] = [year - 1, year - 2];
    const corrected = round((level.get(before)! * (level.get(before)! / level.get(before - 1)!)) / insured(before), 0);
    const byPay = round(level.get(last)! / corrected, 4);
    const byRate = round((1 - SAVING[last]! - rate(last)) / (1 - SAVING[before]! - rate(before)), 4);
    const byAge = round((1 - round(ratio.get(last)!, 4) / round(ratio.get(before)!, 4)) * 0.25 + 1, 4);
    const formula = round(value * byPay * byRate * byAge, 2), lowest = Math.min(value, round(value * byPay, 2));
    if (formula < lowest) {
      open = round(open * round(formula / lowest, 4), 4);
      value = lowest;
    } else if (year >= 2011 && open < 1 && formula > value) {
      const half = round((round(formula / value, 4) - 1) / 2 + 1, 4), left = round(open * half, 4);
      value = left <= 1 ? round(value * half, 2) : round(value * round(round(formula / value, 4) * open, 4), 2);
      open = Math.min(1, left);
    } else value = formula;
    values.set(year, value);
  }
  return values;
}

export function table(all: Sources): string[] {
  const line = (...cells: readonly string[]) => `| ${cells.join(" | ")} |`, show = (x: number) => (100 * x).toFixed(2);
  const head = ["One thing read differently", "January, value", "January, rate", "April, value", "April, rate", "Passed"];
  return [line(...head), line(...head.map(() => "---")), ...looks(all).map(({ name, misses, passed }) =>
    line(name, ...misses.map(([no, yes]) => `${show(no)} / ${show(yes)}${yes < no ? "" : " no"}`), passed ? "yes" : "no"))];
}

if (import.meta.main) console.log(table(openAll()).join("\n"));
