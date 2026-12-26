import { benefitLever } from "./benefits.ts";

/** Standard need of an adult who lives alone or with children (Regelbedarf, level 1, section 20 SGB II), without rent. */
export const basicIncomeSupportSingle = benefitLever("single",
  "The standard need also sets how much housing benefit counts of a pension, and the extra need of single parents.");
