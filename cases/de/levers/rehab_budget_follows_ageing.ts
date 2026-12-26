import { yearOf } from "../../../packages/questions/index.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

/** Does the limit for rehabilitation move with the age structure on top of pay (section 287b SGB VI)? */
export const rehabBudgetFollowsAgeing: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => (law.rehabFactor(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)) === 1 ? 0 : 1),
  apply: (setting, change) => {
    const { law } = setting.pensions, rehabFactor = (year: number) => (inYear(change, year, JULY) === 0 ? 1 : law.rehabFactor(year));
    return { ...setting, pensions: { ...setting.pensions, law: { ...law, rehabFactor } } };
  },
  notes: ["Rehabilitation always spends its limit. That more of it keeps people at work is not counted."],
};
