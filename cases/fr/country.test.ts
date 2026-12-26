import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ofLastPay, steadyLife, total, type Economy } from "../../packages/lives/index.ts";
import { LAW } from "../../rules/fr/pension/law.ts";
import { pensionOf } from "../../rules/fr/pension/pension.ts";
import { country } from "./country.ts";

const rows = readFileSync(new URL("../../data/facts/oecd-pensions/figures/oecd.csv", import.meta.url), "utf8").split("\n").map((line) => line.split(","));
/** A figure of the edition of 2025, for the rules of 2024. */
function oecd(figure: string, variant: string, place = "FR"): number {
  const found = rows.filter((row) => row[0] === "pag-2025" && row[1] === figure && row[2] === place && row[3] === variant);
  assert.equal(found.length, 1, `${figure} ${variant}`);
  return Number(found[0]![5]);
}
const everywhere = (figure: string): number => oecd(figure, "all-countries", "OECD");

const PAY = oecd("average_pay", "average-worker"), RETURN = everywhere("assumption_real_return");
/** The economy of the OECD from 2024 on. `times`: all money in another unit. */
const economyWith = (prices: number, realPay: number, times = 1): Economy => ({
  averagePay: (year) => times * PAY * ((1 + prices) * (1 + realPay)) ** (year - 2024),
  prices: (year) => (1 + prices) ** (year - 2024),
  savingsReturn: () => RETURN,
  yearsToLive: () => { throw new Error("this law does not ask how long people live"); },
});
const economy = economyWith(everywhere("assumption_price_growth"), everywhere("assumption_real_pay_growth"));
const START = 12 * oecd("retirement_age_normal", "starting-work/men");
const worker = (pay: number) => steadyLife(`${pay} times average pay`, everywhere("birth_year"), everywhere("career_start_age"), START, pay);
const share = (pay: number, inEconomy = economy): number => ofLastPay(country.pensionOf(worker(pay), START, inEconomy), worker(pay), inEconomy);

test("the OECD's gross pension within 2 points for average pay, and also for half and twice", () => {
  for (const pay of [1, 0.5, 2]) {
    const ours = share(pay), theirs = oecd("replacement_gross", `mandatory/pay-${pay}/men`);
    assert.ok(Math.abs(ours - theirs) < 0.02, `${pay}: ${ours} against ${theirs}`);
  }
});

test("both parts fit the OECD's, and lower growth raises the pension as it does there", () => {
  const { parts } = country.pensionOf(worker(1), START, economy), pay = economy.averagePay(2002 + START / 12) / 12;
  for (const [ours, scheme] of [[parts.base!, "basic"], [parts.points!, "points"]] as const) {
    assert.ok(Math.abs(ours / pay - 43 * oecd("accrual_effective", scheme)) < 0.02, scheme);
  }
  // Prices +1% and pay +0.75% a year are the OECD's words for this variant (README.md of the figures).
  assert.ok(Math.abs(share(1, economyWith(0.01, 0.0075)) - oecd("replacement_gross", "mandatory/pay-1/men/low-growth")) < 0.02);
});

test("impossible lives are refused", () => {
  assert.throws(() => country.pensionOf(worker(1), country.regularAge(2002) - 1, economy), /legal age/);
  assert.throws(() => country.pensionOf(worker(0), START, economy), /without a single quarter/);
});

test("all money times ten gives ten times the pension", () => {
  const law = LAW.map((entry) => (entry.unit.startsWith("euros") ? { ...entry, value: 10 * entry.value } : entry));
  const inTen = economyWith(everywhere("assumption_price_growth"), everywhere("assumption_real_pay_growth"), 10);
  for (const pay of [0.3, 1, 2]) {
    const once = total(pensionOf(worker(pay), START, economy).parts), ten = total(pensionOf(worker(pay), START, inTen, law).parts);
    assert.ok(Math.abs(ten - 10 * once) < 0.2, `${pay}: ${ten} against ${once}`);
  }
});

test("28% of average pay is paid in", () => {
  const { employee, employer } = country.contributions(2026);
  assert.ok(Math.abs(total(employee) + total(employer) - 0.2798) < 1e-9);
});
