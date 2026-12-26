// What happens to Germany if the US economy falls, a war starts or a trade route closes? Every calculated number of germany-us-slump-war-trade-route.md.
// Estimates and past cases: paths/shocks/scenarios.json. Where a study gives output alone, the Bundesbank's own published tables turn it into pay, jobs and
// prices. The German pension calculator then runs twice, with and without the shock. Prints the tables: node views/answers/germany-us-slump-war-trade-route.ts
import type { Sources } from "../../cases/de/forecast.ts";
import { openSources } from "../../cases/de/forecast.ts";
import { MIDDLE } from "../../cases/de/middle.ts";
import { outlook, START, TODAY, type Chances, type Outlook } from "../../cases/de/outlook.ts";
import { readPast, timesOf, today, type Times } from "../../cases/de/typical-lives.ts";
import { chancesOf } from "../../cases/de/uncertain.ts";
import { inputsFor, settingOn } from "../../cases/de/what-if.ts";
import { draws, rangeOf, type Range } from "../../packages/runner/index.ts";
import data from "../../paths/shocks/scenarios.json" with { type: "json" };
import { against, drivers, expected, openAll, saidBy, type Inputs } from "../../replays/downturn-2009/replay.ts";
import { payFigures } from "../../rules/de/pension/points.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { pensionTaxableShare, taxLaw } from "../../rules/de/tax/law.ts";
import { middleOf } from "../what-if/compare.ts";

export const SIZES = ["low", "middle", "high"] as const;
export type Size = (typeof SIZES)[number];
/** What a path may say. Levels against the path without the shock, as shares, one for each year; the last one stays. */
export type Given = {
  readonly who: string;
  readonly output?: readonly number[];
  readonly foreignDemand?: readonly number[];
  readonly prices?: readonly number[];
  readonly pricesUnknown?: boolean;
  readonly payAndJobs?: string;
};
export type Switch = { readonly id: string; readonly name: string; readonly paths: Readonly<Record<Size, Given>> };
export const SWITCHES: readonly Switch[] = data.switches;

/** Year 1 is the first year of the shock. The rate of that year is already set. */
export const FIRST = START + 1;
export const YEARS_LATER = [1, 2, 5, 10] as const;
/** So many years the Bundesbank's tables cover. After them every gap stays as it is: nothing is made up, nothing more is lost. */
const TABLE_YEARS = 4;
const DAY_2009 = "2009-04-30", INSTITUTES = "institutes-2009-04";

export type Path = {
  readonly output: readonly number[];
  readonly prices?: readonly number[];
  readonly pay: readonly number[];
  readonly jobs: readonly number[];
  /** Contributions of all who pay, those paid for the unemployed included. */
  readonly contributors: readonly number[];
};

// --- From output to pay and jobs ---

type Table = { readonly [what in "output" | "prices" | "jobs" | "pay" | "unemploymentRate"]: readonly number[] };
const { foreignDemand: DEMAND, oilPrice: OIL } = data.tools;
const years = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const held = (row: readonly number[], n: number): number[] => years(n).map((i) => row[Math.min(i, row.length - 1)]!);

/** What a series of shocks does: each works on from its own year as the table says. A shock of 1 is one step of the table; its numbers are percent. */
const follows = (shocks: readonly number[], row: readonly number[]): number[] =>
  shocks.map((_, year) => shocks.slice(0, year + 1).reduce((all, shock, i) => all + (shock * row[year - i]!) / 100, 0));

/** The shocks to demand that give this path of output. */
function demandFor(output: readonly number[]): number[] {
  const shocks: number[] = [];
  for (const [year, level] of output.entries()) shocks.push((level - follows([...shocks, 0], DEMAND.output)[year]!) / (DEMAND.output[0]! / 100));
  return shocks;
}

/** The one lasting rise of the oil price that comes closest to a path of prices. */
function oilFor(prices: readonly number[]): number {
  const shares = OIL.prices.map((x) => x / 100), product = (a: readonly number[], b: readonly number[]) => a.reduce((sum, x, i) => sum + x * b[i]!, 0);
  return product(prices, shares.slice(0, prices.length)) / product(shares.slice(0, prices.length), shares.slice(0, prices.length));
}

