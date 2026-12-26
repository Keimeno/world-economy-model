// Where today's pension law leads until 2070 if people, work and pay go on in a stated way: scenarios, not forecasts. Prints the first table of LONG-RUN.md:
// node views/long-run.ts. The loop starts from the report of 2026 and leaves its volumes for those of our blocks people, work and pensioners.
import { bySex, OLDEST, peopleIn, sum, type Ages, type BySex } from "../blocks/people/history.ts";
import { learn } from "../blocks/people/learn.ts";
import { lifeExpectancy, project, type Path } from "../blocks/people/project.ts";
import type { People } from "../blocks/people/types.ts";
import type { LoopPath } from "../blocks/pension-money/index.ts";
import { points, type Profile } from "../blocks/pensioners/points.ts";
import { contributors } from "../blocks/work/contributors.ts";
import { rates, SETTINGS, type Shares } from "../blocks/work/rates.ts";
import { forecast, openSources, startAt, type Sources, type Start } from "../cases/de/forecast.ts";
import { officePath, type Variant } from "../cases/de/people.ts";
import { profileAt } from "../cases/de/pensioners.ts";
import { history as workSeen, payOf } from "../cases/de/work.ts";

export const START = 2026, END = 2070, YEARS_SHOWN = [2030, 2040, 2050, 2060, 2070] as const;
/** The last year of the report. */
const PRINTED = 2040;
/** Known on this day. */
const TODAY = "2026-12-25";

export type Scenario = {
  /** Net migration: 1, 2 and 3 are the low, middle and high assumption of the statistics office, "ours" is what our block people learned from the past. */
  readonly migration: Variant | "ours";
  readonly lives: keyof typeof LIVES;
  /** The trend in the share at work, above all of people from 55 on: each year it is this much of the year before. 0: the shares of 2025 stay. */
  readonly workTrendKept: number;
  /** Growth of pay a year from 2031 on. Until 2030 it is that of the report. */
  readonly payGrowth: number;
  /** Do those born after 1957 earn more pension from one birth year to the next, as the block pensioners learned it? */
  readonly pointsGrow: boolean;
};

export type Row = {
  readonly year: number;
  readonly rate: number;
  readonly level: number;
  /** Euros a month for one point on 1 July, in money of that year. */
  readonly value: number;
  /** Subsidies and refunds of the federal budget without its contributions for children, as a share of all gross wages and salaries. */
  readonly federal: number;
  /** All spending of the pension insurance as a share of all gross wages and salaries. */
  readonly spending: number;
  /** People aged 20 to 66 per person aged 67 and older on 1 January. */
  readonly perOlder: number;
};

/** Life expectancy in 2070 at birth and at 65: assumptions L1, L2 and L3 of the Federal Statistical Office, statement of 11 December 2025, page 16. */
const LIVES = {
  low: { men: { atBirth: 82.6, at65: 20.2 }, women: { atBirth: 85.9, at65: 22.8 } },
  middle: { men: { atBirth: 84.5, at65: 21.7 }, women: { atBirth: 87.7, at65: 24.4 } },
  high: { men: { atBirth: 86.4, at65: 23.2 }, women: { atBirth: 89.3, at65: 25.5 } },
};

export const MIDDLE: Scenario = { migration: 2, lives: "middle", workTrendKept: SETTINGS.trendKept, payGrowth: 0.03, pointsGrow: true };
/** Fades more slowly than the block has it. Without any fading nine in ten would work at 66 in 2070, which nobody has seen anywhere. */
const LONGER = 0.98;
const GOOD: Partial<Scenario> = { migration: 3, lives: "low", workTrendKept: LONGER };
const BAD: Partial<Scenario> = { migration: 1, lives: "high", workTrendKept: 0 };

export const SCENARIOS: Readonly<Record<string, Partial<Scenario>>> = {
  "Middle": {},
  "Migration 150,000 a year": { migration: 1 },
  "Migration 350,000 a year": { migration: 3 },
  "Migration 497,000 a year (our own path)": { migration: "ours" },
  "Shares at work stay as in 2025": { workTrendKept: 0 },
  "Older people work more for longer": { workTrendKept: LONGER },
  "People live shorter (office, low)": { lives: "low" },
  "People live longer (office, high)": { lives: "high" },
  "Pay grows 2% from 2031 on": { payGrowth: 0.02 },
  "Pay grows 4% from 2031 on": { payGrowth: 0.04 },
  "No more points per person after birth year 1957": { pointsGrow: false },
  "All three good for the pension system": GOOD,
  "All three bad for it": BAD,
};

