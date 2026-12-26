import { taxLever } from "./tax.ts";

/** The same payment to everybody, children and adults, free of tax. Today's law has none. */
export const paymentPerPerson = taxLever("paymentPerPerson", "Everybody gets the payment per person in full, and it is not taxed.");
