// Converting currencies in three named ways that are never mixed up (STANDARDS.md, section 4). Rates are handed in: official ones are in
// data/facts/oecd-pensions/figures/exchange.csv. A converted amount says in its label how it was converted and with the rate of which year.
//
//   const rates = averageRates("SEK", "SE", "EUR", 2024, [11.43, 11.07]);          kronor for one euro
//   convert(pension, "average rate", rates);                                      EUR at average rate of 2025
//   convert(pension, "purchasing power", purchasingPower(sweden, germany));       EUR at purchasing power of 2025, prices in DE of 2025
import { each, say, type Column, type Label, type Money, type Own, type Yearly } from "./index.ts";
import old from "./old-currencies.json" with { type: "json" };

/** Pay and trade: average rate. Debt and savings: year-end rate. Living standards: purchasing power. */
export type Way = "average rate" | "year-end rate" | "purchasing power";
type WayFor<Kind extends Label["kind"]> = Kind extends "at year end" ? "year-end rate" : "average rate" | "purchasing power";

/** Units of `currency` for one unit of `into`, one number per year. */
export type Rates<W extends Way = Way, Currency extends string = string, Into extends string = string, Place extends string = string,
  Against extends string = string> = Yearly & {
  readonly way: W;
  readonly currency: Currency;
  readonly into: Into;
  readonly place: Place;
  /** Purchasing power: the place at whose prices the result counts. */
  readonly against?: Against;
};

type Maker<W extends Way> = <Currency extends string, Place extends string, Into extends string>(
  currency: Currency, place: Place, into: Into, from: number, perUnit: Iterable<number>) => Rates<W, Currency, Into, Place>;

export const averageRates: Maker<"average rate"> = (currency, place, into, from, perUnit) =>
  ({ way: "average rate", currency, into, place, from, values: Float64Array.from(perUnit) });

export const yearEndRates: Maker<"year-end rate"> = (currency, place, into, from, perUnit) =>
  ({ way: "year-end rate", currency, into, place, from, values: Float64Array.from(perUnit) });

/** What buys the same in every place, in the currency of the place. The offices set it against a group such as the EU. */
export type Parities<Currency extends string = string, Place extends string = string> = Yearly & { readonly currency: Currency; readonly place: Place };

/** Both parities have to be set against the same group. It cancels out, and the prices of the second place remain. */
export function purchasingPower<Currency extends string, Place extends string, Into extends string, Against extends string>(
  own: Parities<Currency, Place>, other: Parities<Into, Against>): Rates<"purchasing power", Currency, Into, Place, Against> {
  if (own.from !== other.from || own.values.length !== other.values.length) throw new Error(`parities of ${own.place} and ${other.place} have other years`);
  const values = own.values.map((parity, i) => parity / other.values[i]!);
  return { way: "purchasing power", currency: own.currency, into: other.currency, place: own.place, against: other.place, from: own.from, values };
}

const MILLION = "million ";
type Plain<Currency extends string> = Currency extends `million ${infer Unit}` ? Unit : Currency;
type InUnit<Currency extends string, Into extends string> = Currency extends `million ${string}` ? `million ${Into}` : Into;

/** At purchasing power the amount counts in prices of the other place: it can be compared, but no longer added up. */
type Converted<L extends Label, W extends Way, Into extends string, Against extends string> = {
  readonly [Key in keyof Label]-?: Key extends "currency" ? InUnit<L["currency"], Into>
    : Key extends "converted" ? `${W} of ${string}`
    : Key extends "prices" ? (W extends "purchasing power" ? `prices in ${Against} of ${string}` : L["prices"])
    : L[Key];
};

/** The year of the rate is the year in whose prices the amount counts: its own, or the one of inPricesOf. */
export function convert<L extends Label & Own, const W extends WayFor<L["kind"]>, Into extends string, Against extends string>(
  amount: Money<L>, way: W, rates: Rates<NoInfer<W>, Plain<L["currency"]>, Into, L["place"], Against>): Money<Converted<L, W, Into, Against>>;