/** The yearly rows from 2026 to 2070. `changes` says what is different from the middle. */
export function longRun(sources: Sources, changes: Partial<Scenario> = {}): Row[] {
  const scenario = { ...MIDDLE, ...changes };
  const start = startAt(START, sources), people = peopleOf(sources, scenario), work = workOf(start, scenario);
  const own = {
    contributors: contributors(people, work, PAY_BY_AGE).slice(0, END - START + 1),
    points: points(people, profileOf(sources, start, scenario, work), start.input.law, START),
  };
  const rows = forecast({ ...start, input: extended(start, people, scenario), own }, { pay: "report", contributors: "ours", points: "ours" });
  let allPay = payOf2026(sources);
  return rows.map(({ year, accounts, level, value }, i) => {
    if (i > 0) allPay *= (1 + growthOfPay(start, scenario, year)) * (own.contributors[i]! / own.contributors[i - 1]!);
    const { federalGeneral, federalAdditional, federalRaised, floorRefund, mothersRefund } = accounts.income;
    return {
      year,
      rate: accounts.rate,
      level,
      value,
      federal: (federalGeneral + federalAdditional + federalRaised + floorRefund + mothersRefund) / allPay,
      spending: Object.values(accounts.spending).reduce((all, item) => all + item, 0) / allPay,
      perOlder: aged(people, i, 20, 67) / aged(people, i, 67),
    };
  });
}

/** Pay levels by age move little from survey to survey; these are the ones that the tested forecast uses. */
const PAY_BY_AGE = payOf(2003);

const workOf = (start: Start, { workTrendKept }: Scenario) =>
  rates(workSeen, START - 1, start.input.law.retirementAge, { ...SETTINGS, trendKept: workTrendKept }).middle;

const aged = (people: People, i: number, from: number, to?: number): number => sum(people.men[i]!, from, to) + sum(people.women[i]!, from, to);

/** The newest count, moved on with the office's births and the migration and life expectancy of the scenario. The last row is 1 January 2071. */
export function peopleOf({ world: { history } }: Sources, { migration, lives }: Scenario): People {
  const office = officePath(history, migration === "ours" ? 2 : migration), longevity = longevityOf(office(START), LIVES[lives]);
  const ours = migration === "ours" ? { migration: learn(history, START).middle.migration } : {};
  return project(peopleIn(history, START), (year) => ({ ...office(year), longevity, ...ours }), END + 1);
}

/** Death rates fall by one share a year below 65 and another from 65 on, as in cases/de/people.ts, so that they reach the life expectancy of 2070. */
function longevityOf({ longevity }: Path, goal: (typeof LIVES)["middle"]): Path["longevity"] {
  const fall = bySex((sex) => {
    const in2070 = (young: number, old: number) =>
      longevity.rates[sex].map((rate, age) => rate * Math.exp(-(age < 65 ? young : old) * (END - longevity.year)));
    const old = solve((share) => lifeExpectancy(in2070(0, share), 65) - goal[sex].at65);
    const young = solve((share) => lifeExpectancy(in2070(share, old)) - goal[sex].atBirth);
    return Float64Array.from({ length: OLDEST + 1 }, (_, age) => (age < 65 ? young : old));
  });
  return { ...longevity, fall };
}

/** Where a rising function of a yearly share between 0 and 10% crosses zero. */
function solve(rising: (share: number) => number): number {
  let [low, high] = [0, 0.1];
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (rising(middle) < 0) low = middle;
    else high = middle;
  }
  return low;
}

/**
 * Points per person by birth year. Whoever works more or less than in the middle also earns more or less pension: the difference is added to the birth years
 * that have not retired. When pensions start does not change.
 */
function profileOf(sources: Sources, start: Start, { pointsGrow }: Scenario, work: (year: number) => Shares): Profile {
  const profile = profileAt(sources.world, START - 1), usual = workOf(start, MIDDLE);
  const earnedMore = lifetimeDifference(work, usual);
  const old = bySex((sex) => {
    const { from, byBirthYear, growth, starts } = profile.old[sex], last = from + byBirthYear.length - 1;
    const later = Array.from({ length: YOUNGEST - last }, (_, i) =>
      byBirthYear.at(-1)! * (1 + (pointsGrow ? growth : 0)) ** (i + 1) + earnedMore[sex](last + 1 + i));
    return { from, byBirthYear: [...byBirthYear, ...later], growth: 0, starts };
  });
  return { ...profile, old };
}

