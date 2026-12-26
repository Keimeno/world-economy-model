// France: its pension law in the form that every country has (packages/lives).
import type { Country } from "../../packages/lives/index.ts";
import { contributionRates, legalAge, pensionOf } from "../../rules/fr/pension/pension.ts";

export const country: Country = {
  place: "FR",
  currency: "EUR",
  /** The age from which everybody may start. Without a cut it also takes up to 43 years of work, or the age of 67. */
  regularAge: (birthYear) => legalAge(birthYear),
  pensionOf: (life, startAge, economy) => pensionOf(life, startAge, economy),
  contributions: (year) => contributionRates(year),
};