/** Pay, jobs and prices for a path of output or foreign demand. Official prices above the usual ones count as dearer energy. */
export function byTables({ output, foreignDemand, prices }: Given): Required<Omit<Path, "contributors">> & { readonly unemploymentRate: readonly number[] } {
  const oil = prices && output ? [oilFor(prices), 0, 0, 0] : [0, 0, 0, 0], ofOil = (what: keyof Table) => follows(oil, OIL[what]);
  const steps = foreignDemand && held(foreignDemand, TABLE_YEARS).map((x, i, all) => -100 * (x - (all[i - 1] ?? 0)));
  const demand = steps ?? demandFor(held(output!, TABLE_YEARS).map((x, i) => x - ofOil("output")[i]!));
  const both = (what: keyof Table) => follows(demand, DEMAND[what]).map((x, i) => x + ofOil(what)[i]!);
  return { output: output ? held(output, TABLE_YEARS) : both("output"), prices: prices ? held(prices, TABLE_YEARS) : both("prices"),
    pay: both("pay"), jobs: both("jobs"), unemploymentRate: both("unemploymentRate") };
}

/** Pay and contributors of the downturn of 2009 against the pension report of 2008, as replays/downturn-2009 worked them out. */
function by2009(kind: string): Pick<Path, "pay" | "jobs" | "contributors"> {
  const all = openAll();
  if (kind === "came") {
    const nobody = years(TABLE_YEARS).map(() => 0);
    return { pay: drivers(DAY_2009, all).map(({ pay: [report, , came] }) => came! / report! - 1), jobs: nobody, contributors: nobody };
  }
  // Newest of each author: the government's forecast of January 2009 expected far less harm (output -2.25%) and does not belong to the output of April.
  const say = (year: number) => (kind === "institutes" ? (saidBy(all.downturn, INSTITUTES, year) as Inputs) : expected(all.downturn, DAY_2009, year, true));
  const found = against(DAY_2009, all, 2012, { say });
  const levels = (factors: ReadonlyMap<number, number>) => {
    let level = 1;
    return years(TABLE_YEARS).map((i) => (level *= factors.get(2009 + i) ?? 1) - 1);
  };
  return { pay: levels(found.pay), jobs: found.workers.slice(1).map((x) => x - 1), contributors: levels(found.contributors) };
}

/** What stands for every unemployed person: contributions for them against those from pay, and how many there are for each point of the rate. */
type Unemployed = { readonly share: number; readonly rate: number };

export function pathOf(given: Given, { share, rate }: Unemployed): Path {
  const known = given.prices && { prices: held(given.prices, TABLE_YEARS) };
  if (given.payAndJobs) return { output: held(given.output!, TABLE_YEARS), ...known, ...by2009(given.payAndJobs) };
  const { output, prices, pay, jobs, unemploymentRate } = byTables(given), contributors = jobs.map((x, i) => x + (share * unemploymentRate[i]!) / rate);
  // Missing goods are no missing demand, for which the tables say falling prices and pay. Here all pay together falls like output: our assumption.
  if (given.pricesUnknown) return { output, jobs, contributors, pay: output.map((x, i) => (1 + x) / (1 + jobs[i]!) - 1) };
  return { output, prices, pay, jobs, contributors };
}

/** The tables tried on 2009: they get the fall of output that came, and say pay and jobs. */
export function tablesOn2009() {
  const [first] = drivers(DAY_2009, openAll()), said = byTables({ who: "2009", output: SWITCHES[0]!.paths.low.output!.slice(0, 1) });
  const came = ([report, , real]: readonly number[]) => real! / report! - 1;
  return { said: { pay: said.pay[0]!, jobs: said.jobs[0]! }, came: { pay: came(first!.pay), contributors: came(first!.contributors) } };
}

// --- Through the pension calculator ---

/** Ages whose number at work moves. Older people stay out, so that nobody's pension starts earlier. */
const WORKING = { fromAge: 25, toAge: 59 }, PROBE = 0.01;

export type Runs = {
  readonly base: Outlook;
  readonly times: Times;
  readonly run: (path: Path) => Outlook;
  readonly unemployed: Unemployed;
  /** Thousand people who work for an employer. */
  readonly employees: number;
};

