import { yearOf } from "../../../packages/questions/index.ts";
import { inYear, JULY, type PensionLever } from "./steps.ts";

const AGES = { fromAge: 60, toAge: 66 };

/** More people of 60 to 66 in insured work, on top of the middle case and the same at every one of these ages. */
export const shareAtWork60To66: PensionLever = {
  part: "pensions",
  now: ({ pensions: { moreWork } }, day) => moreWork.filter(({ fromAge, toAge }) => fromAge === AGES.fromAge && toAge === AGES.toAge)
    .reduce((all, { points }) => all + points(yearOf(day) + (day.slice(5) > JULY ? 1 : 0)), 0),
  apply: (setting, change) => {
    const points = (year: number): number => {
      const more = inYear(change, year, JULY);
      return more === undefined || more === "none" ? 0 : more;
    };
    return { ...setting, pensions: { ...setting.pensions, moreWork: [...setting.pensions.moreWork, { ...AGES, points }] } };
  },
  notes: ["What brings more older people to work, and what that costs, is not counted. They earn as much as others of their age do."],
};
