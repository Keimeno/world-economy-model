import { taxLever } from "./tax.ts";

/** Where the flatter part of the curve begins (section 32a (1) EStG). At the basic allowance there is only one rising zone. */
export const secondZoneFrom = taxLever("secondZoneFrom");
