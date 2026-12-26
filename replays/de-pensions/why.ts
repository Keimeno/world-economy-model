// Why the forecasts missed: puts what really came into the forecast of each report, one input after the other, and sees how much of the miss goes away.
// It uses later knowledge on purpose. This is an explanation of the past, never a forecast, and a rule learned from it is untested. Prints the tables of
// WHY.md: node replays/de-pensions/why.ts. It reads no result of the locked run and writes nothing.
import { bySex, peopleIn, sum } from "../../blocks/people/history.ts";
import { learn } from "../../blocks/people/learn.ts";
import { project } from "../../blocks/people/project.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { GROUPS, midYear, NO_WORK_FROM } from "../../blocks/work/history.ts";
import { forecast, openSources, startAt, type Choice, type ForecastYear, type Sources, type Start } from "../../cases/de/forecast.ts";
import { extraVolume } from "../../cases/de/pensioners.ts";
import { history as workSeen, paidEmployees, payOf, people as peopleSeen } from "../../cases/de/work.ts";
import { lawKnownOn, type KnownPensionLaw } from "../../rules/de/pension/law.ts";
import type { Accounts, PensionLaw } from "../../rules/de/pension/types.ts";
import { outcomes, type Outcomes } from "./outcomes.ts";
import { reportSays } from "./rivals.ts";

const TODAY = "2026-12-25";
export const FIRST = 2005, LAST = 2025;
/** The last year with closed accounts. */
const LAST_CLOSED = 2025;
/** The report of today, for what the same misses would do from now on. */
const LATEST = 2026;
/** The choice of choice.json. The report's own volumes in the place of ours make it the forecast of the report. */
const CHOICE: Choice = { pay: "report", contributors: "ours", points: "ours" };

export const INPUTS = ["pay", "contributors", "points", "laws", "federal"] as const;
export type Input = (typeof INPUTS)[number];
export type Who = "ours" | "report";
export const WHO: readonly Who[] = ["ours", "report"];
export type Target = "value" | "covering";
export const AHEAD = [1, 2, 5, 10] as const;

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
export const mean = (list: readonly number[]): number => list.reduce((all, x) => all + x, 0) / list.length;

/** Everything as it stands today. */
export type Known = { readonly sources: Sources; readonly came: Outcomes; readonly law: KnownPensionLaw };
export const openKnown = (): Known => {
  const sources = openSources();
  return { sources, came: outcomes(sources.ledger), law: lawKnownOn(TODAY, { withBills: true }) };
};

/** What really came, for the years after a report. Years without results go on as in the forecast. */
export type Real = {
  readonly path: Start["input"]["path"];
  /** Real average pay of the insured, which the pensioner ratio uses. */
  readonly averagePay: Readonly<Record<number, number>>;
  /** Indexes, 1 in the report's estimate of its own year, so that an error in that estimate counts here too. Points without the pensions of later laws. */
  readonly contributors: readonly number[];
  readonly points: readonly number[];
  /** Pensions added by laws passed after the report, 1 = none. */
  readonly byLaterLaws: readonly number[];
  /** Federal subsidies beyond what the rules of the law give with real pay, people and points, million euros. */
  readonly federal: ReadonlyMap<number, number>;
};

const paidIn = ({ income }: Accounts): number => income.compulsory + income.unemployed + income.otherContributions;
const subsidies = ({ income }: Accounts): number => income.federalGeneral + income.federalAdditional + income.federalRaised;

