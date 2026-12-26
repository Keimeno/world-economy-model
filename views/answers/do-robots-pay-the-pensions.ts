// Do robots pay the pensions? Every calculated number of do-robots-pay-the-pensions.md. The AI scenarios of paths/ai/scenarios.json that say something
// about pay or jobs go through the German pension calculator, low, middle and high, and are crossed with migration. Prints the tables:
// node views/answers/do-robots-pay-the-pensions.ts
import { readFileSync } from "node:fs";
import { openSources, type Sources } from "../../cases/de/forecast.ts";
import type { MoreWork, PensionSetting } from "../../cases/de/levers/types.ts";
import { MIDDLE } from "../../cases/de/middle.ts";
import { outlook, quick, START, TODAY, usualMigration, type Chances, type Outlook } from "../../cases/de/outlook.ts";
import { readPast, timesOf, today, type Times } from "../../cases/de/typical-lives.ts";
import { chancesOf, THEMES } from "../../cases/de/uncertain.ts";
import { inputsFor, read, settingOn, withChanges } from "../../cases/de/what-if.ts";
import { draws, rangeOf, type Range } from "../../packages/runner/index.ts";
import data from "../../paths/ai/scenarios.json" with { type: "json" };
import { middleOf } from "../what-if/compare.ts";

/** Year 1 of every study is put here. Its contribution rate is already set. */
export const FIRST = START + 1;
export const SHOWN = [2035, 2040, 2060] as const;
export const CAPS = [0.186, 0.2] as const;
type Cap = (typeof CAPS)[number];
/** From 2030 on, as in questions/de/migration-100000-lower.json. The third lies halfway between the office's middle and our own path of the past. */
export const MIGRATION = [150_000, 250_000, 374_000, 497_000] as const;
const USUAL = 250_000;

// --- Germany's income and taxes, 2025 ---

/** Destatis, long series of national income, state of 30 September 2026, billion euros. */
export const INCOME = { all: 3364.75, pay: 2472.08, capital: 892.67, capital2023: 946.92,
  url: "https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/Tabellen/lrvgr04.html" } as const;
/** Finance ministry, tax estimate of October 2026, tables 2 (page 3) and 8.2 (page 10): what came in in 2025, billion euros. */
export const TAXES = { company: 39.1642, dividends: 31.1181, interest: 24.8009, trade: 76.4444, solidarity: 1.3631 + 1.6604 + 2.2359,
  assessed: 78.3616 + 3.5339 } as const;
/** Finance ministry, collection of data on tax policy 2026, page 10: shares of the federal budget. The solidarity surcharge is all its own. */
export const FEDERAL_SHARE = { company: 0.5, dividends: 0.5, interest: 0.44, solidarity: 1 } as const;

export function taxesToday() {
  const { company, dividends, interest, trade, solidarity, assessed } = TAXES, sure = company + dividends + interest + trade + solidarity;
  const federal = company * FEDERAL_SHARE.company + dividends * FEDERAL_SHARE.dividends + interest * FEDERAL_SHARE.interest + solidarity;
  return { sure, most: sure + assessed, low: sure / INCOME.capital, high: (sure + assessed) / INCOME.capital, federal: federal / sure };
}

// --- The scenarios ---

/** Level against the path without AI, as shares: [year of the study, share]. Straight lines in between, 0 before year 1, the last one stays. */
type Points = readonly (readonly [year: number, share: number])[];
export type Case = {
  readonly size: string;
  readonly pay: Points;
  readonly jobs: Points;
  /** More unemployed people, as a share of all who work or look for work. Contributions are paid for some of them. */
  readonly unemployed?: Points;
  readonly output?: Points;
  /** Income from capital, where the study prints it or its share of income. Left out: what is left of the extra output after pay. */
  readonly capital?: Points;
};
export type Switch = {
  readonly id: string;
  readonly name: string;
  readonly place: "Europe" | "euro area" | "Germany" | "US";
  readonly study: string;
  /** Not in the study, set by us. */
  readonly ours: string;
  readonly cases: readonly Case[];
};

type Value = { readonly low: number | null; readonly middle: number | null; readonly high: number | null };
const NOTHING: Points = [[1, 0]];

