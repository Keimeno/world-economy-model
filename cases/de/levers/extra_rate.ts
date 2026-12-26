import { taxLever } from "./tax.ts";

/** How much that step adds to the rate before it. */
export const extraRate = taxLever("extraRate", "The extra step holds until the highest rate begins, or for good if it lies above that.");
