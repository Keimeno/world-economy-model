// One economy for all countries, so that only the rules differ (views/COUNTRIES.md says why each part is as it is):
// - Pay: what a full-time worker earned on average in 2024 (OECD), in the money of the country. Its past growth is the country's own, because the limits and
//   indexes in its law moved with it. From 2026 on pay grows 1.25% above prices everywhere.
// - Prices: the country's own until 2025, then 2% a year. Savings earn 2.5% above prices after costs in every year.
// - All three rates are the OECD's (Pensions at a Glance 2025, page 162).
// - Length of life: that of Germany everywhere, as in the forecast of the pension value.
import { openSources } from "../../cases/de/forecast.ts";
import { END, outlook, START } from "../../cases/de/outlook.ts";
import { oecdFigure } from "../../cases/nl/country.ts";
import { yearsToLive as tableOf } from "../../cases/se/economy.ts";
import type { Path } from "../../blocks/people/project.ts";
import type { Economy } from "../../packages/lives/index.ts";
import figures from "./figures.json" with { type: "json" };

export type Place = keyof typeof figures.wages.byPlace;
export const PLACES = Object.keys(figures.wages.byPlace) as Place[];

/** What the OECD takes for every country (Pensions at a Glance 2025, page 162). */
export const everywhere = (figure: string): number => oecdFigure(figure, "all-countries", "2024", "OECD");

/** The year of the OECD's average pay, and the last one with known wages and prices. */
const PAY_YEAR = 2024, KNOWN = START - 1;

/** What a run can change to see how much hangs on it: growth above prices a year, and how fast death rates fall after today (1: as in the middle case). */
export type Changes = { readonly realPay?: number; readonly realReturn?: number; readonly pace?: number };

type Lives = { readonly path: Path; readonly yearsToLive: (pace: number) => Economy["yearsToLive"] };
let known: Lives | undefined;

/** How long people in Germany live in the middle case, worked out once. Death rates stand still after 2070, as in cases/de/typical-lives.ts. */
export function germanLives(): Lives {
  if (known) return known;
  const sources = openSources(), path = outlook(sources).path(END), made = new Map<number, Economy["yearsToLive"]>();
  const yearsToLive = (pace: number): Economy["yearsToLive"] => {
    if (!made.has(pace)) made.set(pace, betweenBirthdays(tableOf(pace, { history: sources.world.history, path })));
    return made.get(pace)!;
  };
  return (known = { path, yearsToLive });
}

/** Between two birthdays the years to live fall evenly. */
const betweenBirthdays = (whole: Economy["yearsToLive"]): Economy["yearsToLive"] => (age, year) => {
  const from = Math.floor(age), at = Math.min(year, END), low = whole(from, at);
  return age === from ? low : low + (whole(from + 1, at) - low) * (age - from);
};

/** The pace at which people of 65 have so many years to live in a year. */
export function paceFor(years: number, year: number): number {
  let [slow, fast] = [0, 3];
  for (let step = 0; step < 15; step += 1) {
    const pace = (slow + fast) / 2;
    if (germanLives().yearsToLive(pace)(65, year) < years) slow = pace;
    else fast = pace;
  }
  return fast;
}

type Row = { readonly from: number; readonly values: readonly number[] };

/** A level from yearly growth, with 1 in the year `base`. */
function levels(base: number, growth: (year: number) => number): (year: number) => number {
  const made = new Map([[base, 1]]);
  return (year) => {
    let last = base, step = Math.sign(year - base);
    while (!made.has(year)) {
      const next = last + step;
      if (!made.has(next)) made.set(next, step > 0 ? made.get(last)! * (1 + growth(next)) : made.get(last)! / (1 + growth(last)));
      last = next;
    }
    return made.get(year)!;
  };
}

export function commonEconomy(place: Place, changes: Changes = {}): Economy {
  const { realPay = everywhere("assumption_real_pay_growth"), realReturn = everywhere("assumption_real_return"), pace = 1 } = changes;
  const wages: Row = figures.wages.byPlace[place], past = figures.inflation.byPlace[place];
  const later = everywhere("assumption_price_growth");
  const inflation = (year: number): number => (year > KNOWN ? later : past.percent[Math.max(0, year - past.from)]! / 100);
  /** Wages are known from 1990 or 1991 on. Before that they are taken to have grown as much above prices as they will later. */
  const growth = (year: number): number => {
    const before = wages.values[year - 1 - wages.from], now = wages.values[year - wages.from];
    return before !== undefined && now !== undefined ? now / before - 1 : (1 + inflation(year)) * (1 + realPay) - 1;
  };
  const pay = levels(PAY_YEAR, growth), level = oecdFigure("average_pay", "average-worker", `${PAY_YEAR}`, place);
  return {
    averagePay: (year) => level * pay(year),
    prices: levels(PAY_YEAR, inflation),
    savingsReturn: (year) => (1 + inflation(year)) * (1 + realReturn) - 1,
    yearsToLive: germanLives().yearsToLive(pace),
  };
}
