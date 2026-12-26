import { taxLever } from "./tax.ts";

/** Income free of tax (section 32a (1) EStG). */
export const basicAllowance = taxLever("basicAllowance", "The other corners of the tax curve stay where they are unless the question moves them.");
