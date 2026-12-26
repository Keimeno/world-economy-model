// Germany's pension system from 2026 to 2070: people, work, points and money. The loop starts from the report of 2026 and leaves its volumes for those of our
// blocks people, work and pensioners. Without a setting this is the tested method (views/LONG-RUN.md). With one, a question can change the law and the course
// of things, and pensions start later when people work longer (blocks/pensioners/later.ts).
import { bySex, OLDEST, peopleIn, sum, type BySex } from "../../blocks/people/history.ts";
import { learn, SETTINGS as SPREADS, type Outlook as LearnedPeople } from "../../blocks/people/learn.ts";
import { lifeExpectancy, project, type Path, type PathByYear } from "../../blocks/people/project.ts";
import type { People } from "../../blocks/people/types.ts";
import type { LoopPath, OwnRise } from "../../blocks/pension-money/index.ts";
import { volumeByStart } from "../../blocks/pensioners/by-start.ts";
import { withJoined } from "../../blocks/pensioners/joined.ts";
import { laterStarts, longerWork } from "../../blocks/pensioners/later.ts";
import { oldAgePoints, points, SPREAD, type Profile } from "../../blocks/pensioners/points.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { midYear } from "../../blocks/work/history.ts";
import { laterExits, withMore } from "../../blocks/work/later.ts";
import { rates, SETTINGS, type Outlook as WorkOutlook, type Shares } from "../../blocks/work/rates.ts";
import type { Draw } from "../../packages/runner/index.ts";
import pointsLaw from "../../rules/de/pension/points.json" with { type: "json" };
import type { PensionLaw } from "../../rules/de/pension/types.ts";
import { forecast, startAt, type ForecastYear, type Sources, type Start } from "./forecast.ts";
import { joinedBy, type SelfEmployedChances } from "./joining.ts";
import { lawInRun, lifeIn } from "./law-in-run.ts";
import type { PensionSetting } from "./levers/types.ts";
import { MIDDLE } from "./middle.ts";
import { assumed, officePath, type Variant } from "./people.ts";
import { profileAt } from "./pensioners.ts";
import { history as workSeen, payOf } from "./work.ts";

export const START = 2026, END = 2070;
/** The last year of the report. */
const PRINTED = 2040;
/** Known on this day. */
export const TODAY = "2026-12-25";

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

/** Life expectancy in 2070 at birth and at 65: assumptions L1, L2 and L3 of the Federal Statistical Office, statement of 11 December 2025, page 16. */
const LIVES = {
  low: { men: { atBirth: 82.6, at65: 20.2 }, women: { atBirth: 85.9, at65: 22.8 } },
  middle: { men: { atBirth: 84.5, at65: 21.7 }, women: { atBirth: 87.7, at65: 24.4 } },
  high: { men: { atBirth: 86.4, at65: 23.2 }, women: { atBirth: 89.3, at65: 25.5 } },
};

/**
 * What is uncertain, for one run. The first five are places in a range: 0 = middle, -1 = low, 1 = high (the 10% and 90% points). uncertain.ts says where each
 * range comes from.
 */
export type Chances = {
  readonly longevity: number;
  readonly births: number;
  readonly migration: number;
  readonly work: number;
  readonly points: number;
  /** Surprise in the growth of pay of a year, as a share. */
  readonly pay: (year: number) => number;
  /** Share of a later age in the law that turns into longer work. */
  readonly worksOn: number;
  /** Share of those who work beyond the usual pattern and draw their pension all the same, before and after the regular age. */
  readonly drawsBefore: number;
  readonly drawsAfter: number;
  /** Growth of consumer prices in a year after 2026, as a share. */
  readonly prices: (year: number) => number;
  /** Asked for only if new self-employed people have to join. */
  readonly selfEmployed: () => SelfEmployedChances;
};

/** What a question changes, and what is uncertain in this run. */
export type Asked = { readonly setting: PensionSetting; readonly chances: Chances };

