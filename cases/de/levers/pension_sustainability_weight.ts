import { yearOf } from "../../../packages/questions/index.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

/** Weight of the ageing factor in the yearly rise (section 68 (4) SGB VI). */
export const pensionSustainabilityWeight: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => law.valueRules(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)).ageingWeight,
  apply: (setting, change) => {
    const { law } = setting.pensions;
    return { ...setting, pensions: { ...setting.pensions, law: {
      ...law,
      valueRules: (year) => {
        const weight = inYear(change, year, JULY);
        if (weight === "none") throw new Error("the weight of the ageing factor is a number, 0 switches it off");
        return weight === undefined ? law.valueRules(year) : { ...law.valueRules(year), ageingWeight: weight };
      },
    } } };
  },
  notes: [
    "While a level is guaranteed the weight does not change pensions. It changes who pays: the federal refund is measured against the formula, "
      + "so a heavier weight makes it larger, and after the guarantee it stays that large.",
  ],
};
