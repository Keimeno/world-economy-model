// Block: German income tax and contributions for employees. Wraps rules/de/tax; knows nothing about parties or files. Law of 2024 is the starting point.
import { householdTaxes } from "../../rules/de/tax/household.ts";
import { taxLaw } from "../../rules/de/tax/law.ts";
import { cornersOf, tariffFrom } from "../../rules/de/tax/tariff.ts";

const euro = (min, max, about) => ({ unit: "euros a year", min, max, about }), share = (about) => ({ unit: "share", min: 0, max: 1, about });
export const levers = {
  basic_allowance: euro(0, 50_000, "income free of tax"),
  second_zone_from: euro(0, 100_000, "where the flatter part of the curve begins"),
  second_zone_rate: share("marginal rate at that point"),
  top_rate_from: euro(20_000, 500_000, "where the top rate begins"),
  top_rate: share("top rate"),
  extra_rate_from: euro(20_000, 1_000_000, "where a step above the top rate begins"),
  extra_rate: share("how much that step adds"),
  highest_rate_from: euro(50_000, 2_000_000, "where the highest rate begins"),
  highest_rate: share("highest rate"),
  solidarity_rate: share("solidarity surcharge on the tax"),
  solidarity_free_tax: euro(0, 200_000, "tax up to which no surcharge is due, one person"),
  work_expenses: euro(0, 20_000, "flat deduction for work expenses"),
  payment_per_person: euro(0, 50_000, "flat payment to everybody"),
};
const START = taxLaw(2024), CORNERS = cornersOf(START);
const LAW = {
  basic_allowance: CORNERS.basicAllowance, second_zone_from: CORNERS.secondZoneFrom, second_zone_rate: CORNERS.secondZoneRate,
  top_rate_from: CORNERS.topRateFrom, top_rate: CORNERS.topRate, extra_rate_from: 1_000_000, extra_rate: 0,
  highest_rate_from: CORNERS.highestRateFrom, highest_rate: CORNERS.highestRate,
  solidarity_rate: START.solidarityRate, solidarity_free_tax: START.solidarityExemptionSingle, work_expenses: START.employeeLumpSum, payment_per_person: 0,
};
export const outcomes = { take_home_change: { unit: "euros a year", about: "change in yearly take-home income" } };

/** Checks cross-lever rules such as tax bracket ordering. */
export function validate(changes) {
  try { parameters({ ...LAW, ...changes }); return []; } catch (e) { return [e.message]; }
}

/** The law with the levers of a plan in it. Impossible brackets are refused with the reason. */
function parameters(plan) {
  // Without a first zone the second one starts at the entry rate.
  const secondZoneRate = plan.second_zone_from === plan.basic_allowance ? CORNERS.entryRate : plan.second_zone_rate;
  const tariff = tariffFrom({
    basicAllowance: plan.basic_allowance, entryRate: CORNERS.entryRate, secondZoneFrom: plan.second_zone_from, secondZoneRate,
    topRateFrom: plan.top_rate_from, topRate: plan.top_rate, highestRateFrom: plan.highest_rate_from, highestRate: plan.highest_rate,
  });
  return {
    ...START, ...tariff, employeeLumpSum: plan.work_expenses, solidarityRate: plan.solidarity_rate,
    solidarityExemptionSingle: plan.solidarity_free_tax, solidarityExemptionJoint: 2 * plan.solidarity_free_tax,
  };
}
const employee = (salary) => ({ salary, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 });
function takeHome(plan, law, { adults, pay }) {
  const taxes = householdTaxes(law, adults === 2 ? [employee(pay), employee(0)] : [employee(pay)]);
  const extraTax = adults * Math.max(0, taxes.taxableIncome / adults - plan.extra_rate_from) * plan.extra_rate;
  return taxes.takeHome - extraTax + adults * plan.payment_per_person;
}
/** changes: { lever: number }. Returns one row per household of the manifest. */
export function run(changes, { households }) {
  const plan = { ...LAW, ...changes }, law = parameters(plan), today = parameters(LAW);
  return households.flatMap(({ adults, pay }) => pay.map((p) => {
    const household = { adults, pay: p }, name = `${adults === 2 ? "couple, one earner" : "single"}, ${p.toLocaleString("en")} euros`;
    return { outcome: "take_home_change", case: name, value: takeHome(plan, law, household) - takeHome(LAW, today, household) };
  }));
}

// For backtests/design-checks, which were written for the first version of this block.
/** Take-home income under a plan, not a number if its brackets are impossible: paired_runs.mjs asks for one such plan and prints the answer. */
function net(plan, household) {
  let law;
  try { law = parameters(plan); } catch { return NaN; }
  return takeHome(plan, law, household);
}
/** The names times_ten.mjs reads. */
function estimateGermanTax(law, people) {
  const { contributions, solidarity, incomeTax, taxableIncome } = householdTaxes(law, people.map(({ salary }) => employee(salary)));
  return { incomeTax, solidarity, taxableIncome, social: contributions.map((paid) => Object.values(paid).reduce((a, b) => a + b, 0)) };
}
export { net, LAW, parameters, estimateGermanTax };
