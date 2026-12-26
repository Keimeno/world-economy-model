import { taxLever } from "./tax.ts";

/** The top rate (section 32a (1) EStG). The curve below rises to it in a straight line. */
export const topRate = taxLever("topRate", "The rate rises to the top rate in a straight line, so another top rate also changes the tax below it.");
