// Paired-run policy reform calculator for Germany's statutory pension system (2026 to 2050).
// Every reform runs against today's law on the exact same uncertainty draws via packages/runner `pair()`, showing both independent and linked 80% ranges,
// rank-based sensitivity (`ranks()`), interaction terms when combining levers, and real-euro household impacts via packages/money.
import { bySex, OLDEST, peopleIn, sum, type Ages, type BySex } from "../../blocks/people/history.ts";
import { learn } from "../../blocks/people/learn.ts";
import { project, type Path } from "../../blocks/people/project.ts";
import type { People } from "../../blocks/people/types.ts";
import type { LoopPath, LoopVolumes } from "../../blocks/pension-money/index.ts";
import { points, type Profile } from "../../blocks/pensioners/points.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { rates, SETTINGS as WORK_SETTINGS, type Shares } from "../../blocks/work/rates.ts";
import { inPricesOf, money, priceIndex, subtract, type PriceIndex } from "../../packages/money/index.ts";
import { columnName, draws, pair, rangeOf, ranks, type Draw, type Range, type Themes } from "../../packages/runner/index.ts";
import { grossPension, payFigures } from "../../rules/de/pension/points.ts";
import type { PensionLaw } from "../../rules/de/pension/types.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { pensionTaxableShare, taxLaw } from "../../rules/de/tax/law.ts";
import { forecast, startAt, type Sources, type Start } from "./forecast.ts";
import { officePath } from "./people.ts";
import { quick } from "./outlook.ts";
import { profileAt } from "./pensioners.ts";
import { history as workSeen, payOf } from "./work.ts";

export const START = 2026, END = 2050, REPORTED = [2040, 2050] as const;
const PRINTED = 2040, PRICES_OF = 2026, LAW_YEAR = 2027, INFLATION = 0.02, BASE_PAY_GROWTH = 0.03, TODAY_DATE = "2026-12-25";
const PAY_BY_AGE = payOf(2003), TAX_2027 = taxLaw(LAW_YEAR);
const STANDARD_POINTS = 45;
const EUROS_A_MONTH = { currency: "EUR", prices: "current", kind: "per month", scope: "per person", place: "DE" } as const;

export type Reform = {
  /** Keep a guaranteed pension level permanently from 2032 on (with § 291b federal refund). */
  readonly floorPermanent?: number;
  /** Raise regular and long-insured retirement ages by `stepMonths` per cohort from 1965, capped at `maxMonths` extra. */
  readonly retirementAge?: { readonly stepMonths: number; readonly maxMonths: number };
  /** Cap the contribution rate from 2027 on (§ 287 (1)-(2): federal guarantee subsidy covers reserve shortfalls). */
  readonly rateCap?: number;
  /** Extra net migrants a year from 2027 on, distributed by the official age/sex profile. */
  readonly extraMigration?: number;
  /** Yearly decay of older workers' participation trend (default 0.95; higher keeps participation rising longer). */
  readonly workTrendKept?: number;
};

export const TODAY: Reform = {};

export const REFORMS: Readonly<Record<string, Reform>> = {
  "Keep 48% floor permanently (§ 291b)": { floorPermanent: 0.48 },
  "Retirement age to 69 (+1 mo/cohort from 1965)": { retirementAge: { stepMonths: 1, maxMonths: 24 } },
  "Cap contribution rate at 20% (§ 287 (2))": { rateCap: 0.2 },
  "Older workers work longer (trend 0.98)": { workTrendKept: 0.98 },
  "100,000 more net migrants a year": { extraMigration: 100_000 },
  "Combined: 48% floor + retirement age to 69": { floorPermanent: 0.48, retirementAge: { stepMonths: 1, maxMonths: 24 } },
};

export const UNCERTAIN: Readonly<Record<string, Range>> = {
  migration: { low: -100_000, middle: 0, high: 100_000, min: -250_000, max: 600_000 },
  longevity: { low: -1, middle: 0, high: 1, min: -3, max: 3 },
  work: { low: -1, middle: 0, high: 1, min: -3, max: 3 },
  points: { low: -1, middle: 0, high: 1, min: -3, max: 3 },
  payGrowth: { low: -0.01, middle: 0, high: 0.01, min: -0.025, max: 0.03 },
};

/** Everything that puts more pressure on pension finances moves together when `together: true`. */
export const THEMES: Themes = {
  "pension pressure": { migration: -1, longevity: 1, work: -1, points: 1, payGrowth: -1 },
};