export function runsFor(sources: Sources, chances: Chances = chancesOf(middleOf(sources, []))): Runs {
  const { law, ...rest } = settingOn(TODAY).pensions;
  const go = (pay: (year: number) => number, points: (year: number) => number, rateFixed: (year: number) => number | undefined = law.rateFixed) =>
    outlook(sources, MIDDLE, { setting: { ...rest, law: { ...law, rateFixed }, moreWork: [{ ...WORKING, points }] }, chances: { ...chances,
      pay: (year) => (1 + chances.pay(year)) * (1 + pay(year)) - 1 } });
  const none = () => 0, base = go(none, none), probe = go(none, (year) => (year < FIRST ? 0 : PROBE));
  /** The rate of the first year was set in the autumn before, when nobody knew of the shock. */
  const alreadySet = (year: number) => (year === FIRST ? base.rows[FIRST - START]!.accounts.rate : law.rateFixed(year));
  const at = (row: readonly number[], year: number) => (year < FIRST ? 0 : row[Math.min(year - FIRST, row.length - 1)]!);
  const run = ({ pay, contributors }: Path) => go(
    (year) => (1 + at(pay, year)) / (1 + at(pay, year - 1)) - 1,
    (year) => (year < FIRST ? 0 : (PROBE * at(contributors, year)) / (probe.contributors[year - START]! / base.contributors[year - START]! - 1)), alreadySet);
  const { income } = base.rows[0]!.accounts, of = { place: "DE", world: TODAY, variant: "pay-middle/work-middle" };
  const number = (figure: string) => sources.ledger.known(figure, START, of)!.value;
  const employees = number("employees_level"), jobless = number("unemployed");
  const unemployed = { share: income.unemployed / income.compulsory, rate: (100 * jobless) / (jobless + employees) };
  return { base, run, unemployed, employees, times: timesOf(base, chances.prices, readPast(sources)) };
}

export type Change = {
  readonly later: number;
  readonly year: number;
  /** Points of pay. */
  readonly rate: number;
  /** The pension value: share, and euros a month for 45 points in prices of 2026. */
  readonly value: number;
  readonly standard: number;
  /** All payments of the federal budget to the pension insurance, billion euros a year in prices of 2026. */
  readonly federal: number;
  readonly rule: string;
};
const BILLIONS = { currency: "billion EUR", prices: "current", kind: "per year", scope: "total", place: "DE" } as const;
const STANDARD_POINTS = 45;

const federalOf = ({ accounts: { income: i } }: Outlook["rows"][number]): number =>
  (i.federalGeneral + i.federalAdditional + i.federalRaised + i.floorRefund + i.mothersRefund + i.children) / 10 ** 3;

export function changesOf({ base, times }: Runs, shocked: Outlook, later: readonly number[] = YEARS_LATER): Change[] {
  return later.map((n) => {
    const year = FIRST + n, before = base.rows[year - START]!, after = shocked.rows[year - START]!;
    return {
      later: n, year, rate: after.accounts.rate - before.accounts.rate, value: after.value / before.value - 1, rule: after.rule,
      standard: today(STANDARD_POINTS * (after.value - before.value), year, times), federal: today(federalOf(after) - federalOf(before), year, times, BILLIONS),
    };
  });
}

/** The rate moves in steps, so a single year says little: its change on average over the ten years after the first. */
export const averageRate = (runs: Runs, shocked: Outlook): number =>
  changesOf(runs, shocked, years(10).map((i) => i + 1)).reduce((sum, { rate }) => sum + rate, 0) / 10;

// --- In euros a month ---

/** Euros a month today: take-home pay of a single person without children on average pay, and a pension of 45 points after contributions and tax. */
export function households(runs: Runs) {
  const law = taxLaw(START), pension = 12 * STANDARD_POINTS * runs.base.rows[0]!.value;
  const left = (paid: Pick<Person, "salary" | "pension">, age: number, rate = 0) => {
    const person = { ...paid, pensionTaxableShare: pensionTaxableShare(START), childless: age < 60, age };
    return householdTaxes({ ...law, pensionRate: law.pensionRate + rate }, [person]).takeHome / 12;
  };
  return { employee: (factor = 1, rate = 0) => left({ salary: factor * payFigures(START).averagePay, pension: 0 }, 40, rate),
    pensioner: (factor = 1) => left({ salary: 0, pension: factor * pension }, 67) };
}
export type Loss = { readonly prices: number; readonly all: number };

