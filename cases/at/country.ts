// Austria for comparisons between countries: the statutory pension. Works pensions are voluntary there, so nothing else belongs in.
import type { Country, Economy, Pension, WorkingLife } from "../../packages/lives/index.ts";
import { inLaw } from "../../rules/at/pension/law.ts";
import { pensionOf, regularAge } from "../../rules/at/pension/pension.ts";

export const country: Country = {
  place: "AT",
  currency: "EUR",
  regularAge,
  pensionOf: (life: WorkingLife, startAge: number, economy: Economy): Pension => pensionOf(life, startAge, economy),
  // Average pay lies below the most that is insured in every year since 2005, so the full rates apply.
  contributions: (year) => ({ employee: { account: inLaw("contributionEmployee", year) }, employer: { account: inLaw("contributionEmployer", year) } }),
};