export type Metric = "rate" | "level" | "federal" | "workerNet" | "pensionerNet";
const METRICS: readonly Metric[] = ["rate", "level", "federal", "workerNet", "pensionerNet"];

export type MetricDiff = {
  readonly apart: Range;
  readonly together: Range;
  readonly driver: string;
};

export type ReformResult = {
  readonly reform: Reform;
  readonly byYear: Readonly<Record<number, Readonly<Record<Metric, MetricDiff>>>>;
  /** Exact deterministic middle difference in 2026 euros/month, computed with packages/money `subtract`. */
  readonly middleEuros: Readonly<Record<number, { readonly workerNet: number; readonly pensionerNet: number }>>;
};

export type Options = { readonly n?: number; readonly seed?: number };

export function evaluateReform(sources: Sources, reform: Reform, { n = 120, seed = 20261226 }: Options = {}): ReformResult {
  const ctx = prepared(sources);
  const apartDraws = draws(UNCERTAIN, { seed, n, together: false, themes: THEMES });
  const togetherDraws = draws(UNCERTAIN, { seed, n, together: true, themes: THEMES });
  const apart = pair(ctx.model, TODAY, reform, apartDraws);
  const together = pair(ctx.model, TODAY, reform, togetherDraws);
  const byYear = Object.fromEntries(REPORTED.map((year) => [
    year,
    Object.fromEntries(METRICS.map((metric) => {
      const key = columnName(metric, year);
      const changeApart = apart[key]!.change, changeTogether = together[key]!.change;
      const top = ranks(apartDraws, changeApart)[0];
      return [metric, { apart: rangeOf(changeApart), together: rangeOf(changeTogether), driver: top && Math.abs(top.link) > 0.05 ? top.name : "none" }];
    })),
  ])) as ReformResult["byYear"];
  return { reform, byYear, middleEuros: middleEuroDiffs(ctx, reform) };
}

/** Evaluates a reform's deterministic middle and compares it with the sum of its parts: interaction = combined - sum(parts). */
export function interactionOf(
  sources: Sources,
  combined: Reform,
  parts: readonly Reform[],
  year: number,
): Readonly<Record<Metric, { readonly combined: number; readonly sumOfParts: number; readonly interaction: number }>> {
  const ctx = prepared(sources), zero: Draw = () => 0;
  const base = ctx.model(TODAY, zero), together = ctx.model(combined, zero), singles = parts.map((part) => ctx.model(part, zero));
  return Object.fromEntries(METRICS.map((metric) => {
    const key = columnName(metric, year);
    const diff = together[key]! - base[key]!;
    const sumOfParts = singles.reduce((all, row) => all + (row[key]! - base[key]!), 0);
    return [metric, { combined: diff, sumOfParts, interaction: diff - sumOfParts }];
  })) as Readonly<Record<Metric, { readonly combined: number; readonly sumOfParts: number; readonly interaction: number }>>;
}

type Context = {
  readonly start: Start;
  readonly longPath: LoopPath;
  readonly longVolumes: LoopVolumes;
  readonly basePeople: People;
  readonly deathDrift: number;
  readonly officePaths: readonly Path[];
  readonly movers: BySex<Ages>;
  readonly baseProfile: Profile;
  readonly baseWorkMiddle: (year: number) => Shares;
  readonly pay2026: number;
  readonly avgPay2025: number;
  readonly avgPay2027: number;
  readonly cpi: PriceIndex<"consumer prices", "DE">;
  readonly model: (reform: Reform, draw: Draw) => Readonly<Record<string, number>>;
};

const CACHE = new WeakMap<Sources, Context>();

function prepared(sources: Sources): Context {
  let ctx = CACHE.get(sources);
  if (ctx) return ctx;
  const start = startAt(START, sources), { history } = sources.world;
  const officeByYear = officePath(history, 2), learned = learn(history, START);
  const officePaths = Array.from({ length: END - START + 1 }, (_, i) => officeByYear(START + i));
  const movers = migrationShares(officePaths[0]!.migration);
  const baseWorkMiddle = rates(workSeen, START - 1, start.input.law.retirementAge, WORK_SETTINGS).middle;
  const { path, volumes } = start.input, first = path.from, more = END - PRINTED;
  const avgPay2025 = payFigures(first).averagePay;
  const avgPay2027 = avgPay2025 * (1 + path.pay[1]!) * (1 + path.pay[2]!);
  const cpi = priceIndex("consumer prices", "DE", PRICES_OF + 1, Array.from({ length: END - PRICES_OF }, () => INFLATION));
  const base: Omit<Context, "model"> = {
    start,
    longPath: longer(path, more),
    longVolumes: longer(volumes, more),
    basePeople: peopleIn(history, START),
    deathDrift: learned.spread.deathDrift,
    officePaths,
    movers,
    baseProfile: profileAt(sources.world, START - 1),
    baseWorkMiddle,
    pay2026: payOf2026(sources),
    avgPay2025,
    avgPay2027,
    cpi,
  };
  ctx = { ...base, model: makeModel(base) };
  CACHE.set(sources, ctx);
  return ctx;
}