/** The forecast with some inputs as they really came. */
export function withReal(start: Start, real: Real, law: PensionLaw, inputs: ReadonlySet<Input>): ForecastYear[] {
  const { input, own } = start, laws = inputs.has("laws");
  const points = (inputs.has("points") ? real.points : own.points).map((x, i) => x * (laws ? real.byLaterLaws[i]! : 1));
  const known: PensionLaw = laws ? law : input.law;
  const withPay = { path: real.path, history: { ...input.history, averagePayGrowth: { ...input.history.averagePayGrowth, ...real.averagePay } } };
  const extra = (year: number) => (inputs.has("federal") ? real.federal.get(year) ?? 0 : 0);
  return forecast({
    ...start,
    own: { contributors: inputs.has("contributors") ? real.contributors : own.contributors, points },
    input: {
      ...input,
      ...(inputs.has("pay") ? withPay : {}),
      law: { ...known, federalSpecial: (year) => known.federalSpecial(year) + extra(year) },
    },
  }, CHOICE);
}

export function realFor(start: Start, { sources, law }: Known): Real {
  const { report, input } = start, { path, accounts, to } = input, figure = resultsOf(sources);
  const pay = path.pay.map((theirs, i) => figure.payGrowth(path.from + i) ?? theirs);
  const averageValue = (year: number) => (sources.world.facts.pensionValue(year - 1, "DE-W") + sources.world.facts.pensionValue(year, "DE-W")) / 2;
  const later = laterVolume(start, sources, law), closed = (year: number) => year > report && year <= LAST_CLOSED;
  const pointsPaid = (year: number) =>
    (figure.accounts("spending_pensions", year) / averageValue(year)) / (accounts.spending.pensions / averageValue(report)) / later[year - report]!;
  const averagePay = range(report - 1, LAST_CLOSED).flatMap((year) => {
    const [before, now] = [law.averagePay(year - 1), law.averagePay(year)];
    return before === undefined || now === undefined ? [] : [[year, now / before - 1] as const];
  });

  let real: Real = {
    path: {
      ...path,
      pay,
      insuredPay: path.insuredPay.map((theirs, i) => figure.insuredPayGrowth(path.from + i) ?? theirs),
      valueAddedTax: path.valueAddedTax.map((theirs, i) => ((1 + theirs) * (1 + pay[i]!)) / (1 + path.pay[i]!) - 1),
    },
    averagePay: Object.fromEntries(averagePay),
    contributors: start.own.contributors,
    points: goOn(range(report, to).map((year) => (closed(year) ? pointsPaid(year) : undefined)), start.own.points),
    byLaterLaws: later,
    federal: new Map(),
  };
  // Contributions and federal money hang on each other through the contribution rate, so both are found in a few rounds.
  for (let round = 0; round < ROUNDS; round += 1) {
    const rows = withReal(start, real, law, new Set(INPUTS));
    const paid = rows.map(({ year, accounts: a }, i) =>
      (closed(year) ? (real.contributors[i]! * figure.paidForWork(year)) / figure.accounts("contribution_rate", year) / (paidIn(a) / a.rate) : undefined));
    const missing = rows.filter(({ year }) => closed(year))
      .map(({ year, accounts: a }) => [year, (real.federal.get(year) ?? 0) + figure.accounts("income_federal", year) - subsidies(a)] as const);
    real = { ...real, contributors: goOn(paid, start.own.contributors), federal: new Map(missing) };
  }
  return real;
}
const ROUNDS = 6;

/** Real values as long as there are any, then the growth of the forecast. */
function goOn(real: readonly (number | undefined)[], forecast: readonly number[]): number[] {
  let level = 1;
  return real.map((x, i) => (level = i === 0 ? 1 : x ?? (level * forecast[i]!) / forecast[i - 1]!));
}

/** Pensions added by laws that the report did not count, as the bills put their cost. */
function laterVolume({ report, input }: Start, { world }: Sources, law: PensionLaw): number[] {
  const at63 = { ...world, costs: world.costs.filter((cost) => cost.part === "full pension at 63 after 45 years") };
  const born = report - 63, knew63 = input.law.longInsuredAge(born) === law.longInsuredAge(born);
  let level = 1;
  return range(report, input.to).map((year) => {
    if (year === report) return level;
    level *= (1 + law.extraVolume(year)) / (1 + input.law.extraVolume(year));
    return knew63 ? level : (level *= 1 + extraVolume(at63, year, LAST_CLOSED));
  });
}