/** What is lost in buying power: by other prices alone, and with pay, contribution rate or pension of that year as well. `year` 1 is the first. */
export function lossesOf(runs: Runs, path: Path, shocked: Outlook, year: number): { readonly employee: Loss; readonly pensioner: Loss } {
  const home = households(runs), prices = path.prices?.[year - 1] ?? 0, i = FIRST - START + year - 1;
  const [now, before] = [shocked.rows[i]!, runs.base.rows[i]!], rate = now.accounts.rate - before.accounts.rate;
  const loss = (usual: number, left: number): Loss => ({ prices: usual / (1 + prices) - usual, all: left / (1 + prices) - usual });
  return { employee: loss(home.employee(), home.employee(1 + path.pay[year - 1]!, rate)),
    pensioner: loss(home.pensioner(), home.pensioner(now.value / before.value)) };
}

/** Growth of prices in 2026 to 2028: the Bundesbank before the war in Iran and in December 2026. The difference holds more than the war. */
export function dearerAlready(runs: Runs): { readonly prices: number; readonly employee: number; readonly pensioner: number } {
  const [before, now] = [data.dearerAlready.before, data.dearerAlready.now].map((growth) => growth.reduce((level, x) => level * (1 + x / 100), 1));
  const prices = now! / before! - 1, home = households(runs), lost = (euros: number) => euros / (1 + prices) - euros;
  return { prices, employee: lost(home.employee()), pensioner: lost(home.pensioner()) };
}

// --- Is the difference sure, whatever else happens? ---

/** 80% ranges of the changes if births, migration, work, pay and so on are drawn, the shock staying the same. */
export function whateverElse(sources: Sources, path: Path, n: number): { readonly value: Range; readonly rate: Range } {
  const inputs = Object.fromEntries(Object.entries(inputsFor(sources, [])).map(([name, { input }]) => [name, input]));
  const columns = draws(inputs, { seed: 1, n, together: false, themes: {} });
  const all = years(n).map((i) => {
    const runs = runsFor(sources, chancesOf((name, year) => columns[year === undefined ? name : `${name} ${year}`]![i]!)), shocked = runs.run(path);
    return { value: changesOf(runs, shocked, [5])[0]!.value, rate: averageRate(runs, shocked) };
  });
  return { value: rangeOf(all.map(({ value }) => value)), rate: rangeOf(all.map(({ rate }) => rate)) };
}

// --- Tables ---