/** A number of the file as a share. Throws if it is empty: an empty figure is not zero. */
function figure(scenario: string, place: string, name: string, at: keyof Value = "middle"): number {
  const block = data.scenarios.find(({ id }) => id === scenario)?.blocks.find((one) => one.place === place);
  const found = (block?.values as Readonly<Record<string, Value>> | undefined)?.[name]?.[at];
  if (found === null || found === undefined) throw new Error(`paths/ai/scenarios.json: no ${at} ${name} for ${place} in ${scenario}`);
  return found / 100;
}
const yearly = (points: number, years: number): number => (1 + points) ** years - 1;

/** Workers of Germany in 2026, in thousands, turn the numbers of the German study into shares. */
function germanJobs(employees: number, rows: readonly (readonly [year: number, people: number])[]): Points {
  return rows.map(([year, people]) => [year, people / 1000 / employees] as const);
}

/** The American study by Korinek and others runs to January 2030, our year 4. Labour's share without AI: 60.0% (table 3). */
const US_YEARS = 4, US_LABOUR = 0.6;
/** Table 6: how freely pay in office jobs falls. With 0.9 it ends 2.8% above the path without AI, with 0 it ends 42.2% below. The jobs are in the file. */
const TABLE_6 = { stiff: { pay: 0.119, output: 0.292 }, free: { pay: 0.016, output: 0.366 } } as const;

function american(scenario: string, place: string): Case[] {
  const of = (name: string, at?: keyof Value) => figure(scenario, place, name, at), end = (x: number): Points => [[US_YEARS, x]];
  const jobs = of("people_at_work"), found = { jobs: end(jobs), unemployed: end(-jobs) };
  const middle = { size: "middle", pay: end(of("pay")), output: end(of("output_level")), capital: end(of("capital_income")), ...found };
  if (scenario === "middle") return [middle];
  /** Table 5 gives output, pay and labour's share for scarce and plentiful capital, and no jobs: we take those of the middle. */
  const edge = (at: "low" | "high"): Case => {
    const output = of("output_level", at), owners = 1 - (US_LABOUR + of("labour_share", at));
    return { size: at, pay: end(of("pay", at)), output: end(output), capital: end(((1 + output) * owners) / (1 - US_LABOUR) - 1), ...found };
  };
  return [edge("low"), middle, edge("high")];
}

function extremePay(): Case[] {
  const of = (at: "low" | "high") => figure("large-lost-work", "United States, fast", "people_at_work", at);
  const one = (size: string, { pay, output }: { readonly pay: number; readonly output: number }, jobs: number): Case => {
    const capital = (1 + output - US_LABOUR * (1 + pay) * (1 + jobs)) / (1 - US_LABOUR) - 1;
    return { size, pay: [[US_YEARS, pay]], output: [[US_YEARS, output]], capital: [[US_YEARS, capital]],
      jobs: [[US_YEARS, jobs]], unemployed: [[US_YEARS, -jobs]] };
  };
  return [one("office pay does not fall", TABLE_6.stiff, of("low")), one("office pay falls freely", TABLE_6.free, of("high"))];
}

/** Growth without a word on pay: all of it goes into pay per head, which needs an unchanged share of labour. */
const followed = (scenario: string, place: string, years: number): Case[] => (["low", "middle", "high"] as const).map((size) => {
  const row: Points = [[years, yearly(figure(scenario, place, "extra_growth", size), years)]];
  return { size, pay: row, jobs: NOTHING, output: row };
});

/** How much of 1% more output went into the sum of all pay in the American scenario with new work. */
export const passedOn = (): number => {
  const of = (name: string) => figure("large-new-work", "United States", name);
  return of("pay_total") / of("output_level");
};

/** The study of the IAB: output after 5, 12 and 15 years, jobs after 1, 5, 10 and 15. */
function german(employees: number): Case[] {
  const output: Points = [[5, figure("large-new-work", "Germany", "output_level")], [12, 0.128], [15, 0.113]];
  const jobs = germanJobs(employees, [[1, 50_000], [5, -100_000], [10, -80_000], [15, 0]]);
  const years = [1, 5, 10, 12, 15], perHead = (share: number): Points =>
    years.map((year) => [year, (1 + share * at(output, year)) / (1 + at(jobs, year)) - 1] as const);
  const all = { low: NOTHING, middle: perHead(passedOn()), high: perHead(1) };
  return Object.entries(all).map(([size, pay]) => ({ size, pay, jobs, output }));
}

