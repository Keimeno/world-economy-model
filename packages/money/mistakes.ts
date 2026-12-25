// Planted mistakes. Each must be refused twice: by the compiler (as soon as one compiles, tsc reports its @ts-expect-error as unused) and when running
// (money.test.ts goes through this list). Each differs from a right calculation in one thing, named after the directive. The figures are invented.
import { add, column, inPricesOf, money, priceIndex, realGrowth, subtract, sum } from "./index.ts";
import type { Current, Money } from "./index.ts";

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
];
