import { yearOf } from "../../../packages/questions/index.ts";
import { inYear, NEW_YEAR, type PensionLever } from "./steps.ts";

/** Highest contribution rate. Somebody has to pay the rest: here the federal budget, as section 287 (2) SGB VI had it until 2025. */
export const pensionContributionRateCap: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => law.rateLimits(yearOf(day) + (day.slice(5) > NEW_YEAR ? 1 : 0)).highest ?? "none",
  apply: (setting, change) => {
    const { law } = setting.pensions;
    return { ...setting, pensions: { ...setting.pensions, law: {
      ...law,
      rateLimits: (year) => {
        const highest = inYear(change, year, NEW_YEAR), { lowest, highest: old } = law.rateLimits(year);
        const now = highest === undefined ? old : highest === "none" ? undefined : highest;
        return { ...(lowest === undefined ? {} : { lowest }), ...(now === undefined ? {} : { highest: now }) };
      },
    } } };
  },
  none: true,
  notes: [
    "The federal budget pays what is missing for the lowest reserve, as section 287 (2) SGB VI had it until 2025. "
      + "How it finds that money is not counted.",
  ],
};
