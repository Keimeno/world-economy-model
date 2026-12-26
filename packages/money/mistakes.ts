// Planted mistakes. Each must be refused twice: by the compiler (as soon as one compiles, tsc reports its @ts-expect-error as unused) and when running
// (money.test.ts goes through this list). Each differs from a right calculation in one thing, named after the directive. The figures are invented.
import { add, column, inPricesOf, money, priceIndex, realGrowth, subtract, sum } from "./index.ts";
import type { Current, Money } from "./index.ts";
import { averageRates, convert, inEuros, purchasingPower, yearEndRates } from "./currencies.ts";

const euros = { currency: "EUR", prices: "current", kind: "per year", scope: "per person", place: "DE" } as const;
const inflation = [0.03, 0.07, 0.06, 0.02, 0.02, 0.02];
const prices = priceIndex("consumer prices", "DE", 2021, inflation);
const outputPrices = priceIndex("GDP prices", "DE", 2021, inflation);
const frenchPrices = priceIndex("consumer prices", "FR", 2021, inflation);

const pay = money(50_000, euros, 2026);
const someCurrency: Money<Current> = money(50_000, { ...euros, currency: "USD" }, 2026);
const payPath = column([48_000, 50_000], euros, 2025);
const dollarPath = column([48_000, 50_000], { ...euros, currency: "USD" }, 2025);
const pay2020 = inPricesOf(pay, 2020, prices);

const kronor = { currency: "SEK", prices: "current", kind: "per year", scope: "per person", place: "SE" } as const;
const swedishPay = money(500_000, kronor, 2026), savings = money(900_000, { ...kronor, kind: "at year end" }, 2026);
const average = averageRates("SEK", "SE", "EUR", 2025, [11, 10]), yearEnd = yearEndRates("SEK", "SE", "EUR", 2025, [12, 11]);
const sweden = { currency: "SEK", place: "SE", from: 2025, values: Float64Array.of(13, 14) } as const;
const power = purchasingPower(sweden, { currency: "EUR", place: "DE", from: 2025, values: Float64Array.of(1, 1) });
const powerInFrance = purchasingPower(sweden, { currency: "EUR", place: "FR", from: 2025, values: Float64Array.of(1, 1) });
const converted = convert(swedishPay, "average rate", average), compared = convert(swedishPay, "purchasing power", power);
const swedishEuros = money(50_000, { ...kronor, currency: "EUR" }, 2026);
const dollars = averageRates("USD", "SE", "EUR", 2025, [1, 1]), danish = averageRates("SEK", "DK", "EUR", 2025, [11, 10]);
const swedishPrices = priceIndex("consumer prices", "SE", 2021, inflation), intoDollars = averageRates("EUR", "SE", "USD", 2025, [0.9, 0.9]);
const marks = { ...euros, currency: "DEM" } as const;
const germany1990 = inEuros(money(40_000, marks, 1990)).euros, austria1990 = inEuros(money(280_000, { ...marks, currency: "ATS", place: "AT" }, 1990)).euros;

/** What goes wrong, the calculation, and what the refusal must name. */
export type Mistake = readonly [what: string, calculation: () => unknown, because: RegExp];

