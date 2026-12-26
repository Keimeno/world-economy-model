import { yearOf } from "../../../packages/questions/index.ts";
import type { PensionLever } from "./steps.ts";

/** The first year of a business that counts as new. It moves nothing alone: it belongs to the lever pension_covers_self_employed. */
export const pensionCoversSelfEmployedSince: PensionLever = {
  part: "pensions",
  now: ({ pensions: { covers } }) => covers.newSince ?? "none",
  apply: (setting, { to }) => {
    const { newSince: _, ...covers } = setting.pensions.covers;
    return { ...setting, pensions: { ...setting.pensions, covers: to === "none" ? covers : { ...covers, newSince: yearOf(String(to)) } } };
  },
  none: true,
  once: true,
  notes: ["Who started a business between that year and the start of the duty pays in from the start of the duty on."],
};
