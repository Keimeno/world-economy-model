import { agesByBirth, bornFor, type PensionLever } from "./steps.ts";

/** Age for a full pension after 45 years of insurance (sections 38 and 236b SGB VI). It never lies above the regular age. */
export const earlyFullPensionAge: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => law.longInsuredAge(bornFor(day, law.longInsuredAge)) / 12,
  apply: (setting, change) => {
    const { law } = setting.pensions, longInsuredAge = agesByBirth(change, law.longInsuredAge);
    return { ...setting, pensions: { ...setting.pensions, law: { ...law, longInsuredAge } } };
  },
  notWith: ["early_full_pension_years_before_regular"],
  notes: ["The typical lives start work at 22 and have 45 years only at 67, so this age does not touch them."],
};
