// The exam of step 3 of PLAN.md: all 25 households and all seven programmes of the ZEW study of 2025 (data/facts/zew-2025). Pass mark: for every type of
// household less than 25 euros a year off on average. The result stands in views/HOUSEHOLDS.md and is checked against it here.
//   PRINT=1 node --test cases/de/zew.test.ts     prints the tables for views/HOUSEHOLDS.md
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readTable, type Question } from "../../packages/questions/index.ts";
import { cornersOf, incomeTax, tariffFrom } from "../../rules/de/tax/tariff.ts";
import { answerHouseholds, EXAM, HOMES, householdChanges, householdOf, incomeOf, monthOf, plannedRules, type Home, type PlannedRules } from "./households.ts";
import { lawFor, type PlannedBenefits } from "./levers/benefits.ts";
import { germany, read, settingOn, withChanges } from "./what-if.ts";

const ROOT = new URL("../../", import.meta.url), text = (file: string): string => readFileSync(new URL(file, ROOT), "utf8"), country = germany();
const PASS = 25, LARGE = 100;
const PARTIES = { "spd": "SPD", "cdu-csu": "CDU/CSU", "gruene": "Grüne", "fdp": "FDP", "afd": "AfD", "die-linke": "Die Linke", "bsw": "BSW" };
const TYPES = { "single": "Single", "lone-parent-1": "Single parent, 1 child", "lone-parent-2": "Single parent, 2 children", "couple": "Couple, one earner",
  "couple-2": "Couple, one earner, 2 children" };
/** ZEW does not print rent and heating of this type (README.md of the figures, "Which rent and heating"). */
const NOT_PRINTED = { rent_cold: "630", heating: "120" };

type Row = Readonly<Record<string, string>>;
const homeOf = (row: Row, notPrinted = NOT_PRINTED): Home => {
  const { adults, pay_first, pay_second, ages, rent_cold, heating, rent_level } = row.rent_cold ? row : { ...row, ...notPrinted };
  return { adults: Number(adults) as 1 | 2, pay: Number(pay_first), secondPay: Number(pay_second), ages: ages ? ages.split(" ").map(Number) : [],
    rent: Number(rent_cold), heating: Number(heating), rentLevel: Number(rent_level) };
};
const programme = (party: string): Question => {
  const result = read(JSON.parse(text(`questions/de/programme-2025-${party}.json`)), country);
  assert.ok(result.ok, JSON.stringify(result));
  return result.question;
};

const households = readTable(text("data/facts/zew-2025/households.csv")), homes = households.map((row) => homeOf(row));
const printed = new Map(readTable(text("data/facts/zew-2025/results.csv")).map(({ household, party, change }) => [`${household} ${party}`, Number(change)]));
/** Our change less that of the study, euros a year. */
const misses = Object.keys(PARTIES).flatMap((party) => answerHouseholds(programme(party), { draws: 1, seed: 1 }, homes).outcomes.map(({ change }, i) => {
  const { household, type, pay_first } = households[i]!, zew = printed.get(`${household} ${party}`)!;
  return { household: household!, type: type!, pay: Number(pay_first), party: party as keyof typeof PARTIES, zew, ours: change, miss: change - zew };
}));
const meanOf = (list: typeof misses): number => list.reduce((sum, { miss }) => sum + Math.abs(miss), 0) / list.length;
const within = misses.filter(({ miss }) => Math.abs(miss) <= PASS).length;

const line = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
const examRows = Object.entries(TYPES).map(([type, name]) => {
  const own = misses.filter((m) => m.type === type), mean = meanOf(own), low = Math.min(...own.map(({ pay }) => pay));
  const byParty = Object.keys(PARTIES).map((party) => meanOf(own.filter((m) => m.party === party)).toFixed(0));
  return line([name, ...byParty, `**${mean.toFixed(0)}**`, meanOf(own.filter(({ pay }) => pay > low)).toFixed(0),
    mean < PASS ? "passed, but only with two readings of ours" : "**not passed**"]);
});
const signed = (x: number): string => `${Math.round(x) > 0 ? "+" : ""}${Math.round(x).toLocaleString("en-US")}`;
const largeRows = misses.filter(({ miss }) => Math.abs(miss) > LARGE).toSorted((a, b) => Math.abs(b.miss) - Math.abs(a.miss))
  .map(({ type, pay, party, zew, ours, miss }) => line([TYPES[type as keyof typeof TYPES], pay.toLocaleString("en-US"), PARTIES[party],
    signed(zew), signed(ours), signed(miss)]));

// --- What the exam would say with other readings of what ZEW does not print, or prints and we leave out ---

