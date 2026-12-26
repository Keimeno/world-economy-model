import { taxLever } from "./tax.ts";

/** Flat deduction for work expenses (section 9a EStG). */
export const workExpenses = taxLever("workExpenses",
  "Everybody takes the flat deduction for work expenses. Who can show higher expenses gains less from a higher one.");