export type Outlook = {
  readonly rows: readonly ForecastYear[];
  /** 1 January of 2026 to 2071. */
  readonly people: People;
  /** Indexes, 1 in 2026. */
  readonly contributors: readonly number[];
  readonly points: readonly number[];
  /** Growth of pay per employee in a year from 2026 on, surprises included. */
  readonly growthOfPay: (year: number) => number;
  /** All gross wages and salaries, million euros. */
  readonly allPay: readonly number[];
  readonly path: PathByYear;
  readonly shares: (year: number) => Shares;
  /** The law as it stands in this run: a regular age may follow how long people live in it. */
  readonly law: PensionLaw;
  /** Pensions in payment that go their own way. */
  readonly ownRise?: OwnRise;
  /** Pay of new civil servants who have to pay in, as a share of the pay of all contributors of 2026 at the pay of the year. */
  readonly civilServants?: readonly number[];
};

/** Pay levels by age move little from survey to survey; these are the ones that the tested forecast uses. */
const PAY_BY_AGE = payOf(2003);
/** What each month before the regular age takes off, and each month after it adds. */
const PER_MONTH = { early: pointsLaw.startFactor.earlyPerMonth, late: pointsLaw.startFactor.latePerMonth };
const YEARS = Array.from({ length: END - START + 1 }, (_, i) => START + i);
/** Nobody born later has an old-age pension by 2070. */
const YOUNGEST = END - 60;

/** What every run starts from. It takes a moment, so it is worked out once for the same figures. */
type Base = {
  readonly start: Start;
  /** The law of the report, as the profile of the pensioners was seen under it. */
  readonly usualLaw: PensionLaw;
  readonly profile: Profile;
  readonly learned: LearnedPeople;
  readonly longevity: (lives: Scenario["lives"]) => Path["longevity"];
  readonly office: (variant: Variant) => PathByYear;
  readonly work: (trendKept: number) => WorkOutlook;
  readonly pay2026: number;
  /** Growth of consumer prices in 2026 as the government expects it. */
  readonly prices2026: number;
};
const bases = new WeakMap<Sources, Base>();

function baseOf(sources: Sources): Base {
  const known = bases.get(sources);
  if (known) return known;
  const { world: { history } } = sources, start = startAt(START, sources), usualLaw = quick(start.input.law);
  const office = remembered((variant: Variant) => {
    const path = officePath(history, variant);
    return remembered((year: number) => path(year));
  });
  const base: Base = {
    start, office, usualLaw,
    profile: profileAt(sources.world, START - 1),
    learned: learn(history, START),
    longevity: remembered((lives) => longevityOf(office(2)(START), LIVES[lives])),
    work: remembered((trendKept) => rates(workSeen, START - 1, usualLaw.retirementAge, { ...SETTINGS, trendKept })),
    pay2026: payOf2026(sources),
    prices2026: expected(sources, "price_growth"),
  };
  bases.set(sources, base);
  return base;
}

function remembered<K, T>(make: (key: K) => T): (key: K) => T {
  const made = new Map<K, T>();
  return (key) => {
    if (!made.has(key)) made.set(key, make(key));
    return made.get(key)!;
  };
}

/** The law with every answer kept: a run asks for the same years many times. */
export function quick<Law extends object>(law: Law): Law {
  const kept = Object.entries(law).map(([name, of]) => {
    if (typeof of !== "function") return [name, of];
    const answers = new Map<unknown, unknown>();
    return [name, (...asked: readonly unknown[]) => {
      const key = asked.length === 1 ? asked[0] : asked.join();
      if (!answers.has(key)) answers.set(key, (of as (...asked: readonly unknown[]) => unknown)(...asked));
      return answers.get(key);
    }];
  });
  return Object.fromEntries(kept) as Law;
}

