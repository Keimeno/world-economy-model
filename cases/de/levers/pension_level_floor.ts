import { yearOf } from "../../../packages/questions/index.ts";
import type { KnownPensionLaw } from "../../../rules/de/pension/law.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

/** How far the search for a year with or without a guarantee goes. */
const YEARS_AHEAD = 50;

/** The nearest year from `year` on, forward and then back, in which today's law has a guaranteed level, or has none. */
function nearest(law: KnownPensionLaw, year: number, guaranteed: boolean): number | undefined {
  const years = Array.from({ length: YEARS_AHEAD }, (_, i) => i);
  return [...years.map((i) => year + i), ...years.map((i) => year - i)].find((y) => (law.floorLevel(y) !== undefined) === guaranteed);
}

/**
 * Guaranteed pension level (section 255e SGB VI). Two rules of the law belong to it and move with it: how cuts that were skipped are made up (section 255h
 * while a level is guaranteed, section 68a otherwise), and the refund by the federal budget (section 291b). The refund needs no change of its own: the law
 * measures it on the last 1 July with a guarantee and carries that gap on.
 */
export const pensionLevelFloor: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => law.floorLevel(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)) ?? "none",
  apply: (setting, change) => {
    const { law } = setting.pensions;
    const like = nearest(law, yearOf(change.starts), change.to !== "none");
    if (like === undefined) throw new Error("today's law shows no year from which the rule for skipped cuts could be taken");
    const { catchUp } = law.valueRules(like);
    const changed = (year: number) => inYear(change, year, JULY);
    return { ...setting, pensions: { ...setting.pensions, law: {
      ...law,
      floorLevel: (year) => {
        const level = changed(year);
        return level === undefined ? law.floorLevel(year) : level === "none" ? undefined : level;
      },
      valueRules: (year) => (changed(year) === undefined ? law.valueRules(year) : { ...law.valueRules(year), catchUp }),
    } } };
  },
  none: true,
  notes: [
    "As long as the lever pension_floor_federal_refund is not moved, the federal budget pays what a guaranteed level costs on pensions, as section 291b "
      + "SGB VI has it since 2026. After the last year with a guarantee its refund stays the same share of pensions. If the question starts from a law without "
      + "that section, contributions pay.",
    "Once the pension value follows the guaranteed level it stays at that level until the guarantee ends (section 255i SGB VI). So if things go better than "
      + "expected, pensions can end up lower with a guarantee than without.",
  ],
};