type CachedVolumes = { readonly contributors: readonly number[]; readonly points: readonly number[]; readonly childrenUnder3: readonly number[] };

function makeModel(ctx: Omit<Context, "model">): (reform: Reform, draw: Draw) => Readonly<Record<string, number>> {
  const peopleCache = new Map<string, People>();
  const volumesCache = new Map<string, CachedVolumes>();
  const lawCache = new Map<string, PensionLaw>();
  const workCache = new Map<string, ReturnType<typeof rates>>();
  const profileCache = new Map<string, Profile>();
  const runCache = new Map<string, Readonly<Record<string, number>>>();

  const lawFor = (reform: Reform): PensionLaw => {
    const key = JSON.stringify({ f: reform.floorPermanent, r: reform.retirementAge, c: reform.rateCap });
    let cached = lawCache.get(key);
    if (!cached) lawCache.set(key, (cached = quick(reformLaw(ctx.start.input.law, reform))));
    return cached;
  };

  const workFor = (reform: Reform, law: PensionLaw) => {
    const key = JSON.stringify({ r: reform.retirementAge, w: reform.workTrendKept });
    let cached = workCache.get(key);
    if (!cached) {
      const settings = { ...WORK_SETTINGS, trendKept: reform.workTrendKept ?? WORK_SETTINGS.trendKept };
      workCache.set(key, (cached = rates(workSeen, START - 1, law.retirementAge, settings)));
    }
    return cached;
  };

  const profileFor = (reform: Reform, workMiddle: (year: number) => Shares): Profile => {
    const key = JSON.stringify({ r: reform.retirementAge, w: reform.workTrendKept });
    let cached = profileCache.get(key);
    if (!cached) profileCache.set(key, (cached = adjustedProfile(ctx.baseProfile, workMiddle, ctx.baseWorkMiddle)));
    return cached;
  };

  return (reform, draw) => {
    const migration = draw("migration") + (reform.extraMigration ?? 0), longevity = draw("longevity");
    const workPos = draw("work"), pointsPos = draw("points"), payShift = draw("payGrowth");
    const rKey = `${JSON.stringify(reform)}|${migration}|${longevity}|${workPos}|${pointsPos}|${payShift}`;
    const hit = runCache.get(rKey);
    if (hit) return hit;

    const pKey = `${migration}|${longevity}`;
    let people = peopleCache.get(pKey);
    if (!people) {
      people = project(ctx.basePeople, (year) => {
        const base = ctx.officePaths[year - START]!;
        const extra = year >= START + 1 ? migration : 0;
        return {
          ...base,
          longevity: { ...base.longevity, drift: -longevity * ctx.deathDrift },
          migration: bySex((sex) => base.migration[sex].map((n, age) => n + extra * ctx.movers[sex][age]!)),
        };
      }, END + 1);
      peopleCache.set(pKey, people);
    }

    const law = lawFor(reform), workOutlook = workFor(reform, law);
    const vKey = `${pKey}|${workPos}|${pointsPos}|${JSON.stringify({ r: reform.retirementAge, w: reform.workTrendKept })}`;
    let volumes = volumesCache.get(vKey);
    if (!volumes) {
      const workAt = workOutlook.at(workPos), profile = profileFor(reform, workOutlook.middle);
      const children = (year: number) => aged(people, year - START, 0, 3);
      volumes = {
        contributors: contributors(people, workAt, PAY_BY_AGE).slice(0, END - START + 1),
        points: points(people, profile, law, START, { pointsPerPerson: pointsPos }),
        childrenUnder3: ctx.longVolumes.childrenUnder3.map((x, i) => (START + i <= PRINTED ? x : (x * children(START + i)) / children(PRINTED))),
      };
      volumesCache.set(vKey, volumes);
    }

    const rows = runReform(ctx, law, volumes, payShift);
    const out: Record<string, number> = {};
    for (const year of REPORTED) {
      const row = rows[year - START]!;
      out[columnName("rate", year)] = row.rate;
      out[columnName("level", year)] = row.level;
      out[columnName("federal", year)] = row.federal;
      out[columnName("workerNet", year)] = realEuros(ctx, row.workerNetNominal, year);
      out[columnName("pensionerNet", year)] = realEuros(ctx, row.pensionerNetNominal, year);
    }
    runCache.set(rKey, out);
    return out;
  };
}