/** The yearly rows from 2026 to 2070 and what stands behind them. */
export function outlook(sources: Sources, scenario: Scenario = MIDDLE, asked?: Asked): Outlook {
  const base = baseOf(sources), { start } = base, path = pathOf(sources, scenario, asked);
  const people = project(peopleIn(sources.world.history, START), path, END + 1);
  const inRun = asked && { ...asked, setting: { ...asked.setting, law: quick(lawInRun(asked.setting, lifeIn(path(START)))) } };
  const law = inRun ? lawOf(inRun.setting) : start.input.law;
  const { shares, points, joined, ownRise } = inRun ? withQuestion(base, scenario, people, inRun) : withoutQuestion(base, scenario, people);
  const workers = contributors(people, shares, PAY_BY_AGE).slice(0, YEARS.length), paying = joined && added(people, shares, joined);
  const own = { contributors: paying?.contributors ?? workers, points, ...(paying ? { workers } : {}), ...(ownRise ? { ownRise } : {}) };
  const input = { ...extended(start, people, scenario), law }, surprise = asked?.chances.pay ?? (() => 0);
  const draw: Draw | undefined = asked && ((name, year) => (name === "pay" ? surprise(year!) : 0));
  const rows = forecast({ ...start, input, own }, { pay: "report", contributors: "ours", points: "ours" }, draw);
  const growth = (year: number) => (1 + growthOfPay(start, scenario, year)) * (1 + (year > START ? surprise(year) : 0)) - 1;
  let sumOfPay = base.pay2026;
  const allPay = YEARS.map((year, i) => (i === 0 ? sumOfPay : (sumOfPay *= (1 + growth(year)) * (workers[i]! / workers[i - 1]!))));
  return { rows, people, contributors: own.contributors, points, growthOfPay: growth, allPay, path, shares, law,
    ...(paying ? { civilServants: paying.civilServants } : {}), ...(ownRise ? { ownRise } : {}) };
}

/** Net migration in the middle case, people a year. */
export const usualMigration = (year: number, { migration }: Scenario = MIDDLE): number => {
  if (migration === "ours") throw new Error("our own path of migration has ages of its own, no single number from the statistics office");
  return assumed("net migration", "all", `W${migration}`, year);
};

export const aged = (people: People, i: number, from: number, to?: number): number => sum(people.men[i]!, from, to) + sum(people.women[i]!, from, to);

// --- People ---

/** The newest count, moved on with the office's births and the migration and life expectancy of the scenario. The last row is 1 January 2071. */
export const peopleOf = (sources: Sources, scenario: Scenario): People => project(peopleIn(sources.world.history, START), pathOf(sources, scenario), END + 1);