export function convert<L extends Label & Own, const W extends WayFor<L["kind"]>, Into extends string, Against extends string>(
  amounts: Column<L>, way: W, rates: Rates<NoInfer<W>, Plain<L["currency"]>, Into, L["place"], Against>): Column<Converted<L, W, Into, Against>>;
export function convert(x: Money | Column, way: Way, rates: Rates): Money | Column {
  checkRates(x, way, rates);
  const { currency, prices } = x.label, base = prices === "current" ? undefined : yearIn(prices);
  const year = base ?? ("values" in x ? "each year" : x.year), label = {
    ...x.label,
    currency: currency.startsWith(MILLION) ? MILLION + rates.into : rates.into,
    converted: `${way} of ${year}`,
    prices: way === "purchasing power" ? `prices in ${rates.against} of ${year}` : prices,
  };
  return { ...each(x, (amount, ownYear) => amount / rateOf(rates, base ?? ownYear)), label };
}

function checkRates(x: Money | Column, way: Way, rates: Rates): void {
  const { currency, kind, place, converted } = x.label, rate = `${rates.way} of ${rates.currency} in ${rates.place}`;
  if (converted !== undefined) throw new Error(`converted twice: ${say(x)}`);
  if (rates.way !== way) throw new Error(`asked for the ${way}, but handed the ${rate}`);
  if ((kind === "at year end") !== (way === "year-end rate")) throw new Error(`the ${way} is not for amounts ${kind}: ${say(x)}`);
  if (currency !== rates.currency && currency !== MILLION + rates.currency) throw new Error(`${rate} on ${say(x)}`);
  if (place !== rates.place) throw new Error(`${rate} on an amount from ${place}`);
}

const yearIn = (prices: string): number => {
  const year = / of (\d+)$/.exec(prices)?.[1];
  if (!year) throw new Error(`no year in "${prices}", so nobody knows which rate fits`);
  return Number(year);
};

const rateOf = (rates: Rates, year: number): number => {
  const rate = rates.values[year - rates.from];
  if (rate === undefined || !(rate > 0 && rate < Infinity)) throw new Error(`no ${rates.way} of ${rates.currency} in ${rates.place} for ${year}`);
  return rate;
};

export type OldCurrency = keyof typeof old.currencies;
type Old = Label & Own & { readonly prices: "current"; readonly currency: OldCurrency | `million ${OldCurrency}` };
type InEuros<L extends Label> = { readonly [Key in keyof Label]: Key extends "currency" ? InUnit<L["currency"], "EUR"> : L[Key] };
export type Loaded<T, Original> = { readonly euros: T; readonly original: Original };

/**
 * For loading figures in an old currency of the euro area. The rate is fixed by law, so the label gets no mark: it is the same money. That holds within
 * one country only. Its place keeps it apart from other countries, and to compare them before the euro takes the exchange rate of the year.
 */
export function inEuros<L extends Old>(amount: Money<L>): Loaded<Money<InEuros<L>>, Money<L>>;
export function inEuros<L extends Old>(amounts: Column<L>): Loaded<Column<InEuros<L>>, Column<L>>;
export function inEuros(original: Money | Column): Loaded<Money | Column, Money | Column> {
  const { currency, place, prices, converted } = original.label, million = currency.startsWith(MILLION);
  const plain = million ? currency.slice(MILLION.length) : currency;
  if (!Object.hasOwn(old.currencies, plain)) throw new Error(`${plain} is no old currency of the euro area`);
  if (prices !== "current" || converted !== undefined) throw new Error(`only for figures as they are loaded, not for ${say(original)}`);
  const { place: home, perEuro } = old.currencies[plain as OldCurrency];
  if (place !== home && !place.startsWith(`${home}-`)) throw new Error(`${plain} was the money of ${home}, not of ${place}`);
  return { euros: { ...each(original, (amount) => amount / perEuro), label: { ...original.label, currency: million ? `${MILLION}EUR` : "EUR" } }, original };
}
