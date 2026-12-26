import { bornFor, distanceLever, type PensionLever } from "./steps.ts";

/** Earliest pension after 35 years of insurance (section 36 SGB VI) as a distance to the regular age. "none": the fixed age of the law, 63. */
export const earlyPensionYearsBeforeRegular: PensionLever = distanceLever("earliest", (law, day) => bornFor(day, (born) => law.earliestAge("men", born)), [
  "Severely disabled people have ages of their own. Here they are part of everybody who starts early, so the effect is a little too large.",
  "Whoever is kept from an early pension waits for the new age. The share that works on meanwhile is the same as for a later regular age.",
]);
