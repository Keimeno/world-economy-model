import { benefitLever } from "./benefits.ts";

/** Share of all pay kept next to basic support, from the first euro and without an upper end. "none": the bands of section 11b (2) and (3) SGB II. */
export const basicSupportPayKept = benefitLever("payKept",
  "The part of pay that is kept counts for the child supplement as well, because the supplement measures income by the rules of basic support.");
