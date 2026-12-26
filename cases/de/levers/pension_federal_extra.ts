import { yearOf } from "../../../packages/questions/index.ts";
import { PRICE_GROWTH, MIDDLE } from "../middle.ts";
import { inYear, JULY, movesOf, type PensionLever } from "./steps.ts";

const MILLIONS = 10 ** 3;
/** An amount of money goes on at the middle rate, not at the drawn one: a budget is written in advance. */
const GROWTH: Readonly<Record<string, number>> = { "with pay": MIDDLE.payGrowth, "with prices": PRICE_GROWTH, "not at all": 0 };

/** Federal money on top of what the law gives. */
export const pensionFederalExtra: PensionLever = {
  part: "pensions",
  now: ({ pensions: { moreFederal } }, day) => moreFederal(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)) / MILLIONS,
  apply: (setting, change) => {
    const { moreFederal } = setting.pensions, growth = GROWTH[movesOf(change)], first = yearOf(change.starts);
    if (growth === undefined) throw new Error(`federal money cannot go on "${movesOf(change)}"`);
    return { ...setting, pensions: { ...setting.pensions, moreFederal: (year) => {
      const billions = inYear(change, year, JULY);
      if (billions === "none") throw new Error("an extra payment is a number, 0 for none");
      return billions === undefined ? moreFederal(year) : billions * MILLIONS * (1 + growth) ** Math.max(0, year - first);
    } } };
  },
  notes: [
    "The insurance uses the money for a lower rate as soon as its reserve allows it. Lower rates also lower the other federal payments, which follow the rate, "
      + "and raise pensions a year later. While a level is guaranteed, higher pensions by the formula also lower the refund for the guarantee, and it stays "
      + "lower afterwards. Where the budget takes the money from is not counted.",
  ],
  moves: Object.keys(GROWTH),
};