/** Made once, so that every table finds the runs of the others again. */
let made: { readonly employees: number; readonly list: readonly Switch[] } | undefined;
export const switches = (employees: number): readonly Switch[] => (made?.employees === employees ? made : made = { employees, list: listed(employees) }).list;

const listed = (employees: number): readonly Switch[] => [
  { id: "small-europe", name: "Small", place: "Europe", study: "IMF, 31 countries", ours: "pay grows like output per hour",
    cases: followed("small", "31 European countries", 5) },
  { id: "small-us", name: "Small", place: "US", study: "Acemoglu", ours: "as many jobs as without AI; middle is halfway between low and high",
    cases: (["low", "middle", "high"] as const).map((size) => {
      const of = (name: string, at: keyof Value) => figure("small", "United States", name, at), [low, high] = [of("pay", "low"), of("pay", "high")];
      return { size, pay: [[10, size === "low" ? low : size === "high" ? high : (low + high) / 2]], jobs: NOTHING, output: [[10, of("output_level", size)]] };
    }) },
  { id: "middle-europe", name: "Middle", place: "euro area", study: "ECB staff", ours: "pay grows like output per hour",
    cases: followed("middle", "Euro area", 10) },
  { id: "middle-us", name: "Middle", place: "US", study: "Korinek and others, modest", ours: "", cases: american("middle", "United States") },
  { id: "new-work-germany", name: "Large, new work", place: "Germany", study: "IAB",
    ours: "low: nothing of the extra output goes into pay; middle: as much as in the American study; high: all", cases: german(employees) },
  { id: "new-work-us", name: "Large, new work", place: "US", study: "Korinek and others, substantial", ours: "low and high: jobs as in the middle",
    cases: american("large-new-work", "United States") },
  { id: "lost-work-germany", name: "Large, work lost", place: "Germany", study: "IAB, our reading of its chart", ours: "pay per head as without AI",
    cases: [{ size: "middle", pay: NOTHING, jobs: germanJobs(employees, [[5, -580_000], [15, -780_000]]) }] },
  { id: "lost-work-us-slow", name: "Large, work lost slowly", place: "US", study: "Dynan and others", ours: "straight lines between the years printed",
    cases: [{ size: "middle", pay: NOTHING, output: [[10, 0.09], [30, 0.35]],
      jobs: [[30, figure("large-lost-work", "United States, slow and lasting", "people_at_work")]], unemployed: [[30, 0.02]] }] },
  { id: "lost-work-us", name: "Large, work lost fast", place: "US", study: "Korinek and others, extreme", ours: "low and high: jobs as in the middle",
    cases: [...american("large-lost-work", "United States, fast"), ...extremePay()] },
];

/** The level in a year of the study. */
export function at(points: Points, year: number): number {
  if (year < 1) return 0;
  const after = points.findIndex(([when]) => when >= year);
  if (after < 0) return points.at(-1)![1];
  const [to, high] = points[after]!, [from, low] = points[after - 1] ?? [0, 0];
  return low + ((high - low) * (year - from)) / (to - from);
}

// --- Through the pension calculator ---

/** Ages whose number at work moves with AI, as in germany-us-slump-war-trade-route.ts. Older people stay out, so that nobody's pension starts earlier. */
const WORKING = { fromAge: 25, toAge: 59 }, PROBE = 0.01, STANDARD_POINTS = 45, MILLIONS = 10 ** 3;
const BILLIONS = { currency: "billion EUR", prices: "current", kind: "per year", scope: "total", place: "DE" } as const;
const noChange = (setting: PensionSetting): PensionSetting => setting;

export type World = {
  readonly migration: number;
  readonly base: Outlook;
  readonly times: Times;
  /** Without AI, or with it; with a highest contribution rate, for which the federal budget pays the rest. */
  readonly run: (one?: Case, cap?: Cap) => Outlook;
};
export type Germany = {
  readonly world: (migration: number) => World;
  /** The middle case with another change of the setting, without AI. */
  readonly changed: (change: (setting: PensionSetting) => PensionSetting) => Outlook;
  readonly question: (file: string) => (setting: PensionSetting) => PensionSetting;
  readonly employees: number;
  /** All gross pay of 2025, million euros. */
  readonly pay2025: number;
};

const known = ({ ledger }: Sources, name: string, year: number, variant?: string): number =>
  ledger.known(name, year, { place: "DE", world: TODAY, ...(variant ? { variant } : {}) })!.value;

