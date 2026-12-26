import { benefitLever } from "./benefits.ts";

/** Whether there is housing benefit (Wohngeld) at all. */
export const housingBenefitExists = benefitLever("housingBenefit",
  "Without housing benefit a household gets basic support if it falls below its needs. The child supplement stays unless the question changes it.");
