// The OECD's typical earners under Austrian law, with the OECD's own assumptions (data/facts/oecd-pensions/README.md). README.md explains the gaps.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ofLastPay, steadyLife, type Economy } from "../../packages/lives/index.ts";
import examples from "../../rules/at/pension/examples.json" with { type: "json" };
import { country } from "./country.ts";

const rows = readFileSync(new URL("../../data/facts/oecd-pensions/figures/oecd.csv", import.meta.url), "utf8").split("\n").map((line) => line.split(","));

function figure(edition: string, name: string, place: string, variant: string): number {
  const found = rows.filter(([doc, figure, at, kind]) => doc === edition && figure === name && at === place && kind === variant);
  if (found.length !== 1) throw new Error(`${found.length} figures ${name} of ${place}, ${variant} in ${edition}`);
  return Number(found[0]![5]);
}

type Growth = { readonly prices: number; readonly realPay: number };

/** Average pay of the OECD in the year of the rules, and from there on its even growth. */
function oecdEconomy(edition: string, start: number, { prices, realPay }: Growth): Economy {
  const pay = figure(edition, "average_pay", "AT", "average-worker"), growth = (1 + prices) * (1 + realPay);
  return {
    averagePay: (year) => pay * growth ** (year - start),
    prices: (year) => (1 + prices) ** (year - start),
    savingsReturn: () => (1 + prices) * (1 + figure(edition, "assumption_real_return", "OECD", "all-countries")) - 1,
    yearsToLive: () => { throw new Error("this country's law does not ask for it"); },
  };
}

function share(edition: string, start: number, pay: number, growth?: Growth): number {
  const all = (name: string): number => figure(edition, name, "OECD", "all-countries");
  const economy = oecdEconomy(edition, start, growth ?? { prices: all("assumption_price_growth"), realPay: all("assumption_real_pay_growth") });
  const birthYear = all("birth_year"), age = country.regularAge(birthYear);
  assert.equal(age, figure(edition, "retirement_age_normal", "AT", "starting-work/men") * 12);
  const life = steadyLife("OECD", birthYear, all("career_start_age"), age, pay);
  return ofLastPay(country.pensionOf(life, age, economy), life, economy);
}

const printed = (edition: string, variant: string): number => figure(edition, "replacement_gross", "AT", `mandatory/${variant}/men`);
const within = (ours: number, theirs: number, points: number): void =>
  assert.ok(Math.abs(ours - theirs) * 100 <= points, `${(ours * 100).toFixed(2)}% instead of ${(theirs * 100).toFixed(2)}%`);

test("half and average pay: within half a point of the OECD", () => {
  within(share("pag-2025", 2024, 0.5), printed("pag-2025", "pay-0.5"), 0.5);
  within(share("pag-2025", 2024, 1), printed("pag-2025", "pay-1"), 0.5);
});

test("average pay also under low growth and in the older edition", () => {
  // Prices 1% and pay 0.75% above them: words of the report, page 189, and not in the table of figures.
  const low = figure("pag-2025", "replacement_gross", "AT", "mandatory/pay-1/men/low-growth");
  within(share("pag-2025", 2024, 1, { prices: 0.01, realPay: 0.0075 }), low, 0.5);
  within(share("pag-2023", 2022, 1), printed("pag-2023", "pay-1"), 0.5);
});

test("twice average pay: more than the OECD, and only because the most that is insured has been raised since", () => {
  const ours = share("pag-2025", 2024, 2), theirs = printed("pag-2025", "pay-2");
  assert.ok(ours - theirs > 0.04 && ours - theirs < 0.045, `${ours} against ${theirs}`);
  // Somebody who earns exactly the OECD's limit gets from our law what the OECD pays to everybody above it.
  const limit = figure("pag-2025", "pay_ceiling", "AT", "earnings-related");
  within((share("pag-2025", 2024, limit) * limit) / 2, theirs, 0.5);
});

test("second reader: three more pay levels of the OECD's country profile; above the limit the pension is the same sum at every pay", () => {
  const { levels } = examples.secondReader.oecdProfile, [below, above, far] = levels.map(({ pay }) => share("pag-2025", 2024, pay));
  within(below!, levels[0]!.share, 0.5);
  assert.ok(above! > levels[1]!.share && far! > levels[2]!.share, "more than the OECD, as at twice average pay");
  within((far! * 3) / 2, share("pag-2025", 2024, 2), 0.001);
});

test("impossible lives are refused", () => {
  const economy = oecdEconomy("pag-2025", 2024, { prices: 0.02, realPay: 0.0125 });
  const at = (from: number, age: number) => () => country.pensionOf(steadyLife("test", 2002, from, age), age, economy);
  assert.throws(at(22, 61 * 12), /no pension/);
  assert.throws(at(22, 64 * 12 - 1), /no pension/);
  assert.throws(at(55, 65 * 12), /no pension/);
  assert.throws(at(12, 65 * 12), /15 or later/);
});

test("contributions of both sides together are the 22.8% of the law", () => {
  const { employee, employer } = country.contributions(2026);
  assert.equal(Math.round((employee.account! + employer.account!) * 1000), 228);
});