export function openGermany(sources: Sources = openSources(), chances: Chances = chancesOf(middleOf(sources, []))): Germany {
  const start = settingOn(TODAY), past = readPast(sources), worlds = new Map<number, World>();
  const go = (setting: PensionSetting, pay: (year: number) => number = () => 0) => outlook(sources, MIDDLE, { setting, chances: { ...chances,
    pay: (year) => (1 + chances.pay(year)) * (1 + pay(year)) - 1 } });
  const report = "pay-middle/work-middle", employees = known(sources, "employees_level", START, report);
  const jobless = known(sources, "unemployed", START, report), rate = jobless / (jobless + employees);
  const make = (migration: number): World => {
    const setting = { ...start.pensions, ...(migration === USUAL ? {} : { netMigration: (year: number) => (year < 2030 ? usualMigration(year) : migration) }) };
    const more = (points: MoreWork["points"]) => ({ ...setting, moreWork: [{ ...WORKING, points }] });
    const base = go(setting), probe = go(more((year) => (year < FIRST ? 0 : PROBE))), { income } = base.rows[0]!.accounts;
    /** What is paid in for a point more of unemployment, on average over all who are unemployed today. */
    const paidFor = income.unemployed / income.compulsory / rate;
    const calculate = (one?: Case, cap?: Cap) => {
      const of = (points: Points, year: number) => at(points, year - START), first = base.rows[FIRST - START]!.accounts.rate;
      const paying = (year: number) => (one ? of(one.jobs, year) + paidFor * of(one.unemployed ?? NOTHING, year) : 0);
      const points = (year: number) => (year < FIRST ? 0
        : (PROBE * paying(year)) / (probe.contributors[year - START]! / base.contributors[year - START]! - 1));
      const { law } = setting, capped = (year: number) => cap !== undefined && year > FIRST;
      const limits = (year: number) => (capped(year) ? { ...law.rateLimits(year), highest: cap! } : law.rateLimits(year));
      const inRun = { ...law, rateFixed: (year: number) => (year === FIRST ? first : law.rateFixed(year)), rateLimits: limits };
      return go({ ...more(points), law: quick(inRun) }, (year) => (one ? (1 + of(one.pay, year)) / (1 + of(one.pay, year - 1)) - 1 : 0));
    };
    const kept = new Map<Cap | undefined, Map<Case | undefined, Outlook>>([undefined, ...CAPS].map((cap) => [cap, new Map()]));
    const run = (one?: Case, cap?: Cap) => {
      const runs = kept.get(cap)!;
      return runs.get(one) ?? runs.set(one, calculate(one, cap)).get(one)!;
    };
    return { migration, base, run, times: timesOf(base, chances.prices, past) };
  };
  return {
    employees, pay2025: known(sources, "gross_pay", START - 1),
    world: (migration) => worlds.get(migration) ?? worlds.set(migration, make(migration)).get(migration)!,
    changed: (change) => go(change(start.pensions)),
    question: (file) => {
      const checked = read(JSON.parse(readFileSync(new URL(`../../questions/de/${file}.json`, import.meta.url), "utf8")));
      if (!checked.ok) throw new Error(`${file}: ${checked.reasons.map(({ text }) => text).join("; ")}`);
      return (pensions) => withChanges({ ...start, pensions }, checked.question.changes).pensions;
    },
  };
}

export type Result = {
  /** Average of the five years up to this one, because the rate moves in steps. */
  readonly rate: number;
  readonly level: number;
  /** 45 points, gross, euros a month in prices of 2026. */
  readonly pension: number;
  /** All payments of the federal budget to the pension insurance, average of five years, billion euros a year in prices of 2026. */
  readonly federal: number;
};
const federalOf = ({ accounts: { income: i } }: Outlook["rows"][number]): number =>
  (i.federalGeneral + i.federalAdditional + i.federalRaised + i.floorRefund + i.mothersRefund + i.children) / MILLIONS;
const lately = (year: number, of: (year: number) => number): number => [4, 3, 2, 1, 0].reduce((sum, back) => sum + of(year - back), 0) / 5;

