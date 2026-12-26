// Which parts of the law does a calculator need for ZEW's example households? Taxes from rules/de/tax, benefits from benefits-2024.json.
//   node data/facts/zew-2025/extract/benefits-trial.mjs          all households: ZEW's number, ours, the difference
//   node data/facts/zew-2025/extract/benefits-trial.mjs parts    leaves out one part at a time and counts the misses
// A trial by the second reader, written to explain the study. It is fitted to the results, so it proves nothing about other households.
import { readFileSync } from "node:fs";
import { contributionsOf, total } from "../../../../rules/de/tax/contributions.ts";
import { taxLaw } from "../../../../rules/de/tax/law.ts";
import { cornersOf, incomeTax, solidaritySurcharge, tariffFrom } from "../../../../rules/de/tax/tariff.ts";
import { readCsv } from "../../../../tools/notes.mjs";

const text = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const B = JSON.parse(text("benefits-2024.json")), law = taxLaw(2024), corners = cornersOf(law);
const changed = (curve, rest = {}) => ({ ...law, ...tariffFrom({ ...corners, ...curve }), ...rest });

const NOW = { law, childAllowance: 2 * (B.childAllowance.eachParent + B.childAllowance.careEachParent), childBenefit: B.childBenefit.value,
  loneParent: B.loneParentAllowance.firstChild, climate: 0, rates: [B.standardRate.single, B.standardRate.partner, B.standardRate.child6to13] };
// Values and pages: assumptions.csv. Not tried: Grüne and Die Linke, too many open rules.
const PLANS = {
  spd: { climate: 136, law: changed({ basicAllowance: 13230, secondZoneFrom: 18451, topRate: 0.45, topRateFrom: 77021, highestRate: 0.47,
    highestRateFrom: 210000 }, { solidarityExemptionSingle: 21189, solidarityExemptionJoint: 42378 }) },
  "cdu-csu": { childBenefit: 260, loneParent: 4500, childAllowance: 11000,
    law: changed({ basicAllowance: 11884, secondZoneRate: 0.21, topRateFrom: 80000, highestRateFrom: 295328 }, { solidarityRate: 0 }) },
  fdp: { climate: 136, noHousingBenefit: true, keep: 0.25, rates: [537, 966 / 2, 372], law: changed({ basicAllowance: 12784, secondZoneFrom: 12784,
    secondZoneRate: 0.14, topRateFrom: 96600, highestRateFrom: 295328 }, { solidarityRate: 0 }) },
  afd: { childAllowance: 12000, splitFamily: true, law: changed({ basicAllowance: 15000 }, { solidarityRate: 0, employeeLumpSum: 2000 }) },
  bsw: { law: changed({ basicAllowance: 16600, topRateFrom: 56630 }) },
};
const RENT_OF_THREE = { rent: 630, heating: 120 }; // our guess for the lone parent with two children, see README

/** Pay kept beside basic support, a month (section 11b SGB II). */
function payKept(pay, children, plan) {
  if (plan.keep) return plan.keep * pay;
  let kept = B.payKept.free, from = B.payKept.free;
  B.payKept.steps.forEach(([to, share], i) => {
    const end = i === B.payKept.steps.length - 1 && children ? B.payKept.lastStepWithChild : to;
    kept += share * Math.max(0, Math.min(end, pay) - from);
    from = end;
  });
  return kept;
}

function housingBenefit({ people, children, lone, income, taxed, advance, rent }, without) {
  const i = people - 1, [a, b, c] = B.housingFormula.byPeople[i];
  const M = Math.min(rent, B.rentCap.byPeople[i] + B.climatePart.byPeople[i]) + (without === "heating relief" ? 0 : B.heatingRelief.byPeople[i]);
  const off = B.housingIncome.offForEach * (2 + (taxed || without === "end of the 10% for income tax" ? 1 : 0));
  const Y = (income * (1 - off) - (lone && children ? B.housingIncome.loneParentOff : 0)) / 12 + advance;
  const paid = B.housingFormula.factor * (M - (a + b * M + c * Y) * Y);
  return paid < B.housingFormula.least ? 0 : Math.round(paid);
}