const signed = (x: number, digits: number): string => {
  const text = Math.abs(x).toFixed(digits);
  return Number(text) === 0 ? text : `${x > 0 ? "+" : "-"}${text}`;
};
const percent = (x: number, digits = 1): string => signed(100 * x, digits);
const line = (...cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [line(...head), line(...head.map(() => "---")), ...rows].join("\n");

export type Case = { readonly name: string; readonly size: Size; readonly given: Given; readonly path: Path; readonly shocked: Outlook };
export const casesOf = (runs: Runs): Case[] => SWITCHES.flatMap(({ name, paths }) => SIZES.map((size) => {
  const path = pathOf(paths[size], runs.unemployed);
  return { name, size, given: paths[size], path, shocked: runs.run(path) };
}));

/** The year of the euros: the third, when dearer goods have arrived; the first where a study speaks of a loss that fades. */
const yearOfEuros = ({ given }: Case): number => (given.pricesUnknown ? 1 : 3);

const UNKNOWN = "not known";
/** The table of the page: low, middle and high of each switch in one cell. */
function short(runs: Runs, cases: readonly Case[]): string {
  const ten = (x: number) => signed(Math.round(x / 10) * 10, 0);
  const worst = (row: readonly number[]) => row.reduce((far, x) => (Math.abs(x) > Math.abs(far) ? x : far), 0);
  const lost = (one: Case, who: "employee" | "pensioner") => (one.given.pricesUnknown
    ? one.path.output[0]! * households(runs)[who]() : lossesOf(runs, one.path, one.shocked, yearOfEuros(one))[who].all);
  const change = ({ shocked }: Case) => changesOf(runs, shocked, [2])[0]!;
  const columns: Readonly<Record<string, (one: Case) => string>> = {
    "Output in the worst year, %": ({ path }) => percent(worst(path.output)),
    "Prices after three years, %": ({ path }) => (path.prices ? percent(path.prices[2]!) : UNKNOWN),
    "Jobs in the worst year, thousand": ({ path }) => ten(worst(path.jobs) * runs.employees),
    "Contribution rate after two years, points": (one) => percent(change(one).rate),
    "Pension after two years, %": (one) => percent(change(one).value),
    "Buying power of an employee, euros a month": (one) => ten(lost(one, "employee")),
    "Buying power of a pensioner, euros a month": (one) => ten(lost(one, "pensioner")),
  };
  const cell = (texts: readonly string[]) => (texts.every((text) => text === UNKNOWN) ? UNKNOWN : texts.join(" / "));
  return table(["Switch", ...Object.keys(columns)], SWITCHES.map(({ name }) =>
    line(name, ...Object.values(columns).map((show) => cell(cases.filter((one) => one.name === name).map(show))))));
}

export function tables(runs: Runs): Readonly<Record<"short" | "inputs" | "pensions" | "euros", string>> {
  const cases = casesOf(runs), over = (row: readonly number[]) => row.map((x) => percent(x)).join(" / ");
  const home = households(runs), euros = (x: number) => signed(x, 0);
  return {
    short: short(runs, cases),
    inputs: table(["Switch", "Size", "Output, %", "Prices, %", "Pay per head, %", "Jobs, %"], cases.map(({ name, size, path }) =>
      line(name, size, over(path.output), path.prices ? over(path.prices) : UNKNOWN, over(path.pay), over(path.jobs)))),
    pensions: table(["Switch", "Size", "Contribution rate, points", "on average over ten years", "Pension value, %", "Pension of 45 points, euros a month",
      "Federal money, billion euros a year", "Reserve after the first year, months"], cases.map(({ name, size, shocked }) => {
      const changes = changesOf(runs, shocked), all = (show: (change: Change) => string) => changes.map(show).join(" / ");
      return line(name, size, all(({ rate }) => percent(rate)), percent(averageRate(runs, shocked), 2), all(({ value }) => percent(value)),
        all(({ standard }) => euros(standard)), all(({ federal }) => signed(federal, 1)),
        shocked.rows[FIRST - START]!.reserveMonths.toFixed(1).replace(/^-0\.0$/, "0.0"));
    })),
    euros: table(["Switch", "Size", "Employee: prices alone", "with pay and contribution rate", "Pensioner: prices alone",
      "with the pension value"], cases.map((one) => {
      const { name, size, path, shocked, given } = one;
      if (given.pricesUnknown) {
        const share = path.output[0]!;
        return line(name, size, UNKNOWN, euros(share * home.employee()), UNKNOWN, euros(share * home.pensioner()));
      }
      const { employee, pensioner } = lossesOf(runs, path, shocked, yearOfEuros(one));
      return line(name, size, euros(employee.prices), euros(employee.all), euros(pensioner.prices), euros(pensioner.all));
    })),
  };
}

if (import.meta.main) {
  const sources = openSources(), runs = runsFor(sources), { short, inputs, pensions, euros } = tables(runs), home = households(runs);
  console.log([short, inputs, pensions, euros].join("\n\n"));
  const reserve = ({ rows }: Outlook) => `${(rows[1]!.accounts.reserve / 10 ** 3).toFixed(0)} billion euros, ${rows[1]!.reserveMonths.toFixed(1)} months`;
  console.log(`\nReserve at the end of ${FIRST} without a shock: ${reserve(runs.base)}`);
  for (const { name, size, shocked } of casesOf(runs)) console.log(`${name}, ${size}: ${reserve(shocked)}`);
  console.log("\nTake-home a month today:", home.employee().toFixed(0), home.pensioner().toFixed(0), "unemployed", runs.unemployed);
  console.log("Dearer already:", dearerAlready(runs));
  console.log("Tables tried on 2009:", tablesOn2009());
  for (const { name, size, shocked } of casesOf(runs)) {
    const rows = shocked.rows.slice(1, 7);
    console.log(`${name}, ${size}: ${rows.map(({ rule }) => rule).join(", ")}; reserve in months ${rows.map((row) => row.reserveMonths.toFixed(1)).join(" ")}`);
  }
  const { given } = casesOf(runs)[2]!;
  console.log("Whatever else happens (deep slump, high):", whateverElse(sources, pathOf(given, runs.unemployed), 40));
}
