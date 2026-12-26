// What a run means for typical lives: when the pension starts, how high it is, what is paid in over a life and what comes back. Money is in prices of 2026,
// and the two sums also in years of average pay, which need no guess about prices.
import { readFileSync } from "node:fs";
import { OLDEST } from "../../blocks/people/history.ts";
import { column, continueIndex, inPricesOf, money, priceIndex, type Current, type PriceIndex } from "../../packages/money/index.ts";
import { readTable, yearOf } from "../../packages/questions/index.ts";
import { earnedAt, grossPension, mostPoints, payFigures, typicalLives, type Earned, type TypicalLife } from "../../rules/de/pension/points.ts";
import type { PensionLaw } from "../../rules/de/pension/types.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { pensionTaxableShare, taxLaw } from "../../rules/de/tax/law.ts";
import type { Sources } from "./forecast.ts";
import { MIDDLE, PRICE_GROWTH } from "./middle.ts";
import { END, START, TODAY, type Outlook } from "./outlook.ts";
import earlyPrices from "./prices-before-1992.json" with { type: "json" };
import { usualPrices } from "./uncertain.ts";

export const PRICES_OF = 2026;
/** The last year with contribution rates and ceilings in the tax table. */
const LAW_YEAR = 2027;
/** The last year with a final average pay. */
const LAST_PAY = START - 1;
/** Everybody born in 2010 has died by then. */
const LAST = 2130, OLDEST_PENSIONER = 119;
const PER_MONTH = { currency: "EUR", prices: "current", kind: "per month", scope: "per person", place: "DE" } as const;
const PER_YEAR = { ...PER_MONTH, kind: "per year" } as const;

export type Living = {
  /** Age in years at which the pension starts: the regular age of the law in this run. */
  readonly start: number;
  /** First pension, euros a month. */
  readonly gross: number;
  /** After health and care contributions and tax. */
  readonly net: number;
  /** Employee and employer together, over the whole life. */
  readonly paidIn: number;
  readonly paidInYears: number;
  /** All old-age pensions, gross, on average over how long people live who reach the pension age. */
  readonly back: number;
  readonly backYears: number;
};

/** Years from `from` on; index 0 is that year. */
type Series = { readonly from: number; readonly values: readonly number[] };
export type Past = { readonly prices: PriceIndex<"consumer prices", "DE">; readonly rates: ReadonlyMap<number, number> };

/** Prices from 1986 to 2026, and the contribution rate of every year until 2026, averaged over its months. */
export function readPast({ ledger }: Sources): Past {
  const early = Object.entries(earlyPrices.byYear).map(([year, growth]) => [Number(year), growth] as const), first = early[0]![0], last = early.at(-1)![0];
  const later = span(last + 1, LAST_PAY).map((year) => {
    const known = ledger.known("price_growth", year, { place: "DE", world: TODAY });
    if (!known) throw new Error(`no growth of prices for ${year}`);
    return known.value;
  });
  const prices = priceIndex("consumer prices", "DE", first, [...early.map(([, growth]) => growth), ...later, usualPrices(ledger, START)]);

  const table = readTable(readFileSync(new URL("../../timeline/rates/DE-pensions.csv", import.meta.url), "utf8"));
  const steps = table.filter(({ lever }) => lever === "pension_contribution_rate").map(({ starts, value }) => ({ starts: starts!, value: Number(value) }))
    .toSorted((a, b) => (a.starts < b.starts ? -1 : 1));
  const inMonth = (year: number, month: number) => steps.findLast(({ starts }) => starts <= `${year}-${String(month).padStart(2, "0")}-01`)!.value;
  const inYear = (year: number) => span(1, 12).reduce((all, month) => all + inMonth(year, month), 0) / 12;
  const rates = new Map(span(yearOf(steps[0]!.starts) + 1, START).map((year) => [year, inYear(year)]));
  return { prices, rates };
}

/** The money side of one run by year, carried on after its last year: the level and the rate stay, pay and prices grow as in the middle case. */
export type Times = {
  readonly prices: PriceIndex<"consumer prices", "DE">;
  readonly pay: (year: number) => number;
  readonly rate: (year: number) => number;
  /** Pension value of 1 July, and the average of the year. */
  readonly value: (year: number) => number;
  readonly averageValue: (year: number) => number;
  /** What one point pays on average in the year `first` in which a pension starts and in each year after it. */
  readonly paid: (first: number, years: number) => number[];
};

export function timesOf({ rows, growthOfPay, ownRise }: Outlook, inflation: (year: number) => number, past: Past): Times {
  const later = span(START + 1, LAST), pay: number[] = [payFigures(LAST_PAY).averagePay];
  for (const year of span(START, LAST)) pay.push(pay.at(-1)! * (1 + (year > END ? MIDDLE.payGrowth : growthOfPay(year))));
  const payOf = (year: number) => (year < START ? payFigures(year).averagePay : pay[year - LAST_PAY]!);
  const row = (year: number) => rows[Math.min(year, END) - START]!;
  const value = (year: number) => (row(year).value * payOf(year)) / payOf(Math.min(year, END));
  const averageValue = (year: number) => (value(year - 1) + value(year)) / 2;
  /** Pensions in payment rise with the pension value unless a question gives them a way of their own. */
  const rise = (year: number) => 1 + (ownRise && year > END ? PRICE_GROWTH : ownRise?.rise(year) ?? value(year) / value(year - 1) - 1);
  const ownWay = (first: number, years: number) => {
    let worth = value(first);
    return span(first, first + years - 1).map((year, i) => (i === 0 ? averageValue(year) : (worth + (worth *= rise(year))) / 2));
  };
  return {
    prices: continueIndex(past.prices, START + 1, later.map((year) => (year > END ? PRICE_GROWTH : inflation(year)))),
    pay: payOf,
    rate: (year) => (year <= START ? past.rates.get(year)! : row(year).accounts.rate),
    value,
    averageValue,
    paid: (first, years) => (ownRise ? ownWay(first, years) : span(first, first + years - 1).map(averageValue)),
  };
}