/** Disposable income a year. */
function disposable(h, plan, without) {
  const children = Number(h.children), couple = h.adults === "2", lone = !couple, people = children + Number(h.adults), pay = Number(h.pay_first);
  const rent = Number(h.rent_cold) || RENT_OF_THREE.rent, warm = rent + (Number(h.heating) || RENT_OF_THREE.heating);
  const person = { salary: pay, pension: 0, childless: !children, childrenUnder25: children, age: 40 }; // 40: ZEW gives no age
  const full = contributionsOf(plan.law, person);
  const real = without === "low contributions" ? full : contributionsOf(plan.law, { ...person, monthlyPay: pay / 12 });
  const contributions = total(real.paid), deductible = (full.deductible * contributions) / total(full.paid);
  const forLoneParent = lone && children ? plan.loneParent + B.loneParentAllowance.eachFurther * (children - 1) : 0;
  const income = pay - plan.law.employeeLumpSum;
  const taxable = Math.max(0, income - deductible - forLoneParent - plan.law.specialExpensesLumpSum * Number(h.adults));

  const taxOn = (x) => (plan.splitFamily && children ? people * incomeTax(plan.law, x / people, false) : incomeTax(plan.law, x, couple));
  const parents = couple ? 1 : 0.5, benefit = 12 * plan.childBenefit * children; // a lone parent has half of the allowance and gives back half
  const less = taxOn(Math.max(0, taxable - parents * children * plan.childAllowance));
  const tax = Math.min(taxOn(taxable), less + parents * benefit);
  const net = pay - tax - solidaritySurcharge(plan.law, less, couple) - contributions;
  const base = net + benefit + plan.climate * people;
  if (without === "all benefits") return base;

  const advance = lone && children && without !== "advance on maintenance" ? B.maintenanceAdvance.child6to11 * children : 0;
  const housing = plan.noHousingBenefit ? 0 : housingBenefit({ people, children, lone, income, taxed: tax > 0, advance, rent }, without);
  const [single, partner, child] = plan.rates, extra = lone && children ? single * B.extraNeedLoneParent.byChildren[children - 1] : 0;
  const parentsRate = couple ? 2 * partner : single + extra, counted = net / 12 - payKept(pay / 12, children, plan);
  const need = parentsRate + child * children + warm;
  let supplement = 0;
  if (children && without !== "child supplement") {
    const limit = parentsRate + B.parentsShareOfRent[couple ? "couple" : "lone"][children - 1] * warm;
    const highest = B.childSupplement.highest * children - B.childSupplement.falls * advance;
    supplement = Math.max(0, highest - B.childSupplement.falls * Math.max(0, counted - limit));
  }
  const own = counted + plan.childBenefit * children + advance, support = Math.max(0, need - own);
  const beside = housing + supplement; // goes first where it covers the need (evista, page 35)
  const help = beside > 0 && own + beside >= need ? beside : Math.max(support, support > 0 ? 0 : beside);
  return base + 12 * (advance + help);
}

const households = readCsv(text("../households.csv"));
const printed = new Map(readCsv(text("../results.csv")).map((r) => [`${r.household} ${r.party}`, Number(r.change)]));
const rows = (without) => households.flatMap((h) => {
  const now = disposable(h, NOW, without);
  return Object.entries(PLANS).map(([party, plan]) => {
    const zew = printed.get(`${h.household} ${party}`), ours = Math.round(disposable(h, { ...NOW, ...plan }, without) - now);
    return { household: h.household, party, zew, ours, apart: ours - zew };
  });
});
const misses = (list, limit) => list.filter((r) => Math.abs(r.apart) > limit);

if (process.argv[2] === "parts") {
  const parts = ["all benefits", "advance on maintenance", "child supplement", "heating relief", "end of the 10% for income tax", "low contributions"];
  for (const without of ["nothing", ...parts]) {
    const list = rows(without), low = list.filter((r) => /-20000$|couple(-2)?-40000$/.test(r.household));
    const count = (some) => `${misses(some, 25).length} of ${some.length}`;
    console.log(`without ${without}: ${count(list)} more than 25 euros apart, at the lowest pay ${count(low)}`);
  }
} else {
  const list = rows();
  for (const h of households) {
    const own = list.filter((r) => r.household === h.household);
    console.log(`${h.household}: ${own.map((r) => `${r.party} ${r.zew} / ${r.ours}${Math.abs(r.apart) > 25 ? " MISS" : ""}`).join(", ")}`);
  }
  console.log(`${list.length} results, ${misses(list, 6).length} more than 6 euros apart, ${misses(list, 25).length} more than 25`);
}