export function resultOf({ rows }: Outlook, times: Times, year: number): Result {
  const row = (y: number) => rows[y - START]!;
  return { rate: lately(year, (y) => row(y).accounts.rate), level: row(year).level, pension: today(STANDARD_POINTS * row(year).value, year, times),
    federal: lately(year, (y) => today(federalOf(row(y)), y, times, BILLIONS)) };
}
export const changeOf = (before: Result, after: Result): Result =>
  ({ rate: after.rate - before.rate, level: after.level - before.level, pension: after.pension - before.pension, federal: after.federal - before.federal });

// --- What would it take? ---

/** The sum of all pay against the path without AI. */
export const payTogether = ({ pay, jobs }: Case, year: number): number => (1 + at(pay, year - START)) * (1 + at(jobs, year - START)) - 1;

/** Extra income from capital and companies as a share of what it would be without AI, or undefined if the study has no output. */
export function extraCapital(one: Case, year: number): number | undefined {
  if (one.capital) return at(one.capital, year - START);
  return one.output && (at(one.output, year - START) * INCOME.all - payTogether(one, year) * INCOME.pay) / INCOME.capital;
}

/** Income from capital and companies without AI in a later year, prices of 2026. It keeps its distance to pay, which is our assumption. */
export const capitalIn = ({ pay2025 }: Germany, { base, times }: World, year: number): number =>
  today((INCOME.capital * base.allPay[year - START]!) / pay2025, year, times, BILLIONS);

export type Needed = {
  /** What the federal budget would have to pay on top of today's law so that the rate never goes above the cap. Billion euros a year in prices of 2026. */
  readonly money: number;
  /** Extra income from capital and companies in the scenario, same unit. */
  readonly extra?: number;
  /** The money as a share of that extra income, and of all such income of 2025. */
  readonly ofExtra?: number;
  readonly ofToday: number;
};
export function neededFor(germany: Germany, world: World, cap: Cap, year: number, one?: Case): Needed {
  const plain = resultOf(world.run(one), world.times, year), capped = resultOf(world.run(one, cap), world.times, year), money = capped.federal - plain.federal;
  const known = one && extraCapital(one, year) !== undefined;
  const extra = known ? lately(year, (y) => extraCapital(one, y)! * capitalIn(germany, world, y)) : undefined;
  const ofToday = money / today(INCOME.capital, START - 1, world.times, BILLIONS);
  return { money, ofToday, ...(extra === undefined ? {} : { extra, ofExtra: money / extra }) };
}

/** Federal money that today's law adds because of the scenario and the money for the cap together, against today's law without AI. */
export function lawAndCap(germany: Germany, world: World, cap: Cap, year: number, one?: Case) {
  const all = resultOf(world.run(one, cap), world.times, year).federal - resultOf(world.base, world.times, year).federal;
  const extra = one && neededFor(germany, world, cap, year, one).extra;
  return { all, ...(extra ? { ofExtra: all / extra } : {}) };
}

// --- What counts for more? ---

export type Other = { readonly name: string; readonly run: Outlook };
export const others = (germany: Germany): Other[] => {
  const { changed, question } = germany, more = (n: number) => (setting: PensionSetting): PensionSetting =>
    ({ ...setting, netMigration: (year) => usualMigration(year) + (year < 2030 ? 0 : n) });
  const work = (setting: PensionSetting): PensionSetting =>
    ({ ...setting, moreWork: [{ ...WORKING, points: (year) => 0.01 * Math.min(5, Math.max(0, year - 2027)) }] });
  return [
    { name: "100,000 migrants a year more", run: changed(more(100_000)) },
    { name: "100,000 migrants a year fewer", run: changed(question("migration-100000-lower")) },
    { name: "Retirement age 68 instead of 67, in steps from 2032 to 2044", run: changed(question("retirement-age-68")) },
    { name: "Five points more people of 60 to 66 at work", run: changed(question("five-points-more-at-work-60-to-66")) },
    { name: "Five points more people of 25 to 59 at work", run: changed(work) },
  ];
};

// --- Checks on the answer ---

/**
 * The one road by which income from capital reaches the pension insurance by itself: a subsidy follows value added tax (section 213 (3) SGB VI). Our
 * calculator lets that tax grow with pay. This is what would come on top if it grew with output instead. Billion euros a year in prices of 2026.
 */
export function byValueAddedTax({ base, times }: World, one: Case, year: number): number {
  const subsidy = base.rows[year - START]!.accounts.income.federalAdditional / MILLIONS;
  return today(subsidy * (at(one.output!, year - START) - payTogether(one, year)), year, times, BILLIONS);
}

