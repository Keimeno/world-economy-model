// Puts the calculator on the day a pension report was published and lets it run for 15 years. It gets the accounts and assumptions of that report, the law as
// the report counts it, and our own people, contributors and pensioners from what was known then. Rules of the test: replays/de-pensions/README.md.
import { run, type LoopRow, type OwnRise } from "../../blocks/pension-money/index.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import { points, type AgesInLaw } from "../../blocks/pensioners/points.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { workHistory, type Employees, type NearPension, type WorkHistory } from "../../blocks/work/history.ts";
import { onOneBase } from "../../blocks/work/one-base.ts";
import { rates } from "../../blocks/work/rates.ts";
import { counted } from "../../blocks/work/replay.ts";
import { recording, type Figure, type Ledger } from "../../packages/records/index.ts";
import { columnName, draws, rangeOf, run as runDraws, value as pointOf, type Draw, type Range, type UncertainPath } from "../../packages/runner/index.ts";
import type { Accounts, PensionLaw } from "../../rules/de/pension/types.ts";
import { openLedger } from "./facts.ts";
import { lawAt, loadWorld, profileAt, type World } from "./pensioners.ts";
import { reportCase, rules, type ReportCase } from "./report.ts";
import { employees, near, payOf } from "./work.ts";

type From = "report" | "ours" | "average";
export type Choice = { readonly pay: "report" | "report then past" | "halfway"; readonly contributors: From; readonly points: From };

const FROM: readonly From[] = ["report", "ours", "average"];
export const CHOICES: readonly Choice[] = (["report", "report then past", "halfway"] as const).flatMap((pay) =>
  FROM.flatMap((contributors) => FROM.map((points) => ({ pay, contributors, points }))));

/** Everything as it stands today. `startAt` decides what a forecast may see of it. */
export type Sources = { readonly ledger: Ledger; readonly world: World; readonly employees: Employees; readonly near: NearPension };
export const openSources = (): Sources => ({ ledger: openLedger(), world: loadWorld(), employees, near });

/** Growth in years that were closed on the day of the report, oldest first. */
type Past = readonly number[];

/** What was known on the day of a report: the same for all choices. */
export type Start = {
  readonly report: number;
  readonly published: string;
  readonly input: ReportCase;
  readonly past: { readonly pay: Past; readonly contributors: Past; readonly points: Past };
  /** How much faster a year our index of contributors has grown than the official number. */
  readonly tooFast: number;
  /** Indexes from the year of the report on, 1 in the first. */
  readonly own: {
    readonly contributors: readonly number[];
    readonly points: readonly number[];
    /** Everybody at work for pay, if somebody new has to join the contributors. They were at work before, so wages and taxes do not grow with them. */
    readonly workers?: readonly number[];
    readonly ownRise?: OwnRise;
  };
  /** Every figure of the ledger that went in. */
  readonly used: readonly Figure[];
};

export type ForecastYear = LoopRow & { readonly covering: number };

const YEARS_BACK = 10;
/** The first closed accounts in the ledger are those of 2000. */
const FIRST_GROWTH = 2001;
/** The first year of the employees, and the census in the West before those the population file marks. */
const FIRST_EMPLOYEES = 1999, CENSUS_BEFORE = 1987;
/** The only pay levels by age from before the first report. */
const payByAge = payOf(2003);

/** The rate at which income would have met spending: all contributions move with the rate, all other income stays (replays/de-pensions/README.md). */
export const coveringRate = ({ rate, contributions, income, spending }: { rate: number; contributions: number; income: number; spending: number }): number =>
  (rate * (spending - (income - contributions))) / contributions;

export function startAt(report: number, sources: Sources): Start {
  const published = sources.ledger.from(`rvb-${report}`)[0]!.published;
  const ledger = recording(knownBy(sources.ledger, published));
  const input = reportCase(withRates(ledger, report), report);
  const growth = pastGrowth(ledger, published, sources);
  const closed = (first: number) => range(Math.max(first, report - YEARS_BACK), report - 1);
  const years = closed(FIRST_GROWTH);
  const tooFast = mean(years.map((year) => growth.ownContributors(year) - growth.contributors(year)));
  const past = { pay: closed(0).map(growth.pay), contributors: years.map(growth.contributors), points: years.map(growth.points) };
  return { report, published, input, past, tooFast, own: ownVolumes(report, input, sources, tooFast), used: ledger.used() };
}

/** The ledger as it could have been read on a day. */
export function knownBy(ledger: Ledger, day: string): Ledger {
  const until = (world: string) => (world < day ? world : day);
  return {
    known: (figure, about, lookup) => ledger.known(figure, about, { ...lookup, world: until(lookup.world) }),
    series: (figure, lookup) => ledger.series(figure, { ...lookup, world: until(lookup.world) }),
    from: (doc, us) => ledger.from(doc, us).filter((figure) => figure.published <= day),
  };
}