export const mistakes: readonly Mistake[] = [
  // @ts-expect-error currency
  ["euros plus dollars", () => add(pay, money(50_000, { ...euros, currency: "USD" }, 2026)), /EUR.* does not fit .*USD/],
  // @ts-expect-error currency
  ["euros plus an amount of unknown currency", () => add(pay, someCurrency), /EUR.* does not fit .*USD/],
  // @ts-expect-error currency, with both labels written in place
  ["euros plus million euros", () => add(money(5, { ...euros, currency: "EUR" }, 2026), money(5, { ...euros, currency: "million EUR" }, 2026)), /million EUR/],
  // @ts-expect-error kind
  ["a year plus a month", () => add(pay, money(50_000, { ...euros, kind: "per month" }, 2026)), /per year.* does not fit .*per month/],
  // @ts-expect-error kind
  ["a yearly amount plus a debt", () => add(pay, money(50_000, { ...euros, kind: "at year end" }, 2026)), /per year.* does not fit .*at year end/],
  // @ts-expect-error scope
  ["one person plus everybody", () => add(pay, money(50_000, { ...euros, scope: "total" }, 2026)), /per person.* does not fit .*total/],
  // @ts-expect-error place
  ["Germany plus France, both in euros", () => add(pay, money(50_000, { ...euros, place: "FR" }, 2026)), /DE.* does not fit .*FR/],
  // @ts-expect-error prices
  ["prices of 2026 plus prices of 2020", () => add(pay, pay2020), /current.* does not fit .*consumer prices of 2020/],
  // @ts-expect-error prices
  ["adding up after inflation was taken out", () => add(pay2020, pay2020), /add up first.*consumer prices of 2020/],
  // @ts-expect-error prices
  ["prices of 2020 minus prices of 2025", () => subtract(pay2020, inPricesOf(pay, 2025, prices)), /prices of 2020.* does not fit .*prices of 2025/],
  // @ts-expect-error prices
  ["two amounts that had different prices removed", () => subtract(pay2020, inPricesOf(pay, 2020, outputPrices)), /does not fit .*GDP prices of 2020/],
  // @ts-expect-error currency
  ["euros minus dollars", () => subtract(payPath, dollarPath), /EUR.* does not fit .*USD/],
  // @ts-expect-error currency
  ["euros minus an amount of unknown currency", () => subtract(pay, someCurrency), /EUR.* does not fit .*USD/],
  // @ts-expect-error currency
  ["a column in euros plus one in dollars", () => add(payPath, dollarPath), /EUR.* does not fit .*USD/],
  // @ts-expect-error shape
  ["a column plus a single amount", () => add(payPath, pay), /2025 to 2026.* does not fit .*2026/],
  // @ts-expect-error currency
  ["a sum with one part in dollars", () => sum([payPath, payPath, dollarPath]), /EUR.* does not fit .*USD/],
  // @ts-expect-error prices
  ["inflation taken out twice", () => inPricesOf(pay2020, 2020, prices), /already out/],
  // @ts-expect-error prices
  ["inflation taken out of a column twice", () => inPricesOf(inPricesOf(payPath, 2020, prices), 2020, prices), /already out/],
  // @ts-expect-error place
  ["French prices on German pay", () => inPricesOf(pay, 2020, frenchPrices), /consumer prices of FR on an amount from DE/],
  // @ts-expect-error place
  ["French prices on a German column", () => inPricesOf(payPath, 2020, frenchPrices), /consumer prices of FR on an amount from DE/],
  // @ts-expect-error prices
  ["an amount without inflation taken in as data", () => money(50_000, { ...euros, prices: "consumer prices of 2020" }, 2026), /not in consumer prices/],
  // @ts-expect-error prices
  ["a column without inflation taken in as data", () => column([50_000], { ...euros, prices: "GDP prices of 2020" }, 2026), /not in GDP prices/],
  // @ts-expect-error currency
  ["real growth with one part in dollars", () => realGrowth([{ amounts: payPath, prices }, { amounts: dollarPath, prices }]), /EUR.* does not fit .*USD/],
  // @ts-expect-error place
  ["real growth with French prices for a German part", () => realGrowth([{ amounts: payPath, prices: frenchPrices }]), /FR on an amount from DE/],
  // @ts-expect-error prices
  ["real growth of a part without inflation", () => realGrowth([{ amounts: inPricesOf(payPath, 2020, prices), prices }]), /already out/],
  // @ts-expect-error currency
  ["kronor plus euros, not converted", () => add(swedishPay, swedishEuros), /SEK.* does not fit .*EUR/],
  // @ts-expect-error converted
  ["a converted amount plus one that was in euros from the start", () => add(converted, swedishEuros), /average rate of 2026.* does not fit .*EUR, current/],
  // @ts-expect-error converted
  ["an amount in euros plus a converted one", () => add(swedishEuros, converted), /EUR, current.* does not fit .*average rate of 2026/],
  // @ts-expect-error converted
  ["average rate plus purchasing power", () => add(converted, compared), /average rate of 2026.* does not fit .*purchasing power of 2026/],
  // @ts-expect-error converted
  ["average rate minus purchasing power", () => subtract(converted, compared), /average rate of 2026.* does not fit .*purchasing power of 2026/],
  // @ts-expect-error prices
  ["adding up amounts at purchasing power", () => add(compared, compared), /add up first/],
  // @ts-expect-error prices
  ["purchasing power in Germany minus that in France", () => subtract(compared, convert(swedishPay, "purchasing power", powerInFrance)), /in DE.*fit.*in FR/],
  // @ts-expect-error converted
  ["converted twice with the same rate", () => convert(converted, "average rate", average), /converted twice/],
  // @ts-expect-error converted
  ["converted into euros and on into dollars", () => convert(converted, "average rate", intoDollars), /converted twice/],
  // @ts-expect-error way
  ["pay at the rate of the end of the year", () => convert(swedishPay, "year-end rate", yearEnd), /year-end rate is not for amounts per year/],
  // @ts-expect-error way
  ["savings at the average rate", () => convert(savings, "average rate", average), /average rate is not for amounts at year end/],
  // @ts-expect-error way
  ["savings at purchasing power", () => convert(savings, "purchasing power", power), /purchasing power is not for amounts at year end/],
  // @ts-expect-error way
  ["year-end rates handed in as average rates", () => convert(swedishPay, "average rate", yearEnd), /asked for the average rate, but handed the year-end rate/],
  // @ts-expect-error currency
  ["a dollar rate on kronor", () => convert(swedishPay, "average rate", dollars), /of USD in SE on .*SEK/],
  // @ts-expect-error place
  ["a rate of Denmark on pay in Sweden", () => convert(swedishPay, "average rate", danish), /in DK on an amount from SE/],
  // @ts-expect-error converted
  ["inflation taken out after converting", () => inPricesOf(converted, 2025, swedishPrices), /already converted at the average rate of 2026/],
  // @ts-expect-error place
  ["Germany plus Austria before the euro, both at their fixed rates", () => add(germany1990, austria1990), /DE.* does not fit .*AT/],
  // @ts-expect-error currency
  ["a fixed euro rate for a currency that has none", () => inEuros(swedishPay), /SEK is no old currency/],
  // @ts-expect-error prices
  ["marks turned into euros after inflation was taken out", () => inEuros(inPricesOf(money(9, marks, 2024), 2020, prices)), /only for figures as they are/],
];