export type Sure = { readonly apart: Range; readonly together: Range };
const DRAWS = 30;
/** 80% ranges of the differences in CLAIMS if births, migration, work, pay and so on are drawn, the scenario staying the same. */
export function whateverElse(sources: Sources): Readonly<Record<string, Sure>> {
  const inputs = Object.fromEntries(Object.entries(inputsFor(sources, [])).map(([name, { input }]) => [name, input]));
  const [apart, together] = [false, true].map((linked) => {
    const columns = draws(inputs, { seed: 1, n: DRAWS, together: linked, themes: linked ? THEMES : {} });
    return Array.from({ length: DRAWS }, (_, i) => {
      const germany = openGermany(sources, chancesOf((name, year) => columns[year === undefined ? name : `${name} ${year}`]![i]!));
      return Object.values(CLAIMS).map((of) => of(germany));
    });
  });
  return Object.fromEntries(Object.keys(CLAIMS).map((name, k) =>
    [name, { apart: rangeOf(apart!.map((row) => row[k]!)), together: rangeOf(together!.map((row) => row[k]!)) }]));
}
const usualChange = (germany: Germany, one: Case, year: number): Result => {
  const world = germany.world(USUAL);
  return changeOf(resultOf(world.base, world.times, year), resultOf(world.run(one), world.times, year));
};
export const caseOf = ({ employees }: Germany, id: string, size = "middle"): Case =>
  switches(employees).find((one) => one.id === id)!.cases.find((one) => one.size === size)!;
/** The two differences on which the answer rests, in 2040. */
export const CLAIMS: Readonly<Record<string, (germany: Germany) => number>> = {
  "German study: pension if all goes into pay, euros a month": (g) => usualChange(g, caseOf(g, "new-work-germany", "high"), 2040).pension,
  "Work lost fast: contribution rate, points": (g) => 100 * usualChange(g, caseOf(g, "lost-work-us"), 2040).rate,
};

// --- Tables ---

const signed = (x: number, digits: number): string => {
  const text = Math.abs(x).toFixed(digits);
  return Number(text) === 0 ? text : `${x > 0 ? "+" : "-"}${text}`;
};
const percent = (x: number, digits = 1): string => (100 * x).toFixed(digits), change = (x: number, digits = 1): string => signed(100 * x, digits);
const line = (...cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly string[]): string => [line(...head), line(...head.map(() => "---")), ...rows].join("\n");
const UNKNOWN = "not known", NOTHING_NEW = "Nothing new";
const nameOf = ({ name, place }: Switch): string => `${name} (${place})`;

/** The middle, and in brackets the lowest and highest of all cases. */
function spread(cases: readonly Case[], of: (one: Case) => number | undefined, show: (x: number) => string): string {
  const all = cases.map(of), middle = of(cases.find(({ size }) => size === "middle")!);
  if (middle === undefined) return UNKNOWN;
  const known = all.filter((x) => x !== undefined), [low, high] = [show(Math.min(...known)), show(Math.max(...known))];
  return low === high ? show(middle) : `${show(middle)} (${low} to ${high})`;
}

const YEAR = 2040;
function short(germany: Germany): string {
  const world = germany.world(USUAL), before = resultOf(world.base, world.times, YEAR), cap: Cap = 0.2, usual = neededFor(germany, world, cap, YEAR);
  const euros = (x: number) => signed(x, 0), whole = (x: number) => x.toFixed(0);
  return table(["If AI did what the study assumes", "Extra income of owners, billion euros a year", "Contribution rate, points",
    "Pension after 45 years, euros a month", "Federal money by today's law, billion euros a year", "Money to keep the rate at 20%, billion euros a year",
    "that as a share of the owners' extra income, %"], [
    line(`**${NOTHING_NEW}: the level itself**`, 0, `${percent(before.rate)}%`, whole(before.pension), whole(before.federal),
      whole(usual.money), "no extra income"),
    ...switches(germany.employees).map((one) => {
      const cell = (of: (one: Case) => number | undefined, show: (x: number) => string) => spread(one.cases, of, show);
      const after = (one: Case) => usualChange(germany, one, YEAR), needed = (one: Case) => neededFor(germany, world, cap, YEAR, one);
      return line(nameOf(one), cell((x) => needed(x).extra, whole), cell((x) => after(x).rate, change), cell((x) => after(x).pension, euros),
        cell((x) => after(x).federal, euros), cell((x) => needed(x).money, whole),
        cell((x) => needed(x).ofExtra, (x) => (x > 1 ? "more than all" : percent(x, 0))));
    }),
  ]);
}