/** The report case takes the contribution rates of the report's year from the next regulation, which came later. The yearly paper on contributions had them. */
const withRates = (ledger: Ledger, report: number): Ledger =>
  ({ ...ledger, from: (doc, us) => ledger.from(doc === `rwb-${report + 1}` ? `contributions-${report}` : doc, us) });

/** Yearly growth of the past in the figures of the time. Both years of a pair come from one document, so that a new way of counting is not taken for growth. */
function pastGrowth(ledger: Ledger, world: string, { world: { facts }, employees }: Sources) {
  const actual = (figure: string, year: number, doc?: string, place = "DE") => ledger.known(figure, year, { place, world, doc })?.value;
  const assumed = (figure: string, year: number, place: string) =>
    ledger.known(figure, year, { place, world, doc: `rvb-${year}`, variant: "pay-middle/work-middle" })?.value;
  const step = (of: (year: number) => number | undefined, year: number): number | undefined => {
    const [now, before] = [of(year), of(year - 1)];
    return now === undefined || before === undefined ? undefined : now / before;
  };
  const must = (found: number | undefined, what: string, year: number): number => {
    if (found === undefined) throw new Error(`no ${what} for ${year} was known on ${world}`);
    return found;
  };
  /** The ledger has no reports of 2002 and 2004. Each prints three closed years. */
  const accounts = (year: number) => `rvb-${year <= 2002 ? 2003 : Math.max(2005, year + 1)}`;

  /** Until 2004 as counted in November 2005, later as each report saw its own year. */
  const pay = (year: number): number => {
    const byLevel = step((y) => actual("pay_per_employee", y), year);
    return byLevel === undefined ? must(assumed("pay_growth", year, "DE"), "growth of pay", year) : byLevel - 1;
  };
  const insuredPay = (year: number): number =>
    (year < 2005 ? undefined : assumed("insured_pay_growth", year, "DE") ?? assumed("insured_pay_growth", year, "DE-W")) ?? pay(year);
  /** Contributions without those for children, as the regulation counts them. The accounts stand in where it prints none; they held 13 months in 2006. */
  const paid = (year: number): number => {
    const regulation = `rwb-${year + 1}`;
    const volume = (y: number) => {
      const [west, east] = ["DE-W", "DE-E"].map((place) => actual("contribution_volume", y, regulation, place));
      return west === undefined || east === undefined ? undefined : west + east;
    };
    const byRegulation = year < 2004 ? undefined : step(volume, year);
    return byRegulation ?? must(step((y) => actual("income_contributions", y, accounts(year)), year), "contributions", year);
  };
  const averageValue = (year: number) => (facts.pensionValue(year - 1, "DE-W") + facts.pensionValue(year, "DE-W")) / 2;
  return {
    pay,
    contributors: (year: number): number => paid(year) / must(step((y) => actual("contribution_rate", y), year), "rate", year) / (1 + insuredPay(year)) - 1,
    points: (year: number): number => must(step((y) => actual("spending_pensions", y, accounts(year)), year), "pensions", year) / step(averageValue, year)! - 1,
    ownContributors: (year: number): number => step((y) => counted(employees, payByAge, y), year)! - 1,
  };
}

/** Contributors and points from our own blocks. People are known on 1 January, employees and pensions of the year before. */
function ownVolumes(report: number, { law, to }: ReportCase, sources: Sources, tooFast: number): Start["own"] {
  const { world } = sources, people = projectWithRanges(world.history, report, to + 1).middle;
  const index = contributors(people, rates(workKnownBy(report, sources), report - 1, law.retirementAge).middle, payByAge).slice(0, to - report + 1);
  return {
    contributors: index.map((level, ahead) => level / (1 + tooFast) ** ahead),
    points: points(people, profileAt(world, report - 1), agesAndExtras(world, report, law), report),
  };
}

/** Shares at work, counted on people as known on 1 January of the report's year: a later census must not correct them backwards. */
function workKnownBy(report: number, { world: { history }, employees, near }: Sources): WorkHistory {
  const until = <T>(rows: ReadonlyMap<number, T>, last: number) => new Map([...rows].filter(([year]) => year <= last));
  const people = until(history.people, report), breaks = new Set([...history.breaks].filter((year) => year <= report));
  return workHistory(onOneBase({ ...history, people, breaks }, FIRST_EMPLOYEES, CENSUS_BEFORE), until(employees, report - 1), near);
}

/** The law of the report with its bills. As long as no table shows who starts at 63 after 45 years, the case counts that by its cost and not by the ages. */
function agesAndExtras(world: World, report: number, law: PensionLaw): AgesInLaw {
  const byCost = lawAt(world, report), born = report - 63;
  if (byCost.longInsuredAge(born) === law.longInsuredAge(born)) return law;
  return { ...byCost, retirementAge: law.retirementAge, earliestAge: law.earliestAge };
}

