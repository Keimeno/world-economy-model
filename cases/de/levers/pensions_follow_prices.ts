import { yearOf } from "../../../packages/questions/index.ts";
import { JULY, yearsOf, type PensionLever } from "./steps.ts";

/** Pensions in payment rise with consumer prices; new pensions still start at the pension value. */
export const pensionsFollowPrices: PensionLever = {
  part: "pensions",
  now: ({ pensions: { followPrices: rule } }, day) => {
    const year = yearOf(day) + (day.slice(5) > JULY ? 1 : 0);
    return rule && year >= rule.from && year <= (rule.to ?? Infinity) ? 1 : 0;
  },
  apply: (setting, change) => ({ ...setting, pensions: { ...setting.pensions, followPrices: yearsOf(change, JULY) } }),
  once: true,
  notes: [
    "On 1 July a pension in payment rises as prices did in the year before; it never falls. The pension value goes on by today's law and sets new pensions.",
    "The pension level shown is that of a new pension. What all pensions pay on average against it is shown on its own.",
    "Pensions of widows and widowers count as new when they start. While a level is guaranteed, the federal budget pays its share of what is really paid.",
    "Pensions paid count for less in the yearly rise of the pension value, because the law divides what is paid by a pension at the pension value (section "
      + "68 (4) SGB VI). So new pensions start higher than without the change.",
  ],
};
