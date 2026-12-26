// What comes back over a life: how pensions in payment rise by the law of each country, and how many people are still alive to draw them.
import { deathRates } from "../../blocks/people/project.ts";
import { averageOfLaw, country as germanLaw } from "../../cases/de/country.ts";
import { END } from "../../cases/de/outlook.ts";
import type { Economy, Pension } from "../../packages/lives/index.ts";
import { amountsOf, supplementLeft } from "../../rules/dk/pension/public.ts";
import { LAW as DANISH } from "../../rules/dk/pension/law.ts";
import { LAW as FRENCH, pointValue } from "../../rules/fr/pension/law.ts";
import { payoutGrowth, rule as swedish } from "../../rules/se/pension/law.ts";
import { germanLives, type Place } from "./economy.ts";

/** Everybody has died by then. */
const OLDEST = 119, TABLE_ENDS = 100;

/** A month on average over a year, by scheme, for somebody whose pension began with `pension` in the year `first`. */
type Later = (pension: Pension, first: number, year: number, economy: Economy) => Readonly<Record<string, number>>;

const times = (parts: Pension["parts"], factorOf: (part: string) => number): Record<string, number> =>
  Object.fromEntries(Object.entries(parts).map(([part, amount]) => [part, amount * factorOf(part)]));
const withPrices = (first: number, year: number, { prices }: Economy): number => prices(year) / prices(first);
const withPay = (first: number, year: number, { averagePay }: Economy): number => averagePay(year) / averagePay(first);

/** All pensions follow the pension value of 1 July, so a year is half at the old one and half at the new one. */
const inGermany: Later = ({ startAge, parts }, first, year, economy) => {
  const value = (y: number): number => germanLaw.pointOfPay(y) * averageOfLaw(y, economy), atStart = value(startAge % 12 < 6 ? first - 1 : first);
  return times(parts, () => (value(year - 1) + value(year)) / 2 / atStart);
};

/** The general scheme follows prices, points follow their value, as the pension council expects it. */
const inFrance: Later = ({ startAge, parts }, first, year, economy) => {
  const value = (y: number, month: number): number => pointValue(FRENCH, y, month, economy);
  return times(parts, (part) => (part === "points" ? value(year, 6) / value(first, (startAge % 12) + 1) : withPrices(first, year, economy)));
};

/**
 * The income pension follows pay less 1.6%. The premium pension is worked out again every year: what the savings earn beyond the interest that was counted at
 * the start raises it. The works pension counts with interest above prices, so it keeps up with prices.
 */
const inSweden: Later = ({ parts }, first, year, economy) => {
  const counted = swedish("premium_interest", first) - swedish("premium_upkeep", first);
  let premium = 1;
  for (let y = first; y < year; y += 1) premium *= (1 + economy.savingsReturn(y)) / (1 + counted);
  return times(parts, (part) => (part === "income" ? payoutGrowth(first, year, economy) : part === "premium" ? premium : withPrices(first, year, economy)));
};

/** The basic amount follows pay and savings follow prices. The supplement is worked out anew: other income falls behind the free amount, so more is left. */
const inDenmark: Later = ({ parts }, first, year, economy) => {
  const grown = times(parts, (part) => (part === "basic" ? withPay : withPrices)(first, year, economy));
  const others = 12 * (grown["atp"]! + grown["occupational"]!);
  return { ...grown, supplement: supplementLeft(DANISH, amountsOf(DANISH, year, economy), others) };
};

const LATER: Readonly<Record<Place, Later>> = {
  DE: inGermany,
  AT: ({ parts }, first, year, economy) => times(parts, () => withPrices(first, year, economy)),
  NL: ({ parts }, first, year, economy) => times(parts, (part) => (part === "basic" ? withPay : withPrices)(first, year, economy)),
  FR: inFrance,
  SE: inSweden,
  DK: inDenmark,
};

/** Years on a pension in each calendar year, on average over men and women who are alive when it starts. The people are those of Germany everywhere. */
export function aliveByYear(birthYear: number, startAge: number): readonly { readonly year: number; readonly share: number }[] {
  const starts = birthYear + startAge / 12, first = Math.floor(starts), { path } = germanLives(), alive = { men: 1, women: 1 };
  return Array.from({ length: birthYear + OLDEST - first + 1 }, (_, i) => {
    const year = first + i, rates = deathRates(path, Math.min(year, END)), age = Math.min(TABLE_ENDS, year - birthYear);
    const time = i === 0 ? first + 1 - starts : 1;
    const lived = (["men", "women"] as const).map((sex) => {
      const before = alive[sex], rate = rates[sex][age]!;
      alive[sex] *= Math.exp(-rate * time);
      return (before - alive[sex]) / rate;
    });
    return { year, share: (lived[0]! + lived[1]!) / 2 };
  });
}

/** Everything that is paid until death, by scheme, in years of average pay. */
export function paidOut(place: Place, pension: Pension, birthYear: number, economy: Economy): Record<string, number> {
  const alive = aliveByYear(birthYear, pension.startAge), first = alive[0]!.year, sums: Record<string, number> = {};
  for (const { year, share } of alive) {
    for (const [part, month] of Object.entries(LATER[place](pension, first, year, economy))) {
      sums[part] = (sums[part] ?? 0) + (12 * month * share) / economy.averagePay(year);
    }
  }
  return sums;
}