/** The years from that of the report on. `draw` gives surprises in yearly growth, as `surprises` describes them; without it this is the middle. */
export function forecast({ report, input, past, own }: Start, choice: Choice, draw?: Draw): ForecastYear[] {
  const { path, volumes, to } = input;
  const surprise = (what: string, year: number) => 1 + (draw ? draw(what, year) : 0);
  /** Surprises add up from year to year. */
  const moved = (index: readonly number[], what: string) => {
    let level = 1;
    return index.map((x, i) => x * (i === 0 ? 1 : (level *= surprise(what, report + i))));
  };
  const chosen = (from: From, report: readonly number[], ours: readonly number[]) =>
    from === "report" ? report : report.map((x, i) => (from === "ours" ? ours[i]! : (x + ours[i]!) / 2));
  const contributors = moved(chosen(choice.contributors, volumes.contributors, own.contributors), "contributors");
  const points = moved(chosen(choice.points, volumes.points, own.points), "points");

  /** Growth of pay compared with that in the report, 1 = the same. */
  const pay = new Map(range(1, to - report).map((ahead) => {
    const theirs = path.pay[report + ahead - path.from]!;
    return [report + ahead, ((1 + payGrowth(choice.pay, theirs, mean(past.pay), ahead)) * surprise("pay", report + ahead)) / (1 + theirs)];
  }));
  const faster = (growth: readonly number[], by: (year: number) => number) => growth.map((g, i) => (1 + g) * by(path.from + i) - 1);
  const payOnly = (year: number) => pay.get(year) ?? 1;
  const growthOf = (index: readonly number[], year: number) => index[year - report]! / index[year - report - 1]!;
  /** Value added tax grows like the sum of all wages. */
  const wages = (year: number) => (year <= report ? 1 : payOnly(year) * (growthOf(own.workers ?? contributors, year) / growthOf(volumes.contributors, year)));

  const rows = run({
    ...input,
    rules,
    ...(own.ownRise ? { ownRise: own.ownRise } : {}),
    path: { ...path, pay: faster(path.pay, payOnly), insuredPay: faster(path.insuredPay, payOnly), valueAddedTax: faster(path.valueAddedTax, wages) },
    volumes: {
      ...volumes,
      contributors,
      ...(own.workers ? { workers: own.workers } : {}),
      points,
      pointsAtMiners: (volumes.pointsAtMiners ?? volumes.points).map((x, i) => (x * points[i]!) / volumes.points[i]!),
    },
  });
  return rows.map((row) => ({ ...row, covering: coveringOf(row.accounts) }));
}

/** Growth of pay `ahead` years after that of the report. */
export function payGrowth(choice: Choice["pay"], report: number, past: number, ahead: number): number {
  if (choice === "halfway") return (report + past) / 2;
  return choice === "report" || ahead <= 2 ? report : past;
}

function coveringOf({ rate, income, spending }: Accounts): number {
  const { compulsory, unemployed, children, otherContributions } = income;
  return coveringRate({ rate, contributions: compulsory + unemployed + children + otherContributions, income: total(income), spending: total(spending) });
}

/**
 * How far yearly growth of pay, contributors and points can be off, from the closed years before the report alone: single years swing as they did then, and
 * their average is no surer than so few years make it.
 */
export function surprises({ report, input, past }: Start): Record<keyof Start["past"], UncertainPath> {
  const around = (deviation: number): Range => ({ low: -deviation * TO_90_PERCENT, middle: 0, high: deviation * TO_90_PERCENT });
  const of = (growth: Past): UncertainPath => {
    const swing = spread(growth);
    return {
      from: report + 1,
      trend: Array<number>(input.to - report).fill(0),
      levelError: around(swing / Math.sqrt(growth.length)),
      yearlyError: around(swing),
      memory: 0,
    };
  };
  return { pay: of(past.pay), contributors: of(past.contributors), points: of(past.points) };
}

/** The 80% ranges of pension value and covering rate for every year after the report. */
export function rangesFromDraws(start: Start, choice: Choice, n: number): ReadonlyMap<number, { readonly value: Range; readonly covering: Range }> {
  const drawn = draws(surprises(start), { seed: 1, n, together: false, themes: {} });
  const model = (choice: Choice, draw: Draw) => Object.fromEntries(forecast(start, choice, draw).slice(1).flatMap(({ year, value, covering }) =>
    [[columnName("value", year), value], [columnName("covering", year), covering]]));
  const seen = runDraws(model, choice, drawn);
  const of = (what: string, year: number) => rangeOf(seen[columnName(what, year)]!);
  return new Map(range(start.report + 1, start.input.to).map((year) => [year, { value: of("value", year), covering: of("covering", year) }]));
}

/** Standard deviations from the middle to the 90% point, as the runner counts them. */
const TO_90_PERCENT = 1 / pointOf({ low: -1, middle: 0, high: 1 }, 1);

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const mean = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;
const total = (items: Readonly<Record<string, number>>): number => Object.values(items).reduce((sum, x) => sum + x, 0);

/** Standard deviation, counted for a sample. */
function spread(list: readonly number[]): number {
  const middle = mean(list);
  return Math.sqrt(list.reduce((sum, x) => sum + (x - middle) ** 2, 0) / (list.length - 1));
}
