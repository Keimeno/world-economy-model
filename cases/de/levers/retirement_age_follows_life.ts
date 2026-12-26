import { bornFor, inYear, NEW_YEAR, type PensionLever } from "./steps.ts";

/**
 * Share of every added year of life that goes into later retirement. The first birth year concerned is the one that reaches the regular age when the change
 * starts. How months come out of it: ../law-in-run.ts.
 */
export const retirementAgeFollowsLife: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law, ageFollowsLife } }, day) => ageFollowsLife?.(bornFor(day, law.retirementAge)) ?? 0,
  apply: (setting, change) => {
    const { law, ageFollowsLife: before } = setting.pensions;
    const ageFollowsLife = (born: number): number => {
      const share = inYear(change, Math.floor(born + law.retirementAge(born) / 12), NEW_YEAR);
      if (share === "none") throw new Error("the share of longer life is a number, 0 for none");
      return share ?? before?.(born) ?? 0;
    };
    return { ...setting, pensions: { ...setting.pensions, ageFollowsLife } };
  },
  notes: [
    "The age moves in whole months with the life expectancy at 67 of men and women together in the run, as known when a birth year is 59 (draft of 27 November "
      + "2026, page 12). If people live longer in a run they also retire later; if they die earlier the age falls.",
    "The full pension after 45 years and the earliest age keep the ages of today's law unless the question moves them too.",
    "Everybody who does not work longer is taken to have the 35 years for a pension with a larger deduction, or to be on a disability pension.",
  ],
};