/** Results by year: accounts from the first report that prints them closed, pay as the regulations took it. */
function resultsOf({ ledger }: Sources) {
  const look = (figure: string, year: number, doc: string, places: readonly string[], variant?: string): number | undefined => {
    for (const place of places) {
      const found = ledger.known(figure, year, { place, world: TODAY, doc, variant });
      if (found) return found.value;
    }
    return undefined;
  };
  const accounts = (figure: string, year: number): number => {
    const found = look(figure, year, `rvb-${year + 1}`, ["DE", "DE-W"]);
    if (found === undefined) throw new Error(`no ${figure} for ${year}`);
    return found;
  };
  // Regulations print both states of the data for a year only where they differ. That of 2006 printed no pay: a law had ruled out a rise.
  const inRegulation = (figures: readonly string[], year: number, printed: number) =>
    figures.map((figure) => look(figure, year, `rwb-${printed}`, ["DE-W", "DE"])).find((x) => x !== undefined);
  const BEFORE = ["pay_before_last_now", "pay_before_last_then"];
  const step = (now: number | undefined, before: number | undefined) => (now === undefined || before === undefined ? undefined : now / before - 1);
  return {
    accounts,
    /** Without contributions for children, which the federal budget pays. Until 2018 only the estimate in the report of the same year shows them. */
    paidForWork: (year: number): number => {
      const estimated = look("income_children", year, `rvb-${year}`, ["DE"], "pay-middle/work-middle");
      const children = look("income_children", year, `rvb-${year + 1}`, ["DE"]) ?? estimated;
      if (children === undefined) throw new Error(`no contributions for children for ${year}`);
      return accounts("income_contributions", year) - children;
    },
    payGrowth: (year: number): number | undefined => {
      if (year < 2005 || year > LAST_CLOSED) return undefined;
      if (year === 2005) return step(inRegulation(BEFORE, 2005, 2007), inRegulation(["pay_last"], 2004, 2005));
      return step(inRegulation(["pay_last"], year, year + 1), inRegulation(BEFORE, year - 1, year + 1));
    },
    insuredPayGrowth: (year: number): number | undefined => {
      if (year < 2005 || year > LAST_CLOSED) return undefined;
      if (year === LAST_CLOSED) return look("insured_pay_growth", year, `rvb-${year + 1}`, ["DE"]);
      return step(inRegulation(["insured_pay_before_last"], year, year + 2), inRegulation(["insured_pay_third_last"], year - 1, year + 2));
    },
  };
}

/** How much each input explains, and what is left. All in the unit of the miss: pension value as a share of what came, covering rate as a share of pay. */
export type Parts = Readonly<Record<Input, number>>;
export type Explained = {
  readonly who: Who;
  readonly report: number;
  readonly ahead: number;
  readonly target: Target;
  /** Above 0 means too high. */
  readonly miss: number;
  /** One after the other, in the order of INPUTS. They and `rest` add up to the miss. */
  readonly inOrder: Parts;
  readonly rest: number;
  /** Each one alone, everything else as in the forecast. */
  readonly alone: Parts;
};

/** The forecast of the choice, or the one the report's own assumptions give in our loop. */
export const startOf = (start: Start, who: Who): Start =>
  (who === "ours" ? start : { ...start, own: { contributors: start.input.volumes.contributors, points: start.input.volumes.points } });

