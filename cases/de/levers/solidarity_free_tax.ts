import { taxLever } from "./tax.ts";

/** Income tax up to which one person owes no surcharge, twice that for a couple (section 3 (3) SolzG). */
export const solidarityFreeTax = taxLever("solidarityFreeTax", "Above the amount free of it the solidarity surcharge is phased in as today.");