type SimRow = {
  readonly rate: number;
  readonly level: number;
  readonly federal: number;
  readonly workerNetNominal: number;
  readonly pensionerNetNominal: number;
};

function runReform(
  ctx: Omit<Context, "model">,
  law: PensionLaw,
  volumes: { readonly contributors: readonly number[]; readonly points: readonly number[]; readonly childrenUnder3: readonly number[] },
  payShift: number,
): SimRow[] {
  const { start, longPath, longVolumes } = ctx, { path } = start.input;
  const payGrowthOf = (year: number) => (year > 2030 ? BASE_PAY_GROWTH + payShift : path.pay[year - path.from]!);
  const pay = longPath.pay.map((_, i) => (path.from + i <= START ? path.pay[i]! : payGrowthOf(path.from + i)));
  const withPay = (row: readonly number[]) => row.map((x, i) => (path.from + i > PRINTED ? pay[i]! : ((1 + x) * (1 + pay[i]!)) / (1 + path.pay[i]!) - 1));
  const newPath: LoopPath = { ...longPath, pay, insuredPay: withPay(longPath.insuredPay), valueAddedTax: withPay(longPath.valueAddedTax) };
  const input = { ...start.input, law, path: newPath, volumes: { ...longVolumes, childrenUnder3: volumes.childrenUnder3 }, to: END };
  const own = { contributors: volumes.contributors, points: volumes.points };
  const rows = forecast({ ...start, input, own }, { pay: "report", contributors: "ours", points: "ours" });

  let allPay = ctx.pay2026, avgPay = ctx.avgPay2025 * (1 + path.pay[1]!);
  return rows.map(({ year, accounts, level, value }, i) => {
    if (i > 0) {
      const growth = payGrowthOf(year);
      allPay *= (1 + growth) * (own.contributors[i]! / own.contributors[i - 1]!);
      avgPay *= 1 + growth;
    }
    const { federalGeneral, federalAdditional, federalRaised, floorRefund, mothersRefund } = accounts.income;
    const federal = (federalGeneral + federalAdditional + federalRaised + floorRefund + mothersRefund) / allPay;
    const workerNetNominal = takeHomeMonthly(avgPay, 0, 0, accounts.rate, avgPay, ctx.avgPay2027);
    const gross = grossPension(STANDARD_POINTS, 1, value);
    const pensionerNetNominal = takeHomeMonthly(0, 12 * gross, pensionTaxableShare(year), accounts.rate, avgPay, ctx.avgPay2027);
    return { rate: accounts.rate, level, federal, workerNetNominal, pensionerNetNominal };
  });
}

function realEuros(ctx: Omit<Context, "model">, nominal: number, year: number): number {
  return inPricesOf(money(nominal, EUROS_A_MONTH, year), PRICES_OF, ctx.cpi).amount;
}

function middleEuroDiffs(ctx: Context, reform: Reform): ReformResult["middleEuros"] {
  const runOnce = (r: Reform) => {
    const law = quick(reformLaw(ctx.start.input.law, r));
    const people = project(ctx.basePeople, (year) => {
      const base = ctx.officePaths[year - START]!, extra = year >= START + 1 ? (r.extraMigration ?? 0) : 0;
      return { ...base, migration: bySex((sex) => base.migration[sex].map((n, age) => n + extra * ctx.movers[sex][age]!)) };
    }, END + 1);
    const settings = { ...WORK_SETTINGS, trendKept: r.workTrendKept ?? WORK_SETTINGS.trendKept };
    const work = rates(workSeen, START - 1, law.retirementAge, settings).middle;
    const profile = adjustedProfile(ctx.baseProfile, work, ctx.baseWorkMiddle);
    const children = (year: number) => aged(people, year - START, 0, 3);
    const volumes = {
      contributors: contributors(people, work, PAY_BY_AGE).slice(0, END - START + 1),
      points: points(people, profile, law, START),
      childrenUnder3: ctx.longVolumes.childrenUnder3.map((x, i) => (START + i <= PRINTED ? x : (x * children(START + i)) / children(PRINTED))),
    };
    return runReform(ctx, law, volumes, 0);
  };
  const before = runOnce(TODAY), after = runOnce(reform);
  const diffReal = (a: number, b: number, year: number): number =>
    subtract(inPricesOf(money(a, EUROS_A_MONTH, year), PRICES_OF, ctx.cpi), inPricesOf(money(b, EUROS_A_MONTH, year), PRICES_OF, ctx.cpi)).amount;
  return Object.fromEntries(REPORTED.map((year) => {
    const b = before[year - START]!, a = after[year - START]!;
    return [year, {
      workerNet: diffReal(a.workerNetNominal, b.workerNetNominal, year),
      pensionerNet: diffReal(a.pensionerNetNominal, b.pensionerNetNominal, year),
    }];
  }));
}

