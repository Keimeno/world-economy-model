import { bornFor, distanceLever, type PensionLever } from "./steps.ts";

/** Full pension after 45 years of insurance (section 38 SGB VI) as a distance to the regular age. "none": the fixed age of the law, 65. */
export const earlyFullPensionYearsBeforeRegular: PensionLever = distanceLever("after45Years", (law, day) => bornFor(day, law.longInsuredAge), [
  "The typical lives start work at 22, have 45 years at 67 and could stop then without a deduction. Here they work until the regular age all the same.",
]);
