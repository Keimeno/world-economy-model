import { benefitLever } from "./benefits.ts";

/** Child benefit (Kindergeld, section 66 (1) EStG). Since 2023 every child gets the same. */
export const childBenefitEachChild = benefitLever("childBenefit",
  "More child benefit lowers the advance on maintenance for single parents by as much, as section 2 (2) UhVorschG orders, so they may gain nothing.",
  "The highest child supplement stays as it is.");
