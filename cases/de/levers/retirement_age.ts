import { agesByBirth, bornFor, type PensionLever } from "./steps.ts";

/** Regular age of the old-age pension (sections 35 and 235 SGB VI). The age for a full pension after 45 years is a lever of its own. */
export const retirementAge: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => law.retirementAge(bornFor(day, law.retirementAge)) / 12,
  apply: (setting, change) => {
    const { law } = setting.pensions, retirementAge = agesByBirth(change, law.retirementAge);
    return { ...setting, pensions: { ...setting.pensions, law: { ...law, retirementAge } } };
  },
  notes: [
    "The typical lives have 45 years at 67. Under a higher regular age they could stop then without a deduction; here they work until the regular age all "
      + "the same.",
    "Other ages that the law of 2007 moved as well stay where they are: those for severely disabled people, and the age up to which a disability pension is "
      + "reckoned and cut.",
    "The full pension after 45 years keeps its own age, and a pension with a deduction can still start at 63 after 35 years of insurance.",
    "Everybody who does not work longer is taken to have the 35 years for a pension with a larger deduction, or to be on a disability pension. "
      + "Who has neither would live on other support until the new age; that is not counted.",
  ],
};
