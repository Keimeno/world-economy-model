import { money, type PriceIndex, type Rate } from "./money.ts";
export const pay = money(50_000, "EUR", "current", "per year", "DE", 2026), usPay = money(70_000, "USD", "current", "per year", "US", 2026);
export const realPay = money(50_000, "EUR", "of 2020", "per year", "DE", 2026), monthly = money(4_000, "EUR", "current", "per month", "DE", 2026);
export const debt = money(2.7e12, "EUR", "current", "at year end", "DE", 2026), volume = money(1e9, "EUR", "volume of 2020", "per year", "DE", 2026);
export const cpi: PriceIndex = { name: "consumer prices", place: "DE", values: { 2020: 100, 2026: 125 } }, cpiFr: PriceIndex = { ...cpi, place: "FR" };
export const yearEnd: Rate<"EUR", "USD", "year end"> = { from: "EUR", to: "USD", when: "year end", year: 2026, value: 1.1 };