export function explain(start: Start, who: Who, known: Known, real: Real): Explained[] {
  const { report } = start, from = startOf(start, who), rows = (...inputs: Input[]) => withReal(from, real, known.law, new Set(inputs));
  const steps = [rows(), ...INPUTS.map((_, i) => rows(...INPUTS.slice(0, i + 1)))], alone = INPUTS.map((input) => rows(input));
  const said = who === "ours" ? steps[0]! : reportSays(known.sources.ledger, report);
  return (["value", "covering"] as const).flatMap((target) => range(1, start.input.to - report).flatMap((ahead): Explained[] => {
    const came = known.came[target].get(report + ahead)?.value;
    if (came === undefined) return [];
    const by = (a: readonly ForecastYear[], b: readonly ForecastYear[]) => (a[ahead]![target] - b[ahead]![target]) / (target === "value" ? came : 1);
    const of = (part: (i: number) => number) => Object.fromEntries(INPUTS.map((input, i) => [input, part(i)])) as Parts;
    const inOrder = of((i) => by(steps[i]!, steps[i + 1]!)), miss = target === "value" ? said[ahead]!.value / came - 1 : said[ahead]!.covering - came;
    return [{ who, report, ahead, target, miss, inOrder, rest: miss - sum(Object.values(inOrder)), alone: of((i) => by(steps[0]!, alone[i]!)) }];
  }));
}

/** By how much the contributors were missed, in logs, so that the parts add up. Below 0: the forecast had too few. */
export type Split = {
  readonly who: Who;
  readonly report: number;
  readonly ahead: number;
  readonly all: number;
  /** Moves in and out as registered against those assumed. */
  readonly migration: number;
  /** The rest of the people of working age: mostly what a later census corrected, and deaths. */
  readonly otherPeople: number;
  /** Which share of each age and sex is employed. The report prints no such shares: undefined there, and part of `perEmployee`. */
  readonly work: number | undefined;
  /** What one employee pays in against average pay: hours, pay structure, the income limit. Also those insured in other ways, such as the unemployed. */
  readonly perEmployee: number;
};

const SEXES = ["men", "women"] as const;
type Shares = (year: number, sex: (typeof SEXES)[number], group: number) => number;
const payByAge = payOf(2003);
const realShares: Shares = (year, sex, group) => workSeen.shares.get(year)![sex][group]!;

/** Contributors among these people if each group works like this, 1 in the first year. */
function contributorsAt(people: People, years: readonly number[], shares: Shares): number[] {
  const volume = (year: number) => sum(SEXES.flatMap((sex) => {
    const now = midYear(people[sex][year - people.from]!);
    return GROUPS.map((from, group) => shares(year, sex, group) * sum(now, from, GROUPS[group + 1] ?? NO_WORK_FROM) * payByAge[sex][from]!);
  }));
  return years.map((year) => volume(year) / volume(years[0]!));
}

export function splitContributors(start: Start, who: Who, { sources }: Known, real: Real): Split[] {
  const { report, tooFast } = start, { history } = sources.world, years = range(report, Math.min(LAST_CLOSED, start.input.to)), last = years.at(-1)!;
  const { middle } = learn(history, report), now = peopleIn(history, report);
  const moving = (moves: (year: number) => typeof middle.migration) => project(now, (year) => ({ ...middle, migration: moves(year) }), last);
  const assumed = assumedMoves(sources, report);
  const theirs = contributorsAt(who === "ours" ? projectWithRanges(history, report, last).middle : moving(() => assumed), years, realShares);
  const moved = contributorsAt(moving((year) => history.moves.get(year)!), years, realShares), counted = contributorsAt(peopleSeen, years, realShares);
  const forecast = startOf(start, who).own.contributors, over = (a: number, b: number) => Math.log(a / b);
  return years.slice(1).map((_, i): Split => {
    const ahead = i + 1, all = over(forecast[ahead]!, real.contributors[ahead]!);
    const migration = over(theirs[ahead]!, moved[ahead]!), otherPeople = over(moved[ahead]!, counted[ahead]!);
    // The index of our blocks before it was slowed down: that correction is about pay per employee.
    const work = who === "ours" ? over(forecast[ahead]! * (1 + tooFast) ** ahead, theirs[ahead]!) : undefined;
    return { who, report, ahead, all, migration, otherPeople, work, perEmployee: all - migration - otherPeople - (work ?? 0) };
  });
}

