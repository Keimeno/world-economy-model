import { yearOf } from "../../../packages/questions/index.ts";
import { usualMigration } from "../outlook.ts";
import type { PensionSetting } from "./types.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

const migrationOf = ({ netMigration = usualMigration }: PensionSetting) => (year: number): number => netMigration(year);

/** People who come minus people who leave. Their ages stay as in the middle case. */
export const netMigration: PensionLever = {
  part: "pensions",
  now: ({ pensions }, day) => migrationOf(pensions)(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)),
  apply: (setting, change) => {
    const before = migrationOf(setting.pensions);
    const netMigration = (year: number): number => {
      const people = inYear(change, year, JULY);
      if (people === "none") throw new Error("net migration is a number of people");
      return people ?? before(year);
    };
    return { ...setting, pensions: { ...setting.pensions, netMigration } };
  },
  notes: [
    "Migrants work, earn and retire like everybody of their age from the first day on. The Council of Economic Experts lets them need years for that, "
      + "so the effect here is rather too large.",
  ],
};
