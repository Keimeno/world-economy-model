import { yearOf } from "../../../packages/questions/index.ts";
import { JULY, yearsOf, type PensionLever } from "./steps.ts";
import type { Cover } from "./types.ts";

/** Does a rule hold on 1 July of the year a day belongs to? */
export const holds = (cover: Cover | undefined, day: string): number => {
  const year = yearOf(day) + (day.slice(5) > JULY ? 1 : 0);
  return cover && year >= cover.from && year <= (cover.to ?? Infinity) ? 1 : 0;
};

/** New civil servants and judges are insured in the public pension like employees. Who they are and what they earn: ../joining.ts. */
export const pensionCoversCivilServants: PensionLever = {
  part: "pensions",
  now: ({ pensions: { covers } }, day) => holds(covers.civilServants, day),
  apply: (setting, change) => ({
    ...setting, pensions: { ...setting.pensions, covers: { ...setting.pensions.covers, civilServants: yearsOf(change, JULY) } },
  }),
  once: true,
  notes: [
    "Only whoever becomes a civil servant or a judge from that year on joins. Pensions promised to all others go on for decades and are not touched. So public "
      + "budgets pay twice at first, and save only when the new ones would have retired; neither is in the federal money shown here.",
    "The federal state, states and towns pay the employer's half as employers; it is shown as an amount of its own. Most of it falls on the states. The "
      + "employee's half comes out of a pay that carries no pension contribution today; whether pay is raised for that is open.",
    "Civil servants stay as large a share of every age as in June 2025, and earn as much against the average as in 2024 with nobody above the ceiling. "
      + "Soldiers are left out: most serve for a time and are insured for it afterwards.",
    "They live as long as everybody. The Council of Economic Experts lets them live longer, which makes the gain smaller in the long run. An extra company "
      + "pension like that of public employees is not counted.",
  ],
};