/** The yearly net migration a report names for the long run, as if it held from the first year, spread over the ages like all real moves since 1995. */
function assumedMoves({ ledger, world: { history } }: Sources, report: number) {
  const net = ledger.from(`rvb-${report}`).find(({ figure }) => figure === "net_migration_assumed")!.value, seen = [...history.moves.values()];
  const ages = bySex((sex) => seen[0]![sex].map((_, age) => sum(seen.map((row) => row[sex][age]!)))), all = sum(ages.men) + sum(ages.women);
  return bySex((sex) => ages[sex].map((n) => (n * net) / all));
}

/** How far a report's three inputs were off after so many years, as a share of what came. Pay: growth since the report, as an index. */
export function inputMisses(start: Start, real: Real, ahead: number): { readonly [input in Moved]: number } {
  const level = (growth: readonly number[]) => growth.slice(2, ahead + 2).reduce((index, g) => index * (1 + g), 1), { volumes, path } = start.input;
  return {
    pay: level(path.insuredPay) / level(real.path.insuredPay) - 1,
    contributors: volumes.contributors[ahead]! / real.contributors[ahead]! - 1,
    // As in the step "points": pensions of later laws are not held against the report.
    points: volumes.points[ahead]! / real.points[ahead]! - 1,
  };
}
type Moved = "pay" | "contributors" | "points";

/** The report of `LATEST` with one input `share` higher after `ahead` years, on an even path that goes on: how far value and covering rate move by then. */
export function ifMoved(latest: Start, input: Moved, share: number, ahead: number): Readonly<Record<Target, number>> {
  const start = startOf(latest, "report"), faster = (1 + share) ** (1 / ahead), { path } = start.input;
  const grown = (index: readonly number[]) => index.map((x, i) => x * faster ** i);
  /** Growth from the year after the report on. */
  const quicker = (growth: readonly number[]) => growth.map((g, i) => (i < 2 ? g : (1 + g) * faster - 1));
  const { contributors, points } = start.own;
  const paths = { pay: quicker(path.pay), insuredPay: quicker(path.insuredPay), valueAddedTax: quicker(path.valueAddedTax) };
  const moved: Start = input === "pay" ? { ...start, input: { ...start.input, path: { ...path, ...paths } } }
    : { ...start, own: { contributors: input === "contributors" ? grown(contributors) : contributors, points: input === "points" ? grown(points) : points } };
  const [now, then] = [start, moved].map((s) => forecast(s, CHOICE)[ahead]!) as [ForecastYear, ForecastYear];
  return { value: then.value / now.value - 1, covering: then.covering - now.covering };
}

/** What moved the number of employees weighted by pay between two years: people (at the shares of the first year) and shares at work. As factors - 1. */
export function whatMoved(from: number, to: number): { readonly people: number; readonly work: number } {
  const years = [from, to], frozen = contributorsAt(peopleSeen, years, (_, sex, group) => realShares(from, sex, group))[1]!;
  return { people: frozen - 1, work: paidEmployees(to) / paidEmployees(from) / frozen - 1 };
}

/** Share of an age group that is employed, by its first age. */
const workedAt = (year: number, sex: (typeof SEXES)[number], from: (typeof GROUPS)[number]): number => realShares(year, sex, GROUPS.indexOf(from));

/** Net migration a year, persons: what our people block expects from now on, and what was registered. */
const expectedIn = ({ sources: { world: { history } } }: Known): number => {
  const { migration } = learn(history, LATEST).middle;
  return sum(migration.men) + sum(migration.women);
};
const movedIn = ({ sources }: Known, from: number, to: number): number =>
  mean(range(from, to).map((year) => sum(SEXES.map((sex) => sum(sources.world.history.moves.get(year)![sex])))));

/**
 * Contributors from `LATEST` to a year if everybody works as today at each age: with the people of our block and with the migration of the report. Then how
 * many more there would be if women worked like men, and if those of 60 to 64 worked like those of 55 to 59. Their pay by age stays as it is.
 */