/** Net monthly income in nominal euros: tax brackets and ceilings scale with average pay from 2027 on. */
function takeHomeMonthly(salary: number, pension: number, taxableShare: number, pensionRate: number, avgPay: number, avgPay2027: number): number {
  const grown = avgPay / avgPay2027, law = { ...TAX_2027, pensionRate };
  const person: Person = { salary: salary / grown, pension: pension / grown, pensionTaxableShare: taxableShare, childless: true, age: 40 };
  return (grown * householdTaxes(law, [person]).takeHome) / 12;
}

/** Applies statutory levers to today's PensionLaw without mutating it. */
export function reformLaw(base: PensionLaw, reform: Reform): PensionLaw {
  const shiftFor = (born: number): number => {
    if (!reform.retirementAge || born < 1965) return 0;
    return Math.min(reform.retirementAge.maxMonths, (born - 1964) * reform.retirementAge.stepMonths);
  };
  const retirementAge = (born: number) => base.retirementAge(born) + shiftFor(born);
  const longInsuredAge = (born: number) => base.longInsuredAge(born) + shiftFor(born);
  const earliestAge = (sex: "men" | "women", born: number) => Math.max(base.earliestAge(sex, born), retirementAge(born) - 48);
  return {
    ...base,
    floorLevel: (year) => (reform.floorPermanent !== undefined && year >= 2032 ? reform.floorPermanent : base.floorLevel(year)),
    rateLimits: (year) => {
      const limits = base.rateLimits(year);
      if (reform.rateCap === undefined || year < START + 1) return limits;
      return { ...limits, highest: limits.highest === undefined ? reform.rateCap : Math.min(limits.highest, reform.rateCap) };
    },
    retirementAge,
    longInsuredAge,
    earliestAge,
  };
}

/** Adjusts cohort old-age points for extra/fewer years worked under a reform (a year at average pay earns one point). */
function adjustedProfile(profile: Profile, work: (year: number) => Shares, usual: (year: number) => Shares): Profile {
  const years = Array.from({ length: END - START + 1 }, (_, i) => START + i).map((year) => ({ year, now: work(year), then: usual(year) }));
  const diff = bySex((sex) => (born: number) => years.reduce((all, { year, now, then }) => {
    const age = year - born;
    return age < 15 || age > OLDEST ? all : all + (now[sex][age]! - then[sex][age]!) * PAY_BY_AGE[sex][age]!;
  }, 0));
  const youngest = END - 60;
  const old = bySex((sex) => {
    const { from, byBirthYear, growth, starts } = profile.old[sex], last = from + byBirthYear.length - 1;
    const later = Array.from({ length: Math.max(0, youngest - last) }, (_, i) =>
      byBirthYear.at(-1)! * (1 + growth) ** (i + 1) + diff[sex](last + 1 + i));
    return { from, byBirthYear: [...byBirthYear, ...later], growth: 0, starts };
  });
  return { ...profile, old };
}

function migrationShares(net: BySex<Ages>): BySex<Ages> {
  const total = sum(net.men) + sum(net.women);
  return bySex((sex) => net[sex].map((n) => n / total));
}

const aged = (people: People, i: number, from: number, to?: number): number => sum(people.men[i]!, from, to) + sum(people.women[i]!, from, to);

function longer<T extends object>(group: T, years: number): T {
  const more = (x: unknown): unknown => {
    if (Array.isArray(x)) return [...x, ...Array<unknown>(years).fill(x.at(-1))];
    return typeof x === "object" && x !== null ? longer(x, years) : x;
  };
  return Object.fromEntries(Object.entries(group).map(([name, x]) => [name, more(x)])) as T;
}

function payOf2026({ ledger }: Sources): number {
  const level = ledger.known("gross_pay", START - 1, { place: "DE", world: TODAY_DATE });
  const growth = ledger.known("gross_pay_growth", START, { place: "DE", world: TODAY_DATE, variant: "government" });
  if (!level || !growth) throw new Error("the sum of all pay is missing");
  return level.value * (1 + growth.value);
}
