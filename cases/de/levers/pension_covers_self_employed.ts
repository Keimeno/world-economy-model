import { holds } from "./pension_covers_civil_servants.ts";
import { JULY, yearsOf, type PensionLever } from "./steps.ts";

/** New self-employed people without a compulsory scheme of their own are insured in the public pension. Who they are and what they pay: ../joining.ts. */
export const pensionCoversSelfEmployed: PensionLever = {
  part: "pensions",
  now: ({ pensions: { covers } }, day) => holds(covers.selfEmployed, day),
  apply: (setting, change) => ({
    ...setting, pensions: { ...setting.pensions, covers: { ...setting.pensions.covers, selfEmployed: yearsOf(change, JULY) } },
  }),
  once: true,
  notes: [
    "They pay the whole contribution themselves; there is no employer's share. Who is in business already stays out, and so do members of the schemes of "
      + "farmers and professions. Everybody who has to pay does.",
    "New business counts from the year in which the duty starts, unless the lever pension_covers_self_employed_since names an earlier one.",
    "In the yearly pension rise they count as contributors, as the draft of 27 November 2026 says of its own calculation (page 121). The wording of section "
      + "68 (4) SGB VI names employees and the unemployed only.",
    "Nobody gives up a business or takes a job because of the contribution.",
  ],
};