const span = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** Money of one year in prices of 2026, euros a month for one person unless the label says something else. */
export const today = (euros: number, year: number, { prices }: Times, label: Current & { readonly place: "DE" } = PER_MONTH): number =>
  inPricesOf(money(euros, label, year), PRICES_OF, prices).amount;

/** Working life up to the regular age of the law in this run. Whoever has to work longer goes on with the last pay. */
function until(life: TypicalLife, law: PensionLaw): { readonly life: TypicalLife; readonly earned: Earned } {
  const regular = law.retirementAge(life.birthYear), years = Math.ceil((regular - life.workFrom) / 12);
  const ages = { earliest: law.earliestAge("men", life.birthYear), after45Years: Math.min(law.longInsuredAge(life.birthYear), regular), regular };
  const longer: TypicalLife = { ...life, ages, pay: span(0, years - 1).map((i) => life.pay[i] ?? life.pay.at(-1)!) };
  return { life: longer, earned: earnedAt(longer, regular, ages) };
}

/** The sixteen typical lives of the law. What they earn in points depends on the ages alone, so it is worked out once for each age. */
export const LIVES: readonly TypicalLife[] = typicalLives();
const earnedBefore = new Map<string, ReturnType<typeof until>>();

export function livingOf(which: TypicalLife, law: PensionLaw, { path }: Outlook, times: Times): Living {
  const { birthYear } = which, regular = law.retirementAge(birthYear), key = [which.name, birthYear, regular].join();
  const { life, earned } = earnedBefore.get(key) ?? until(which, law);
  earnedBefore.set(key, { life, earned });
  if (earned.factor === undefined) throw new Error(`${life.name}, born ${birthYear}: no pension at ${regular / 12}`);

  const starts = birthYear + regular / 12, first = Math.floor(starts), points = earned.total * earned.factor;
  /** A pension that starts before 1 July gets the value of the year before. */
  const year = starts - first < 0.5 ? first - 1 : first, gross = grossPension(earned.total, earned.factor, times.value(year));
  const paid = sums(paidByYear(life, regular, times), times);
  const alive = aliveByYear(path, birthYear, starts), perPoint = times.paid(first, alive.length);
  const back = alive.map((share, i) => 12 * points * perPoint[i]! * share);
  const got = sums({ from: first, values: back }, times);
  return {
    start: regular / 12, gross: today(gross, year, times), net: today(netOf(life, earned, 12 * gross, year, first, times) / 12, year, times),
    paidIn: paid.euros, paidInYears: paid.years, back: got.euros, backYears: got.years,
  };
}

/** Contributions of employee and employer. Pay above the ceiling costs nothing and earns nothing. */
function paidByYear({ birthYear, workFrom, pay }: TypicalLife, until: number, { pay: averagePay, rate }: Times): Series {
  const from = birthYear + workFrom / 12;
  return { from, values: pay.map((relative, i) => {
    const year = from + i, share = Math.min(1, (until - workFrom) / 12 - i);
    return Math.min(relative, mostPoints(year)) * averagePay(year) * rate(year) * share;
  }) };
}

function sums({ from, values }: Series, { prices, pay }: Times): { readonly euros: number; readonly years: number } {
  const real = inPricesOf(column(values, PER_YEAR, from), PRICES_OF, prices).values;
  return { euros: real.reduce((all, x) => all + x, 0), years: values.reduce((all, x, i) => all + x / pay(from + i), 0) };
}

/** Years on a pension in each calendar year, on average over men and women who are alive when it starts. After 2070 death rates stand still. */
function aliveByYear(path: Outlook["path"], birthYear: number, starts: number): number[] {
  const first = Math.floor(starts), { longevity: { rates, fall, drift, year: known } } = path(END);
  const alive = { men: 1, women: 1 };
  return span(first, birthYear + OLDEST_PENSIONER).map((year, i) => {
    const age = Math.min(OLDEST, year - birthYear), ahead = Math.min(year, END) - known, time = i === 0 ? first + 1 - starts : 1;
    return (["men", "women"] as const).reduce((all, sex) => {
      const rate = rates[sex][age]! * Math.exp(drift * Math.sqrt(ahead) - fall[sex][age]! * ahead), before = alive[sex];
      alive[sex] *= Math.exp(-rate * time);
      return all + (before - alive[sex]) / rate / 2;
    }, 0);
  });
}

const LAW = taxLaw(LAW_YEAR);

/** As in views/pension-lives.ts: allowances, brackets and ceilings grow with average pay, and the supplement for long service is free of tax. */
function netOf(life: TypicalLife, { total, points }: Earned, pension: number, year: number, firstYear: number, { pay, rate }: Times): number {
  const grown = pay(year) / pay(LAW_YEAR), taxed = pensionTaxableShare(firstYear) * (1 - points.longService / total);
  const person: Person = { salary: 0, pension: pension / grown, pensionTaxableShare: taxed, childless: life.births.length === 0, age: year - life.birthYear };
  return grown * householdTaxes({ ...LAW, pensionRate: rate(year) }, [person]).takeHome;
}
