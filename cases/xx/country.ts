// XX, a country that does not exist: its law and its invented economy in the form that every country has (packages/lives).
import { peopleIn } from "../../blocks/people/history.ts";
import { learn, pastDeathRates, pathAt, type Position } from "../../blocks/people/learn.ts";
import { deathRates, lifeExpectancy } from "../../blocks/people/project.ts";
import type { Country, Economy } from "../../packages/lives/index.ts";
import { contributionRates, LAW, pensionOf, regularAges, type Law } from "../../rules/xx/pension/pension.ts";
import invented from "./invented.json" with { type: "json" };
import { history, LAST_COUNT } from "./population.ts";

export const people = learn(history, LAST_COUNT), now = peopleIn(history, LAST_COUNT);

/** Years still to live at an age with the death rates of a year, men and women together: as counted, then as the block people expects them. */
export function yearsToLive(position: Position = {}): Economy["yearsToLive"] {
  const path = pathAt(people, position), known = new Map<string, number>();
  return (age, year) => {
    const key = `${age} ${year}`, before = known.get(key);
    if (before !== undefined) return before;
    const rates = year < LAST_COUNT ? pastDeathRates(history, year) : deathRates(path, year);
    const years = (lifeExpectancy(rates.men, age) + lifeExpectancy(rates.women, age)) / 2;
    known.set(key, years);
    return years;
  };
}

const { year: BASE, averagePay, payGrowth, priceGrowth, savingsReturn } = invented.economy;

/** `times`: all money in another unit, for the test on hidden amounts. */
export const economy = (toLive: Economy["yearsToLive"], times = 1): Economy => ({
  averagePay: (year) => times * averagePay * (1 + payGrowth) ** (year - BASE),
  prices: (year) => (1 + priceGrowth) ** (year - BASE),
  savingsReturn: () => savingsReturn,
  yearsToLive: toLive,
});

/** The regular age follows life expectancy, but `regularAge` of a country gets only the birth year. So the years to live are given here. */
export const countryWith = (toLive: Economy["yearsToLive"], law: Law = LAW): Country => ({
  place: "XX",
  currency: "XXX",
  regularAge: regularAges(law, toLive),
  pensionOf: (life, startAge, economy) => pensionOf(law, life, startAge, economy),
  contributions: (year) => contributionRates(law, year),
});

export const country: Country = countryWith(yearsToLive());