function pathOf(sources: Sources, { migration, lives }: Scenario, asked?: Asked): PathByYear {
  const { office: officeOf, longevity: longevityFor, learned } = baseOf(sources), office = officeOf(migration === "ours" ? 2 : migration);
  const longevity = longevityFor(lives), ours = migration === "ours" ? { migration: learned.middle.migration } : {};
  const usual = (year: number): Path => ({ ...office(year), longevity, ...ours });
  if (!asked) return usual;
  const { setting: { netMigration }, chances } = asked, { deathDrift, migration: spread } = learned.spread;
  const drifted = { ...longevity, drift: -chances.longevity * deathDrift };
  return remembered((year: number): Path => {
    const { births, migration: middle } = usual(year), net = sum(middle.men) + sum(middle.women), factor = netMigration ? netMigration(year) / net : 1;
    return {
      longevity: drifted,
      births: { ...births, perWoman: births.perWoman * Math.exp(chances.births * SPREADS.birthDrift * Math.sqrt(year - START + 1)) },
      migration: bySex((sex) => middle[sex].map((n, age) => n * factor + chances.migration * spread[sex][age]!)),
    };
  });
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

// --- Work and pensions ---

type Volumes = {
  readonly shares: (year: number) => Shares;
  readonly points: number[];
  readonly joined?: ReturnType<typeof joinedBy>;
  readonly ownRise?: OwnRise;
};

/**
 * The tested method. Whoever works more or less than in the middle also earns more or less pension: the difference is added to the birth years that have not
 * retired. When pensions start does not change.
 */
function withoutQuestion({ start, profile, work }: Base, { workTrendKept, pointsGrow }: Scenario, people: People): Volumes {
  const shares = remembered(work(workTrendKept).middle), usual = work(MIDDLE.workTrendKept).middle;
  const earnedMore = lifetimeDifference(shares, usual);
  const grown: Grown = (sex, last, born) => (1 + (pointsGrow ? profile.old[sex].growth : 0)) ** (born - last);
  const own = grownProfile(profile, grown, (sex, born) => earnedMore[sex](born));
  return { shares, points: points(people, own, start.input.law, START) };
}

type Grown = (sex: "men" | "women", last: number, born: number) => number;

/** Points by birth year up to the youngest that matters: those of the last one known, times `grown`, plus `more`. */
function grownProfile(profile: Profile, grown: Grown, more: (sex: "men" | "women", born: number) => number): Profile {
  const old = bySex((sex) => {
    const { from, byBirthYear, starts } = profile.old[sex], last = from + byBirthYear.length - 1;
    const later = Array.from({ length: YOUNGEST - last }, (_, i) => last + 1 + i)
      .map((born) => byBirthYear.at(-1)! * grown(sex, last, born) + more(sex, born));
    return { from, byBirthYear: [...byBirthYear, ...later], growth: 0, starts };
  });
  return { ...profile, old };
}

/** Points that one person earns more from 2026 on than in the usual case, by birth year. A year at average pay earns one point. */
function lifetimeDifference(work: (year: number) => Shares, usual: (year: number) => Shares): BySex<(born: number) => number> {
  const years = YEARS.map((year) => ({ year, now: work(year), then: usual(year) }));
  return bySex((sex) => (born) => years.reduce((all, { year, now, then }) => {
    const age = year - born;
    return age < 15 || age > OLDEST ? all : all + (now[sex][age]! - then[sex][age]!) * PAY_BY_AGE[sex][age]!;
  }, 0));
}

/** The birth years after the last known one for which the range of points per person was measured (blocks/pensioners/README.md: 10 years ahead). */
const POINTS_MEASURED = 10;

/** With a question: later ages move work and pensions, and whoever works beyond the usual pattern has not started the pension yet. */
function withQuestion({ usualLaw, profile, work, prices2026 }: Base, scenario: Scenario, people: People, { setting, chances }: Asked): Volumes {
  const { law, moreWork, earlyDeduction } = setting, seen = work(scenario.workTrendKept), { worksOn, drawsBefore, drawsAfter } = chances;
  const ages = { usual: usualLaw, law, worksOn }, later = bySex((sex) => remembered((born: number) => longerWork(profile, ages, sex, born)));
  const usual = remembered(seen.middle), expected = remembered((year: number) => laterExits(usual(year), year, later));
  const surprised = seen.at(chances.work);
  const shares = remembered((year: number) =>
    withMore(laterExits(surprised(year), year, later), moreWork.map((more) => ({ ...more, points: more.points(year) }))));

  // A generation can hardly draw more than it has paid in, so the surprise in points per person stops growing where nothing was measured any more.
  const surprise = (last: number, born: number) => (1 + chances.points * SPREAD.growth) ** Math.min(POINTS_MEASURED, born - last);
  const own = grownProfile(profile, (sex, last, born) =>
    (1 + (scenario.pointsGrow ? profile.old[sex].growth : 0)) ** (born - last) * surprise(last, born), () => 0);
  const earned = earnedSoFar(shares, usual), lastRetired = profile.old.men.from + profile.old.men.byBirthYear.length - 1;
  const pointsPerPerson = (sex: "men" | "women", born: number, year: number) =>
    oldAgePoints(own.old[sex], born) + (born > lastRetired ? earned[sex](born, year) : 0);
  const paid = laterStarts(profile, {
    ...ages, drawsAtWork: { before: drawsBefore, after: drawsAfter }, perMonth: PER_MONTH, pointsPerPerson,
    ...(earlyDeduction ? { earlyNow: earlyDeduction } : {}),
    moreWork: (sex, age, year) => (year < START || year > END ? 0 : shares(year)[sex][age]! - expected(year)[sex][age]!),
  });
  const joined = joinedBy(setting, law, chances.selfEmployed), joinedPoints = joined && soFar((sex, year) => (age) => joined.points(sex, age, year));
  const all = joinedPoints ? withJoined(paid, profile, (sex, born, year) => joinedPoints[sex](born, year), pointsPerPerson) : paid;
  const volume = points(people, own, law, START, {}, all), { followPrices } = setting;
  const prices = (year: number) => (year > START ? chances.prices(year) : prices2026);
  const ownRise = followPrices && withPrices(followPrices, prices, volumeByStart(people, own, all, followPrices.from));
  return { shares, points: volume, ...(joined ? { joined } : {}), ...(ownRise ? { ownRise } : {}) };
}

/** On 1 July pensions in payment rise as prices did in the year before, and they never fall. */
function withPrices(
  { from, to = Infinity }: NonNullable<PensionSetting["followPrices"]>, prices: (year: number) => number, byStart: OwnRise["byStart"],
): OwnRise {
  return { from, byStart, rise: (year) => (year > to ? undefined : Math.max(0, prices(year - 1))) };
}

/** Contributors with those who have to join, and what the new civil servants among them are paid. Both as an index, all contributors of 2026 are 1. */
function added(people: People, shares: (year: number) => Shares, joined: NonNullable<ReturnType<typeof joinedBy>>) {
  const all = people.men.slice(0, YEARS.length).map((_, i) => {
    const year = START + i, now = shares(year), sums = { usual: 0, joined: 0, civil: 0 };
    for (const sex of ["men", "women"] as const) midYear(people[sex][i]!).forEach((n, age) => {
      sums.usual += n * now[sex][age]! * PAY_BY_AGE[sex][age]!;
      sums.joined += n * joined.points(sex, age, year);
      sums.civil += n * joined.civilServants(sex, age, year);
    });
    return sums;
  });
  const first = all[0]!.usual + all[0]!.joined;
  return { contributors: all.map(({ usual, joined }) => (usual + joined) / first), civilServants: all.map(({ civil }) => civil / first) };
}

type EarnedBefore = BySex<(born: number, year: number) => number>;

/** The same difference as above, but only up to the year before: nobody draws points today that will be earned tomorrow. */
function earnedSoFar(work: (year: number) => Shares, usual: (year: number) => Shares): EarnedBefore {
  return soFar((sex, year) => {
    const now = work(year)[sex], then = usual(year)[sex];
    return (age) => (now[age]! - then[age]!) * PAY_BY_AGE[sex][age]!;
  });
}

/** What somebody has earned from 2026 up to the year before, if `earned` gives it by sex and year for each age. */
function soFar(earned: (sex: "men" | "women", year: number) => (age: number) => number): EarnedBefore {
  return bySex((sex) => {
    const rows = [new Float64Array(OLDEST + 1)];
    YEARS.forEach((year, i) => {
      const added = earned(sex, year), before = rows[i]!;
      rows.push(Float64Array.from(before, (_, age) => (age === 0 ? 0 : before[age - 1]! + added(age - 1))));
    });
    return (born, year) => rows[year - START]![Math.min(OLDEST, Math.max(0, year - born))]!;
  });
}

// --- Money ---

/** The law of the setting, with the federal money that a question adds. It is paid in the year it belongs to and not carried on by the rules of the law. */
function lawOf({ law, moreFederal }: PensionSetting): PensionLaw {
  return { ...law, federalSpecial: (year) => law.federalSpecial(year) + moreFederal(year) };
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
function payOf2026(sources: Sources): number {
  const level = sources.ledger.known("gross_pay", START - 1, { place: "DE", world: TODAY });
  if (!level) throw new Error("the sum of all pay is missing");
  return level.value * (1 + expected(sources, "gross_pay_growth"));
}

/** Growth in 2026 as the government expects it. */
function expected({ ledger }: Sources, figure: "gross_pay_growth" | "price_growth"): number {
  const growth = ledger.known(figure, START, { place: "DE", world: TODAY, variant: "government" });
  if (!growth) throw new Error(`no ${figure} for ${START}`);
  return growth.value;
}
