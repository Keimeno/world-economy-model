import { taxLever } from "./tax.ts";

/** Solidarity surcharge on the income tax (section 4 SolzG). 0 or "none" abolishes it. */
export const solidarityRate = taxLever("solidarityRate");