export function roomAhead({ sources }: Known, to: number) {
  const { history } = sources.world, ours = projectWithRanges(history, LATEST, to + 1).middle, { middle } = learn(history, LATEST);
  const theirs = project(peopleIn(history, LATEST), { ...middle, migration: assumedMoves(sources, LATEST) }, to + 1);
  const at = (people: People, shares: Shares) => contributorsAt(people, [LATEST, to], shares)[1]!;
  const today: Shares = (_, sex, group) => realShares(LAST_CLOSED, sex, group), old = GROUPS.indexOf(60);
  const then = (better: Shares) => at(ours, (year, sex, group) => (year === to ? better : today)(year, sex, group)) / at(ours, today) - 1;
  return {
    people: at(ours, today) - 1,
    peopleOfReport: at(theirs, today) - 1,
    womenLikeMen: then((year, sex, group) => Math.max(today(year, sex, group), today(year, "men", group))),
    sixtyLikeFiftyFive: then((year, sex, group) => today(year, sex, group === old ? old - 1 : group)),
  };
}

/** In percent, or in points for a rate. */
const show = (x: number, digits = 1): string => (100 * x).toFixed(digits).replace(/^-(0\.0+)$/, "$1");
const row = (...cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [row(...head), row(...head.map(() => "---")), ...rows].join("\n");
const NAMES = { value: "Pension value, %", covering: "Covering rate, points" } as const;
const TITLES = ["Pay", "Contributors", "Points", "Later laws", "Federal money"];

/** The tables of WHY.md in their order, and last one that stands only here: how far each report was off in its inputs. */
export function tables(known: Known): string[] {
  const starts = range(FIRST, LAST).map((report) => startAt(report, known.sources)).map((start) => ({ start, real: realFor(start, known) }));
  const all = starts.flatMap(({ start, real }) => WHO.flatMap((who) => explain(start, who, known, real)));
  const splits = starts.flatMap(({ start, real }) => WHO.flatMap((who) => splitContributors(start, who, known, real)));
  const lines = (["covering", "value"] as const).flatMap((target) => WHO.map((who) => ({ target, who, digits: target === "value" ? 1 : 2 })));
  const latest = startAt(LATEST, known.sources), kinds = ["contributors", "pay", "points"] as const;
  const missed = (ahead: number) => starts.filter(({ start }) => start.report + ahead <= LAST_CLOSED).map(({ start, real }) => inputMisses(start, real, ahead));

  /** One figure for each of AHEAD in one cell. */
  const cell = <T extends { readonly ahead: number }>(cases: readonly T[], of: (cases: readonly T[]) => string | number) =>
    AHEAD.map((ahead) => of(cases.filter((x) => x.ahead === ahead))).join(" / ");
  const average = <T extends { readonly ahead: number }>(cases: readonly T[], of: (x: T) => number, digits = 1) =>
    cell(cases, (some) => show(mean(some.map(of)), digits));
  const casesOf = (target: Target, who: Who) => all.filter((x) => x.target === target && x.who === who);
  const parts = lines.flatMap(({ target, who, digits }) => {
    const cases = casesOf(target, who), by = (of: (x: Explained) => number) => average(cases, of, digits);
    return [
      row(NAMES[target], who, cell(cases, (some) => some.length), by((x) => x.miss), "in order",
        ...INPUTS.map((i) => by((x) => x.inOrder[i])), by((x) => x.rest)),
      row("", "", "", "", "alone", ...INPUTS.map((i) => by((x) => x.alone[i])), ""),
    ];
  });
  const left = lines.map(({ target, who, digits }) => {
    const distance = (known: (x: Explained) => number) => average(casesOf(target, who), (x) => Math.abs(x.miss - known(x)), digits);
    return row(NAMES[target], who, distance(() => 0), ...INPUTS.map((input) => distance((x) => x.alone[input])));
  });
  const split = WHO.map((who) => {
    const cases = splits.filter((x) => x.who === who), tooFew = cell(cases, (some) => some.filter((x) => x.all < 0).length);
    return row(who, `${tooFew} of ${cell(cases, (some) => some.length)}`, average(cases, (x) => x.all), average(cases, (x) => x.migration),
      average(cases, (x) => x.otherPeople), who === "ours" ? average(cases, (x) => x.work!) : "not printed", average(cases, (x) => x.perEmployee));
  });
  const again = kinds.map((input) => row(input, ...[5, 10].flatMap((ahead) => {
    const typical = mean(missed(ahead).map((miss) => Math.abs(miss[input]))), { covering, value } = ifMoved(latest, input, typical, ahead);
    return [show(typical), show(covering, 2), show(value)];
  })));
  const byReport = starts.map(({ start, real }) => row(start.report, ...kinds.flatMap((input) =>
    [1, 2, 5, 10].map((ahead) => (start.report + ahead <= LAST_CLOSED ? show(inputMisses(start, real, ahead)[input]) : "")))));
  return [
    table(["Forecast", "Whose", "Reports", "Miss", "Replaced", ...TITLES, "Rest"], parts),
    table(["Average distance", "Whose", "As it was", ...TITLES.map((title) => `${title} known`)], left),
    table(["Whose", "Too few in", "Contributors, %", "Migration", "Other people", "Share at work", "Per employee"], split),
    table(["Input", "Usual miss after 5 years, %", "Rate 2031", "Value 2031, %", "Usual miss after 10 years, %", "Rate 2036", "Value 2036, %"], again),
    table(["Report", ...kinds.flatMap((input) => [1, 2, 5, 10].map((ahead) => `${input} ${ahead}`))], byReport),
  ];
}

/** Single numbers that the text of WHY.md names. */
export function numbers(known: Known): string {
  const change = (from: number, to: number) => {
    const { people, work } = whatMoved(from, to);
    return `${from} to ${to}: people ${show(people)}, share at work ${show(work)}`;
  };
  const persons = (x: number) => Math.round(x).toString();
  const latest = startAt(LATEST, known.sources), after = (index: readonly number[]) => [5, 10, 14].map((ahead) => show(index[ahead]! - 1)).join(" / ");
  const tenYears = range(FIRST, LAST_CLOSED - 10).map((report) => startAt(report, known.sources))
    .map((start) => [start.input.volumes.contributors[10]! - 1, realFor(start, known).contributors[10]! - 1]);
  const between = (which: number) => [Math.min, Math.max].map((end) => show(end(...tenYears.map((pair) => pair[which]!)))).join(" to ");
  return [
    `growth of contributors in ten years, all reports: said ${between(0)}, came ${between(1)}`,
    change(2005, 2015), change(2015, 2025),
    `net migration a year: 2005 to 2014 ${persons(movedIn(known, 2005, 2014))}, 2015 to 2024 ${persons(movedIn(known, 2015, 2024))}`,
    `net migration a year that our people block expects from ${LATEST} on: ${persons(expectedIn(known))}`,
    ...([25, 40, 55, 60] as const).map((from) => `share at work, group from ${from}: ${SEXES.map((sex) =>
      `${sex} ${[2005, 2015, 2025].map((year) => show(workedAt(year, sex, from), 0)).join(" / ")}`).join(", ")}`),
    ...[2031, 2036, 2040].map((to) => `${LATEST} to ${to}: ${Object.entries(roomAhead(known, to)).map(([name, x]) => `${name} ${show(x)}`).join(", ")}`),
    `contributors after 5 / 10 / 14 years: ours ${after(latest.own.contributors)}, report ${after(latest.input.volumes.contributors)}`,
  ].join("\n");
}

if (import.meta.main) {
  const known = openKnown();
  console.log([...tables(known), numbers(known)].join("\n\n"));
}
