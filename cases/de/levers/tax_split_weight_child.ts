import { benefitLever } from "./benefits.ts";

/** How much of a person each child counts when the income of a family is divided for the tax. Today only married couples divide it: 0. */
export const taxSplitWeightChild = benefitLever("splitWeight",
  "If children count in the split of income, they do so for single parents as well, without an upper limit, and next to the tax allowance for children.");
