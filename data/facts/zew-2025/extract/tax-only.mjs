// How far income tax, solidarity surcharge and climate payment alone explain the results. A minus: the paper has more than this. Prints, writes nothing.
//   node data/facts/zew-2025/extract/tax-only.mjs
import { readFileSync } from "node:fs";
import { householdTaxes } from "../../../../rules/de/tax/household.ts";
import { taxLaw } from "../../../../rules/de/tax/law.ts";
import { cornersOf, tariffFrom } from "../../../../rules/de/tax/tariff.ts";
import { readCsv } from "../../../../tools/notes.mjs";

const read = (file) => readCsv(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
const law = taxLaw(2024), corners = cornersOf(law), changed = (curve, rest = {}) => ({ ...law, ...tariffFrom({ ...corners, ...curve }), ...rest });
// Values and pages: assumptions.csv. Left out: the programmes with too many open rules (tax credit; shape of the curve), and everything for children.
const PLANS = {
  spd: { climate: 136,
    law: changed({ basicAllowance: 13230, secondZoneFrom: 18451, topRate: 0.45, topRateFrom: 77021, highestRate: 0.47, highestRateFrom: 210000 },
    { solidarityExemptionSingle: 21189, solidarityExemptionJoint: 42378 }) },
  "cdu-csu": { climate: 0, law: changed({ basicAllowance: 11884, secondZoneRate: 0.21, topRateFrom: 80000, highestRateFrom: 295328 }, { solidarityRate: 0 }) },
  fdp: { climate: 136,
    law: changed({ basicAllowance: 12784, secondZoneFrom: 12784, secondZoneRate: 0.14, topRateFrom: 96600, highestRateFrom: 295328 }, { solidarityRate: 0 }) },
  afd: { climate: 0, law: changed({ basicAllowance: 15000 }, { solidarityRate: 0, employeeLumpSum: 2000 }) },
  bsw: { climate: 0, law: changed({ basicAllowance: 16600, topRateFrom: 56630 }) },
};
const results = new Map(read("results.csv").map((r) => [`${r.household} ${r.party}`, Number(r.change)]));
for (const h of read("households.csv").filter((row) => row.children === "0")) {
  const person = (salary) => ({ salary, pension: 0, pensionTaxableShare: 0, childless: true, age: 40 }); // 40: ZEW gives no age
  const people = h.adults === "2" ? [person(Number(h.pay_first)), person(0)] : [person(Number(h.pay_first))], now = householdTaxes(law, people);
  const row = Object.entries(PLANS).map(([party, plan]) => {
    const change = householdTaxes(plan.law, people).takeHome - now.takeHome + plan.climate * people.length, theirs = results.get(`${h.household} ${party}`);
    return `${party} ${theirs} (${Math.round(change - theirs)})`;
  });
  console.log(`${h.household}, income tax now ${Math.round(now.incomeTax)}: ${row.join(", ")}`);
}
