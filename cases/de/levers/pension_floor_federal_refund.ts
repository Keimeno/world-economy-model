import type { LoopLaw } from "../../../blocks/pension-money/index.ts";
import { yearOf } from "../../../packages/questions/index.ts";
import type { KnownPensionLaw } from "../../../rules/de/pension/law.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

const measured = (law: LoopLaw, year: number): boolean => law.federalRefundsFloor(year) && law.floorRefundMeasured?.(year) !== false;

/**
 * Does the federal budget pay what a guaranteed pension level costs (section 291b SGB VI)? With 0, contributions pay for what the guarantee adds from then on,
 * as in the bill of 2024, and the refund for the years before stays, as the law has it after the last year of the guarantee.
 */
export const pensionFloorFederalRefund: PensionLever = {
  part: "pensions",
  now: ({ pensions: { law } }, day) => (measured(law, yearOf(day) + (day.slice(5) > JULY ? 1 : 0)) ? 1 : 0),
  apply: (setting, change) => {
    const { law: old } = setting.pensions, before: LoopLaw = old;
    const pays = (year: number): boolean | undefined => {
      const yes = inYear(change, year, JULY);
      return yes === undefined ? undefined : yes === 1;
    };
    const law: KnownPensionLaw & LoopLaw = {
      ...old,
      // The laws before December 2025 knew no refund at all, so a yes has to bring the rule itself.
      federalRefundsFloor: (year) => pays(year) === true || before.federalRefundsFloor(year),
      floorRefundMeasured: (year) => pays(year) ?? measured(before, year),
    };
    return { ...setting, pensions: { ...setting.pensions, law } };
  },
  notes: ["Without the refund a guaranteed level is paid by contributions, and by the federal payments that follow the contribution rate."],
};
