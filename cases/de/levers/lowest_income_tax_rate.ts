import { taxLever } from "./tax.ts";

/** Rate on the first euro above the basic allowance (section 32a (1) EStG). */
export const lowestIncomeTaxRate = taxLever("entryRate");
