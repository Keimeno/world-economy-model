import { taxLever } from "./tax.ts";

/** Rate on the next euro where the flatter part of the curve begins. */
export const secondZoneRate = taxLever("secondZoneRate",
  "Between two corners of the curve the rate on the next euro rises in a straight line. The first rate stays as it is.");
