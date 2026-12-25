export type Kind = "per year" | "per month" | "at year end";
type Addable = "current" | `of ${number}`;
export type Money<C extends string, P extends string, K extends Kind> = { readonly amount: number; readonly currency: C; readonly prices: P; readonly kind: K; readonly place: string; readonly year: number };
export const money = <C extends string, P extends string, K extends Kind>(amount: number, currency: C, prices: P, kind: K, place: string, year: number): Money<C, P, K> => ({ amount, currency, prices, kind, place, year });
const say = (m: Money<string, string, Kind>) => `${m.currency}, ${m.prices} prices, ${m.kind}, ${m.place} ${m.year}`;
/** The obvious version. Looks safe, is not. */
export const addObvious = <C extends string, P extends string, K extends Kind>(a: Money<C, P, K>, b: Money<C, P, K>) => ({ ...a, amount: a.amount + b.amount });
/** The version that refuses, when compiling and when running. */
export const add = <C extends string, P extends Addable, K extends Kind>(a: Money<C, P, K>, b: Money<NoInfer<C>, NoInfer<P>, NoInfer<K>>): Money<C, P, K> => {
  if (a.currency !== b.currency || a.prices !== b.prices || a.kind !== b.kind || (a.prices === "current" && a.year !== b.year)) throw new Error(`cannot add [${say(a)}] and [${say(b)}]`);
  return { ...a, amount: a.amount + b.amount };
};
export type PriceIndex = { readonly name: string; readonly place: string; readonly values: Readonly<Record<number, number>> };
export const inPricesOf = <C extends string, K extends Kind, Y extends number>(m: Money<C, "current", K>, to: Y, index: PriceIndex): Money<C, `of ${Y}`, K> => {
  if (index.place !== m.place) throw new Error(`${index.name} of ${index.place} used on an amount from ${m.place}`);
  const from = index.values[m.year], base = index.values[to];
  if (from === undefined || base === undefined) throw new Error(`${index.name}: no value for ${m.year} or ${to}`);
  return { ...m, prices: `of ${to}`, amount: (m.amount * base) / from };
};
export type Rate<A extends string, B extends string, W extends "year average" | "year end"> = { readonly from: A; readonly to: B; readonly when: W; readonly year: number; readonly value: number };
export const exchangeFlow = <A extends string, B extends string>(m: Money<A, "current", "per year">, r: Rate<NoInfer<A>, B, "year average">): Money<B, "current", "per year"> => ({ ...m, currency: r.to, amount: m.amount * r.value });
