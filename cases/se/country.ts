// Sweden in the form in which countries are compared. What the law says is in rules/se/pension.
import type { Country } from "../../packages/lives/index.ts";
import { rule } from "../../rules/se/pension/law.ts";
import { pensionOf } from "../../rules/se/pension/pension.ts";

export const country: Country = {
  place: "SE",
  currency: "SEK",
  regularAge: (birthYear) => rule("target_age", birthYear) * 12,
  pensionOf: (life, startAge, economy) => pensionOf(life, startAge, economy),
  // The employer also pays 10.21% above the ceiling, where it earns nothing. The works pension costs 30% on pay above 7.5 income base amounts.
  contributions: (year) => ({
    employee: { public: rule("general_contribution", year) },
    employer: { public: rule("employer_contribution", year), works: rule("works_low", year) },
  }),
};