const perCase = (germany: Germany, row: (one: Case) => readonly string[]): string[] =>
  switches(germany.employees).flatMap((one) => one.cases.map((each) => line(nameOf(one), each.size, ...row(each))));
const overYears = (show: (year: number) => string): string => SHOWN.map(show).join(" / ");

function moneyTable(germany: Germany): string {
  const world = germany.world(USUAL), cells = (one?: Case) => [...CAPS].reverse().flatMap((cap) => {
    const needed = SHOWN.map((year) => neededFor(germany, world, cap, year, one)), over = (show: (x: Needed) => string) => needed.map(show).join(" / ");
    return [over(({ money }) => money.toFixed(0)), one && !needed[0]!.extra ? UNKNOWN : one ? over(({ ofExtra }) => percent(ofExtra!, 0)) : "",
      over(({ ofToday }) => percent(ofToday))];
  });
  const head = (cap: string) => [`Rate at ${cap}: billion euros a year`, "% of the owners' extra income", "% of all income from capital in 2025"];
  return table(["Scenario", "Size", ...head("20%"), ...head("18.6%")], [line(NOTHING_NEW, "", ...cells()), ...perCase(germany, cells)]);
}

function crossed(germany: Germany, show: (world: World, year: number, one?: Case) => string): string {
  const row = (name: string, one?: Case) => line(name, ...MIGRATION.map((n) => overYears((year) => show(germany.world(n), year, one))));
  return table(["Scenario, middle", ...MIGRATION.map((n) => `${n.toLocaleString("en-US")} a year`)],
    [row(NOTHING_NEW), ...switches(germany.employees).map((one) => row(nameOf(one), one.cases.find(({ size }) => size === "middle")!))]);
}

export function tables(germany: Germany): Readonly<Record<string, string>> {
  const world = germany.world(USUAL), result = (one: World, year: number, each?: Case) => resultOf(one.run(each), one.times, year);
  const before = new Map<number, Result>(SHOWN.map((year) => [year, resultOf(world.base, world.times, year)]));
  const four = (after: (year: number) => Result) => {
    const over = (show: (x: Result) => string) => overYears((year) => show(changeOf(before.get(year)!, after(year))));
    return [over(({ rate }) => change(rate, 2)), over(({ level }) => change(level, 2)), over(({ pension }) => signed(pension, 0)),
      over(({ federal }) => signed(federal, 1))];
  };
  const outcomes = ["Contribution rate, points", "Pension level, points", "Pension, euros a month", "Federal money, billion euros a year"];
  const last = (points: Points | undefined) => (points ? change(points.at(-1)![1]) : UNKNOWN);
  const range = (of: (x: Result) => number, digits: number) => overYears((year) => {
    const all = switches(germany.employees).flatMap(({ cases }) => cases).map((one) => of(usualChange(germany, one, year)));
    return `${signed(Math.min(...all), digits)} to ${signed(Math.max(...all), digits)}`;
  });
  return {
    short: short(germany),
    inputs: table(["Scenario", "Study", "Set by us", "Size", "Pay per head, %", "Jobs, %", "Output, %", "Years until then",
      `All pay together in ${YEAR}, %`],
      switches(germany.employees).flatMap((one) => one.cases.map((each) => {
        const { size, pay, jobs, output } = each, years = Math.max(...[pay, jobs, output ?? NOTHING].map((points) => points.at(-1)![0]));
        return line(nameOf(one), one.study, one.ours, size, last(pay), last(jobs), last(output), years, change(payTogether(each, YEAR)));
      }))),
    results: table(["Scenario", "Size", ...outcomes], [
      line(`${NOTHING_NEW}: the level itself`, "", overYears((year) => `${percent(before.get(year)!.rate)}%`),
        overYears((year) => `${percent(before.get(year)!.level)}%`), overYears((year) => before.get(year)!.pension.toFixed(0)),
        overYears((year) => before.get(year)!.federal.toFixed(0))),
      ...perCase(germany, (one) => four((year) => result(world, year, one)))]),
    money: moneyTable(germany),
    counts: table(["What changes", ...outcomes], [...others(germany).map(({ name, run }) => line(name, ...four((year) => resultOf(run, world.times, year)))),
      line("AI, lowest to highest of all cases", range((x) => 100 * x.rate, 2), range((x) => 100 * x.level, 2),
        range((x) => x.pension, 0), range((x) => x.federal, 0))]),
    rate: crossed(germany, (one, year, each) => percent(result(one, year, each).rate)),
    pension: crossed(germany, (one, year, each) => result(one, year, each).pension.toFixed(0)),
    needed: crossed(germany, (one, year, each) => neededFor(germany, one, 0.2, year, each).money.toFixed(0)),
  };
}

