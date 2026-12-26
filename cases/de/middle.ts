// The middle case: what goes on if nothing surprising happens and no law changes. The one place where it is chosen; views and questions take it from here.
import { SETTINGS } from "../../blocks/work/rates.ts";
import type { Scenario } from "./outlook.ts";

export const MIDDLE: Scenario = {
  /** Variant 2 of the statistics office for migration and length of life, as the government's pension report has it. */
  migration: 2,
  lives: "middle",
  workTrendKept: SETTINGS.trendKept,
  /** An assumption: close to the last years of the report of 2026. */
  payGrowth: 0.03,
  pointsGrow: true,
};

/** Growth of consumer prices once no official forecast goes further: an assumption, the same as in views/pension-lives.ts. */
export const PRICE_GROWTH = 0.02;