/** Nobody born later has an old-age pension by 2070. */
const YOUNGEST = END - 60;

/** Points that one person earns more from 2026 on than in the usual case, by birth year. A year at average pay earns one point. */
function lifetimeDifference(work: (year: number) => Shares, usual: (year: number) => Shares): BySex<(born: number) => number> {
  const years = Array.from({ length: END - START + 1 }, (_, i) => START + i).map((year) => ({ year, now: work(year), then: usual(year) }));
  return bySex((sex) => (born) => years.reduce((all, { year, now, then }) => {
    const age = year - born;
    return age < 15 || age > OLDEST ? all : all + (now[sex][age]! - then[sex][age]!) * PAY_BY_AGE[sex][age]!;
  }, 0));
}

/** The report's input beyond its last year. Everything stays as in 2040, apart from pay, tax revenue and the number of children under three. */
function extended(start: Start, people: People, scenario: Scenario): Start["input"] {
  const { path, volumes } = start.input, more = END - PRINTED, longPath = longer(path, more), long = longer(volumes, more);
  const pay = longPath.pay.map((_, i) => (path.from + i <= START ? path.pay[i]! : growthOfPay(start, scenario, path.from + i)));
  /** What was assumed in the report moves with pay. After it the number of contributors stands still here; forecast() puts in ours. */
  const withPay = (row: readonly number[]) => row.map((x, i) => (path.from + i > PRINTED ? pay[i]! : ((1 + x) * (1 + pay[i]!)) / (1 + path.pay[i]!) - 1));
  const children = (year: number) => aged(people, year - START, 0, 3);
  const newPath: LoopPath = { ...longPath, pay, insuredPay: withPay(longPath.insuredPay), valueAddedTax: withPay(longPath.valueAddedTax) };
  const childrenUnder3 = long.childrenUnder3.map((x, i) => (START + i <= PRINTED ? x : (x * children(START + i)) / children(PRINTED)));
  return { ...start.input, path: newPath, volumes: { ...long, childrenUnder3 }, to: END };
}

const growthOfPay = ({ input: { path } }: Start, { payGrowth }: Scenario, year: number): number => (year > 2030 ? payGrowth : path.pay[year - path.from]!);

/** Every series of a group, with its last value repeated. */
function longer<T extends object>(group: T, years: number): T {
  const more = (x: unknown): unknown => {
    if (Array.isArray(x)) return [...x, ...Array(years).fill(x.at(-1))];
    return typeof x === "object" && x !== null ? longer(x, years) : x;
  };
  return Object.fromEntries(Object.entries(group).map(([name, x]) => [name, more(x)])) as T;
}

/** All gross wages and salaries of 2026, million euros: last year's from the national accounts, and the growth the government expects. */
function payOf2026({ ledger }: Sources): number {
  const level = ledger.known("gross_pay", START - 1, { place: "DE", world: TODAY });
  const growth = ledger.known("gross_pay_growth", START, { place: "DE", world: TODAY, variant: "government" });
  if (!level || !growth) throw new Error("the sum of all pay is missing");
  return level.value * (1 + growth.value);
}

/** The first table of LONG-RUN.md. */
export function table(sources: Sources): string {
  const shown = Object.entries(SCENARIOS).map(([name, changes]) => {
    const rows = longRun(sources, changes).filter(({ year }) => YEARS_SHOWN.some((y) => y === year));
    const cells = (of: (row: Row) => string) => rows.map(of).join(" / ");
    const percent = (item: "rate" | "level" | "federal") => cells((row) => (100 * row[item]).toFixed(1));
    return `| ${[name, percent("rate"), percent("level"), percent("federal"), cells((row) => row.perOlder.toFixed(1))].join(" | ")} |`;
  });
  return ["| Scenario | Contribution rate, % | Pension level, % | Federal money, % of all pay | People aged 20 to 66 per person aged 67+ |",
    "| --- | --- | --- | --- | --- |", ...shown].join("\n");
}

if (import.meta.main) console.log(table(openSources()));