export const sureTable = (sources: Sources): string =>
  table(["Difference in 2040", "Drawn separately", "Moving together"], Object.entries(whateverElse(sources)).map(([name, { apart, together }]) => {
    const digits = name.includes("points") ? 2 : 0;
    return line(name, ...[apart, together].map(({ low, middle, high }) => `${signed(middle, digits)} (${signed(low, digits)} to ${signed(high, digits)})`));
  }));

/** Money for a rate of 20% in a year: contributions that are not paid any more, and pensions that rise because the rate is lower. Million euros of the year. */
export function whereItGoes(world: World, year: number) {
  const [plain, capped] = [world.run(), world.run(undefined, 0.2)].map(({ rows }) => rows[year - START]!.accounts);
  const paid = ({ income }: NonNullable<typeof plain>) => income.compulsory + income.unemployed + income.otherContributions;
  const spent = ({ spending }: NonNullable<typeof plain>) => Object.values(spending).reduce((sum: number, x: number) => sum + x, 0);
  const federal = (accounts: NonNullable<typeof plain>) => MILLIONS * federalOf({ accounts } as Outlook["rows"][number]);
  return { money: federal(capped!) - federal(plain!), contributions: paid(plain!) - paid(capped!), pensions: spent(capped!) - spent(plain!) };
}

if (import.meta.main) {
  const sources = openSources(), germany = openGermany(sources), world = germany.world(USUAL), extreme = caseOf(germany, "lost-work-us");
  for (const [name, text] of Object.entries(tables(germany))) console.log(`${name}\n\n${text}\n`);
  console.log(`sure\n\n${sureTable(sources)}\n`);
  const { rate, income } = world.base.rows[0]!.accounts, needed = neededFor(germany, world, 0.2, YEAR, extreme), taxes = taxesToday();
  console.log("Taxes on income from capital and companies in 2025:", taxes, "of the extra output that went into pay in the American study:", passedOn());
  console.log("One point of the rate in 2026, billion euros:", (income.compulsory + income.otherContributions) / rate / 100 / MILLIONS);
  console.log("Pension of 45 points and federal money in 2026:", STANDARD_POINTS * world.base.rows[0]!.value, federalOf(world.base.rows[0]!));
  console.log("Income from capital without AI:", SHOWN.map((year) => [year, capitalIn(germany, world, year)]));
  console.log("Work lost fast, 2040: money for 20%", needed, "today's taxes on the extra income", [taxes.low, taxes.high].map((x) => x * needed.extra!));
  for (const one of switches(germany.employees)) for (const each of one.cases) {
    const { all, ofExtra } = lawAndCap(germany, world, 0.2, YEAR, each);
    const growth = [1, 2, 3, 4].map((n) => (100 * world.run(each).growthOfPay(START + n)).toFixed(1));
    console.log(one.id, each.size, "law and 20% together, 2040:", all.toFixed(1), "share of the extra income:", ofExtra?.toFixed(2));
    console.log(one.id, each.size, "growth of pay 2027 to 2030, %:", ...growth);
  }
  console.log("Where the money for 20% goes, 2040, million euros of that year:", whereItGoes(world, YEAR));
  for (const one of switches(germany.employees)) for (const each of one.cases) {
    if (each.output) console.log(one.id, each.size, "by value added tax, 2040:", byValueAddedTax(world, each, YEAR).toFixed(1));
    const cuts = world.run(each).rows.filter(({ rise }) => rise < 0).map(({ year }) => year), stand = world.run(each).rows.filter(({ rise }) => rise === 0);
    if (cuts.length + stand.length > 0) console.log(one.id, each.size, "cuts", cuts, "standstill", stand.map(({ year }) => year));
  }
}
