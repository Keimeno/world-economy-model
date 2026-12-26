import { benefitLever } from "./benefits.ts";

/** Income free of tax for each child, both parents together, with the part for care and education (section 32 (6) EStG). */
export const childTaxAllowance = benefitLever("childTaxAllowance",
  "A single parent has half of the tax allowance for a child. The tax office takes the allowance or child benefit, whichever is worth more.");
