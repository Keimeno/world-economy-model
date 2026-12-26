import { benefitLever } from "./benefits.ts";

/** Basic support of one adult with rent and heating, at least. "none": today's law has no such floor. */
export const basicSupportFloorSingle = benefitLever("floor",
  "The floor and the standard need with rent are compared, and the higher one counts. For more people the floor grows by the OECD scale: half for everybody "
  + "else from 14 years on, 0.3 for younger children.");
