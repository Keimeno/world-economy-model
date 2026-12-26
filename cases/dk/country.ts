// Denmark in the form that every country has (packages/lives): the law of today, and the same with other amounts, ages or costs for tests and questions.
import { readFileSync } from "node:fs";
import type { Country, Economy } from "../../packages/lives/index.ts";
import { reachedFrom, regularAges } from "../../rules/dk/pension/ages.ts";
import { LAW, type Law } from "../../rules/dk/pension/law.ts";
import { contributionRates, pensionOf } from "../../rules/dk/pension/pension.ts";

/** Average pay is known for this year. After it, the fixed amount for ATP is taken to follow pay, so its share of pay stays. */
const PAY_YEAR = 2024;

/** A figure of the OECD's report of 2025, from data/facts/oecd-pensions. */
export function oecd(figure: string, variant: string, place = "DK", doc = "pag-2025"): number {
  const rows = readFileSync(new URL("../../data/facts/oecd-pensions/figures/oecd.csv", import.meta.url), "utf8").split("\n");
  const value = rows.find((row) => row.startsWith(`${doc},${figure},${place},${variant},`))?.split(",")[5];
  if (value === undefined) throw new Error(`not recorded: ${doc} ${figure} ${place} ${variant}`);
  return Number(value);
}

type Choices = {
  readonly law?: Law;
  /** Regular age in months by birth year; left out: fixed ages up to birth year 1974, then what the ministry's commission expected from the rule in force. */
  readonly regularAge?: Country["regularAge"];
  /** Share of savings left after the costs of turning them into a pension. In the law of today nothing: `savingsReturn` is already after costs. */
  readonly kept?: number;
};

export const countryWith = ({ law = LAW, regularAge = regularAges(law), kept = 1 }: Choices = {}): Country => ({
  place: "DK",
  currency: "DKK",
  regularAge,
  pensionOf: (life, startAge, economy) => pensionOf(law, regularAge(life.birthYear), life, startAge, economy, kept),
  contributions: (year) => {
    if (year < PAY_YEAR) throw new Error(`no average pay for ${year}, so the share of ATP is not known`);
    return contributionRates(law, year, oecd("average_pay", "average-worker"));
  },
});

/** Ages from the rule of the law itself and a path of life expectancy, instead of the ages expected in 2022. */
export const agesFrom = (yearsToLive: Economy["yearsToLive"]): Country["regularAge"] => regularAges(LAW, reachedFrom(yearsToLive));

export const country: Country = countryWith();
