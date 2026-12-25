// Block: German income tax and contributions for employees. Wraps the Zenarios tax code; knows nothing about parties or files.
// Law of 2024 is the starting point. A shared package would be cleaner than this import from the neighbouring repository.
import { homedir } from "node:os";
import { registerHooks } from "node:module";
registerHooks({ resolve(name, ctx, next) { try { return next(name, ctx); } catch (e) { if (name.startsWith(".") && !/\.[cm]?[jt]s$/.test(name)) return next(`${name}.ts`, ctx); throw e; } } });
const V = `${homedir()}/Code/tests/zenarios-web/src/lib/calc/vendor/zenarios/`;
const { estimateGermanTax } = await import(V + "germanyTax.ts");
const { GERMANY_PARAMS } = await import(V + "germanyParams.ts");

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
const LAW = { basic_allowance: 11_784, second_zone_from: 17_005, second_zone_rate: 0.2397, top_rate_from: 66_760, top_rate: 0.42, extra_rate_from: 1_000_000, extra_rate: 0, highest_rate_from: 277_825, highest_rate: 0.45, solidarity_rate: 0.055, solidarity_free_tax: 18_130, work_expenses: 1_230, payment_per_person: 0 };
export const outcomes = { take_home_change: { unit: "euros a year", about: "change in yearly take-home income" } };

function parameters(l) {
  const e0 = l.basic_allowance, e1 = Math.max(e0, l.second_zone_from), t1 = e1 === e0 ? 0.14 : l.second_zone_rate, y = (e1 - e0) / 1e4, z = (l.top_rate_from - e1) / 1e4;
  const zone2 = y > 0 ? [((t1 - 0.14) * 1e4) / (2 * y), 1_400] : [0, 0], c = (zone2[0] * y + zone2[1]) * y;
  const zone3 = [((l.top_rate - t1) * 1e4) / (2 * z), t1 * 1e4, c], d = l.top_rate * l.top_rate_from - ((zone3[0] * z + zone3[1]) * z + c);
  return { ...GERMANY_PARAMS[2025], pensionCeiling: 90_600, healthCeiling: 62_100, healthRate: 0.0815, careRate: 0.017, minijobLimitMonthly: 538,
    basicAllowance: e0, zone2Limit: e1, zone3Limit: l.top_rate_from, zone4Limit: l.highest_rate_from, zone2, zone3, zone4: [l.top_rate, d],
    zone5: [l.highest_rate, l.highest_rate * l.highest_rate_from - (l.top_rate * l.highest_rate_from - d)], employeeLumpSum: l.work_expenses,
    solidarityRate: l.solidarity_rate, solidarityPhaseInRate: l.solidarity_rate ? 0.119 : 0, solidarityExemptionSingle: l.solidarity_free_tax, solidarityExemptionJoint: 2 * l.solidarity_free_tax };
}
function net(l, { adults, pay }) {
  const earner = { salary: pay, statutoryInsured: true, pension: 0, pensionTaxableShare: 1, otherTaxable: 0, age: 40 };
  const r = estimateGermanTax(parameters(l), adults === 2 ? [earner, { ...earner, salary: 0 }] : [earner], { filing: adults === 2 ? "joint" : "individual", churchTax: false, region: "NW", childless: true, taxYear: 2025 });
  return pay - r.incomeTax - r.solidarity - r.social.reduce((a, b) => a + b, 0) - adults * Math.max(0, r.taxableIncome / adults - l.extra_rate_from) * l.extra_rate + adults * l.payment_per_person;
}
/** changes: { lever: number }. Returns one row per household of the manifest. */
export function run(changes, { households }) {
  const plan = { ...LAW, ...changes };
  return households.flatMap(({ adults, pay }) => pay.map((p) => ({ outcome: "take_home_change", case: `${adults === 2 ? "couple, one earner" : "single"}, ${p.toLocaleString("en")} euros`, value: net(plan, { adults, pay: p }) - net(LAW, { adults, pay: p }) })));
}
export { net, LAW, parameters, estimateGermanTax }; // for backtests/design-checks
