import pointsLaw from "../../../rules/de/pension/points.json" with { type: "json" };
import { bornFor, inYear, JULY, partConcerned, type PensionLever } from "./steps.ts";

const TODAY = pointsLaw.startFactor.earlyPerMonth;

/** What each month before the regular age takes off a pension (section 77 SGB VI). It holds for whoever reaches the earliest age when the change starts. */
export const earlyPensionDeductionMonth: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law, earlyDeduction } }, day) => earlyDeduction?.(bornFor(day, (born) => law.earliestAge("men", born))) ?? TODAY,
  apply: (setting, change) => {
    const { law, earlyDeduction: before = () => TODAY } = setting.pensions, first = bornFor(change.starts, (born) => law.earliestAge("men", born));
    const earlyDeduction = (born: number): number => {
      const old = before(born), years = Math.floor(law.earliestAge("men", born) / 12);
      // The first birth year is concerned only from the month on that reaches the earliest age on the first day.
      const share = born === first ? partConcerned(change.starts, born, law.earliestAge("men", born)) : 1;
      const now = born === first ? change.to : inYear(change, born + years, JULY);
      if (now === "none") throw new Error("the deduction is a number, 0 for none");
      return now === undefined || born < first ? old : old + share * (now - old);
    };
    return { ...setting, pensions: { ...setting.pensions, earlyDeduction } };
  },
  notes: [
    "Nobody starts later because the deduction is larger. If some do, pensions cost less for a while and more later.",
    "The deduction holds for everybody who starts early. The law has other rules for severely disabled people, so the effect is a little too large.",
  ],
};
