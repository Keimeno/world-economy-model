// What XX pays in euros, in the three ways of packages/money. The rates are invented like the country, also those for prices in Germany.
import type { Country, Economy, WorkingLife } from "../../packages/lives/index.ts";
import { total } from "../../packages/lives/index.ts";
import { averageRates, convert, purchasingPower, yearEndRates } from "../../packages/money/currencies.ts";
import { money } from "../../packages/money/index.ts";
import { balance, LAW } from "../../rules/xx/pension/pension.ts";
import invented from "./invented.json" with { type: "json" };

const { from, average, yearEnd, parity } = invented.euro;
const RATES = averageRates("XXX", "XX", "EUR", from, average), AT_YEAR_END = yearEndRates("XXX", "XX", "EUR", from, yearEnd);
const PARITY = purchasingPower(
  { currency: "XXX", place: "XX", from, values: Float64Array.from(parity.XX) }, { currency: "EUR", place: "DE", from, values: Float64Array.from(parity.DE) });
export const PER_MONTH = { currency: "XXX", prices: "current", kind: "per month", scope: "per person", place: "XX" } as const;
export const SAVED = { ...PER_MONTH, kind: "at year end" } as const;

/** The first pension at the average rate and at purchasing power. What was saved for it is a stock, so it takes the rate at the end of the year. */
export function inEuros(country: Country, life: WorkingLife, startAge: number, economy: Economy) {
  const year = life.birthYear + Math.floor(startAge / 12), pension = money(total(country.pensionOf(life, startAge, economy).parts), PER_MONTH, year);
  const saved = money(balance(LAW, life, (year + 1 - life.birthYear) * 12, economy), SAVED, year);
  return {
    pension, saved,
    traded: convert(pension, "average rate", RATES),
    compared: convert(pension, "purchasing power", PARITY),
    savedInEuros: convert(saved, "year-end rate", AT_YEAR_END),
  };
}