type Reading = {
  readonly rent?: typeof NOT_PRINTED;
  /** A change of the question that is left out. */
  readonly without?: string;
  /** The benefits of a programme, or of the law of the time for "today". */
  readonly benefits?: (of: string, planned: PlannedBenefits, home: Home) => PlannedBenefits;
};
const inLaw = (of: string, change: (law: PlannedBenefits["law"]) => Partial<PlannedBenefits["law"]>): Reading =>
  ({ benefits: (party, planned) => (party === of || of === "everybody" ? { ...planned, law: { ...planned.law, ...change(planned.law) } } : planned) });
/** The part for care and education on top of the printed allowance, for each parent. */
const onTop: Reading["benefits"] = (party, planned) => (party === "cdu-csu" || party === "afd"
  ? { ...planned, law: { ...planned.law, childAllowance: planned.law.childAllowance + planned.law.childCareAllowance } } : planned);
const READINGS: Readonly<Record<string, Reading>> = {
  "As we calculate": {},
  "Grüne: the printed 30% and 35% of extra pay kept are in, the tax credit stays out": inLaw("gruene", () =>
    ({ earnedIncomeBands: [100, 520, 2000, Infinity, Infinity], earnedIncomeShares: [0.2, 0.3, 0.35] })),
  "Die Linke: the second zone begins where it does today": { without: "second_zone_from" },
  "Die Linke: no floor of 1,400 euros": { without: "basic_support_floor_single" },
  "FDP: the child supplement ends with housing benefit": inLaw("fdp", () => ({ childSupplement: 0 })),
  "FDP: 25% of pay kept only up to today's 1,200 or 1,500 euros": inLaw("fdp", () =>
    ({ earnedIncomeBands: [0, 1200, 1200, 1200, 1500], earnedIncomeShares: [0.25, 0, 0.25] })),
  "CDU/CSU: the advance on maintenance does not fall": inLaw("cdu-csu", ({ minimumMaintenance }) =>
    ({ minimumMaintenance: minimumMaintenance.map((x) => x + 10) })),
  "CDU/CSU and AfD: care and education come on top of the child allowance": { benefits: onTop },
  "AfD: only couples split income with their children":
    { benefits: (party, planned, { adults }) => (party === "afd" && adults === 1 ? { ...planned, splitWeight: 0 } : planned) },
  "Nobody gets the advance on maintenance": inLaw("everybody", () => ({ minimumMaintenance: [0, 0, 0] })),
  "Single parent with 2 children: rent and heating as with 1 child": { rent: { rent_cold: "530", heating: "100" } },
};
function meansWith({ rent = NOT_PRINTED, without, benefits = (_, planned) => planned }: Reading): number[] {
  const known = settingOn("2024-12-20"), gaps = Object.keys(PARTIES).flatMap((party) => {
    const plan = householdChanges(programme(party)).filter(({ lever }) => lever !== without || party !== "die-linke");
    const now = plannedRules(known, 2025), then = plannedRules(withChanges(known, plan), 2025);
    return households.map((row) => {
      const home = homeOf(row, rent), left = (of: string, rules: PlannedRules) =>
        12 * monthOf({ ...rules, benefits: benefits(of, rules.benefits, home) }, householdOf(home)).disposable;
      return { type: row.type!, gap: Math.abs(left(party, then) - left("today", now) - printed.get(`${row.household} ${party}`)!) };
    });
  });
  return Object.keys(TYPES).map((type) => gaps.filter((g) => g.type === type).reduce((sum, { gap }, _, { length }) => sum + gap / length, 0));
}

test("what every reading of ours is worth stands on the page, and the one pass hangs on two of them", () => {
  const means = Object.fromEntries(Object.entries(READINGS).map(([name, reading]) => [name, meansWith(reading)]));
  const rows = Object.entries(means).map(([name, list]) => line([name, ...list.map((x) => x.toFixed(0))])), page = text("views/HOUSEHOLDS.md");
  if (process.env.PRINT) console.log(rows.join("\n"));
  for (const row of rows) assert.ok(page.includes(row), `views/HOUSEHOLDS.md lacks: ${row}`);
  Object.keys(TYPES).forEach((type, i) => near(means["As we calculate"]![i]!, meanOf(misses.filter((m) => m.type === type))));
  const couple = Object.keys(TYPES).indexOf("couple"), fails = Object.keys(means).filter((name) => means[name]![couple]! >= PASS);
  assert.deepEqual(fails.map((name) => name.split(":")[0]), ["Grüne", "Die Linke"]);
});

