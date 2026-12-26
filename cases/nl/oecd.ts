// The OECD's typical earner: its assumptions as a setting of the scheme and as an economy, read from data/facts/oecd-pensions.
import { readFileSync } from "node:fs";
import type { Economy } from "../../packages/lives/index.ts";
import { oecdFigure, TODAY, type Setting } from "./country.ts";

const everywhere = (figure: string): number => oecdFigure(figure, "all-countries", "2024", "OECD");
const table = JSON.parse(readFileSync(new URL("./life-by-age.json", import.meta.url), "utf8")) as { readonly from: number; readonly years: readonly number[] };

/** The law of 2024 (the OECD prints pensions "under the rules of 2024"), and 18.6% into the account. */
export const OECD_SETTING: Setting = {
  ...TODAY,
  knownOn: "2024-12-31",
  rate: oecdFigure("contribution_rate_accounts", "occupational"),
  threshold: "works_threshold_tax",
};

/** Years to live on a birthday by the table of 2070. It counts people who reach an age during the year, so the birthday lies between two rows. */
function byAge(age: number): number {
  const at = age - 0.5 - table.from + 1, row = Math.floor(at), low = table.years[row], high = table.years[row + 1];
  if (low === undefined || high === undefined) throw new Error(`no life expectancy at ${age}`);
  return low + (high - low) * (at - row);
}

/** At 65 as the OECD prints it for 2024 and 2065, in a straight line and beyond; for other ages with the shape of the country's own table. */
function yearsToLive(age: number, year: number): number {
  const at65 = (about: string): number => (oecdFigure("life_expectancy_65", "men", about) + oecdFigure("life_expectancy_65", "women", about)) / 2 - 65;
  return ((at65("2024") + ((at65("2065") - at65("2024")) * (year - 2024)) / (2065 - 2024)) * byAge(age)) / byAge(65);
}

export const OECD_ECONOMY: Economy = {
  averagePay: (year) => oecdFigure("average_pay", "average-worker") * (1 + everywhere("assumption_pay_growth")) ** (year - 2024),
  prices: (year) => (1 + everywhere("assumption_price_growth")) ** (year - 2024),
  savingsReturn: () => (1 + everywhere("assumption_real_return")) * (1 + everywhere("assumption_price_growth")) - 1,
  yearsToLive,
};

export const OECD_LIFE = { birthYear: everywhere("birth_year"), from: everywhere("career_start_age") };