test("the exam covers every household and every party, and its result is the one that is written down", () => {
  const summary = `within ${PASS}: ${within} of ${misses.length}, mean ${meanOf(misses).toFixed(1)}`;
  if (process.env.PRINT) console.log([...examRows, summary, ...largeRows].join("\n"));
  assert.equal(misses.length, 175);
  assert.ok(misses.every(({ miss }) => Number.isFinite(miss)));
  const page = text("views/HOUSEHOLDS.md");
  for (const row of examRows) assert.ok(page.includes(row), `views/HOUSEHOLDS.md lacks: ${row}`);
  // A gap that is not named with its reason would be hidden. The reason stands in the cells after the numbers.
  for (const row of largeRows) assert.ok(page.includes(`${row.slice(0, -1)}| `), `views/HOUSEHOLDS.md does not name the gap: ${row}`);
  for (const words of [`${within} lie within 25 euros a year`, "One of five household types passes", "two readings of ours"])
    assert.ok(EXAM.includes(words), `${words}: ${EXAM}`);
});

const [today, ...changed] = [undefined, ...Object.keys(PARTIES)].map((party) => {
  const known = settingOn("2024-12-20");
  return plannedRules(party === undefined ? known : withChanges(known, householdChanges(programme(party))), 2025);
}) as [PlannedRules, ...PlannedRules[]];
const near = (a: number, b: number, off = 1e-6) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const family: Home = { adults: 2, pay: 300_000, ages: [7, 9], rent: 730, heating: 140, rentLevel: 3 };

test("without children and benefits the joined way and the taxes alone give the same income, for every programme", () => {
  for (const rules of [today, ...changed]) for (const home of HOMES) near(12 * monthOf(rules, householdOf(home)).disposable, incomeOf(rules.taxes, home));
});

test("every line of the result adds up to what is left", () => {
  for (const rules of [today, ...changed]) {
    for (const home of homes) {
      const m = monthOf(rules, householdOf(home));
      const benefits = m.childBenefit + m.maintenanceAdvance + m.basicSupport + m.childBonus + m.housingBenefit + m.childSupplement;
      near(m.disposable, m.pay - m.incomeTax - m.solidarity - m.contributions + benefits + m.childTaxRelief + m.paymentPerPerson);
      near(m.net, m.pay - m.incomeTax - m.solidarity - m.contributions);
    }
  }
});

test("an extra step also counts with children: a curve that has it as its highest rate gives the same", () => {
  const step = { from: 100_000, to: Infinity, rate: 0.03 }, { law } = today.taxes, corners = cornersOf(law);
  const curve = { ...law, ...tariffFrom({ ...corners, highestRateFrom: step.from, highestRate: corners.topRate + step.rate }) };
  for (const home of [family, { ...family, adults: 1, pay: 170_000 } as const]) {
    const [added, drawn] = [{ ...today.taxes, step }, { ...today.taxes, law: curve }].map((taxes) => monthOf({ ...today, taxes }, householdOf(home)));
    // The law cuts taxable income and tax to whole euros, the added step does not.
    for (const name of ["incomeTax", "solidarity", "childTaxRelief", "net", "disposable"] as const) near(added![name], drawn![name], 0.5);
    assert.ok(added!.disposable < monthOf(today, householdOf(home)).disposable - 50);
  }
});

test("a split among the whole family is the tax on a part of the income, times the number of parts", () => {
  const { law } = today.taxes, household = householdOf(family), split = lawFor(law, { ...today.benefits, splitWeight: 1 }, household).tax;
  for (const income of [20_000, 50_000, 90_000, 250_000, 700_000]) near(incomeTax(split, income, true), 4 * incomeTax(law, income / 4, false), 5);
  assert.equal(lawFor(law, { ...today.benefits, splitWeight: 1 }, householdOf(HOMES[0]!)).tax, law, "nothing changes without children");
});

test("the floor of Die Linke: 1,400 euros with rent for one adult, more for families only where their own needs are lower", () => {
  const rules = changed[Object.keys(PARTIES).indexOf("die-linke")]!, without = { ...rules, benefits: { ...rules.benefits, floor: 0 } };
  const poor: Home = { adults: 1, pay: 0, rent: 430, heating: 80, rentLevel: 3 }, parent: Home = { ...poor, ages: [9], rent: 530, heating: 100 };
  const support = (r: PlannedRules, home: Home) => monthOf(r, householdOf(home)).basicSupport;
  near(support(rules, poor), 1400, 0.01);
  near(support(without, poor), 813 + 510, 0.01);
  assert.equal(support(rules, parent), support(without, parent), "813 with extra need, 479 and rent are more than 1,820");
});

test("CDU/CSU: a single parent gains nothing from higher child benefit, because the advance on maintenance falls by as much", () => {
  const rules = changed[Object.keys(PARTIES).indexOf("cdu-csu")]!, [now, then] = [today, rules].map((r) => monthOf(r, householdOf(homes[6]!)));
  near(then!.childBenefit - now!.childBenefit, 10);
  near(then!.maintenanceAdvance - now!.maintenanceAdvance, -10);
});
