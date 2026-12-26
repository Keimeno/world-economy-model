// Whole households: impossible ones are refused, no amount of money hides in the code, nobody falls below the needs, and every jump has a known reason.
//   PRINT=1 node --test rules/de/benefits/households.test.ts     prints the table of income against gross pay
import { test } from "node:test";
import assert from "node:assert/strict";
import data from "./law.json" with { type: "json" };
import stored from "./income.table.json" with { type: "json" };
import taxData from "../tax/law.json" with { type: "json" };
import { basicSupport, earnedIncomeAllowance, type NeedyHousehold } from "./basic-support.ts";
import { householdIncome, type Household, type HouseholdIncome } from "./household.ts";
import { householdLaw, type HouseholdLaw } from "./law.ts";
import { pensionAllowance } from "./old-age-support.ts";

const DAYS = ["2024-01-01", "2025-01-01", "2026-07-01", "2027-01-01"];
/** Rents of a normal flat at the middle rent level. They lie below the highest rents that count for housing benefit. */
const KINDS = {
  "single person": (pay: number): Household => ({ adults: [{ pay }], children: [], rent: 450, heating: 80, rentLevel: 3 }),
  "single parent, child of 4": (pay: number): Household => ({ adults: [{ pay }], children: [{ age: 4 }], rent: 550, heating: 100, rentLevel: 3 }),
  "couple with one earner, children of 5 and 9": (pay: number): Household =>
    ({ adults: [{ pay }, { pay: 0 }], children: [{ age: 5 }, { age: 9 }], rent: 750, heating: 140, rentLevel: 3 }),
};
type Kind = keyof typeof KINDS;

const COLUMNS = ["net", "childBenefit", "maintenanceAdvance", "basicSupport", "childBonus", "housingBenefit", "childSupplement", "disposable"] as const;
const row = (law: HouseholdLaw, kind: Kind, pay: number): (number | string)[] => {
  const result = householdIncome(law, KINDS[kind](pay));
  return [pay, ...COLUMNS.map((name) => Math.round(result[name])), result.route];
};

test("the table of income against gross pay from 0 to 5,000 euros is the one that was looked at", () => {
  for (const { day, kind, rows } of stored.tables as unknown as { day: string; kind: Kind; rows: (number | string)[][] }[]) {
    const now = rows.map(([pay]) => row(householdLaw(day), kind, pay as number));
    if (process.env.PRINT) console.log([`\n${kind}, ${day}`, ["pay", ...COLUMNS, "route"].join(" | "), ...now.map((cells) => cells.join(" | "))].join("\n"));
    assert.deepEqual(now, rows, `${kind}, ${day}`);
  }
});

test("between 0 and 5,000 euros every jump of more than 4 euros has one of four reasons", () => {
  for (const day of DAYS) {
    const law = householdLaw(day);
    for (const [kind, household] of Object.entries(KINDS)) {
      let before = householdIncome(law, household(0));
      for (let pay = 1; pay <= 5_000; pay += 1) {
        const after = householdIncome(law, household(pay));
        const jump = after.disposable - before.disposable;
        if (Math.abs(jump) > 4) assert.ok(reasonFor(law, before, after), `${day}, ${kind}, ${pay} euros: ${jump}`);
        before = after;
      }
    }
  }
});

function reasonFor({ benefits }: HouseholdLaw, before: HouseholdIncome, after: HouseholdIncome): string | undefined {
  const jump = after.disposable - before.disposable;
  const leavesSupport = before.route === "basic support" && after.route !== "basic support";
  if (leavesSupport && before.childBonus > 0 && jump < 0 && -jump <= before.childBonus) {
    return "the bonus for children ends, because the child supplement counts towards the needs";
  }
  if (leavesSupport && jump > 0 && jump < benefits.housingLeastPayment) return "housing benefit needs to cover the whole gap and is paid in whole euros";
  if (before.incomeTax === 0 && after.incomeTax > 0 && after.housingBenefit > before.housingBenefit) {
    return "the first euro of income tax takes another 10% off the income for housing benefit";
  }
  if (after.housingBenefit === 0 && before.housingBenefit > 0 && before.housingBenefit <= benefits.housingLeastPayment + 1) {
    return "housing benefit below the least payment is not paid";
  }
  return undefined;
}

test("impossible households and those the rules do not know are refused", () => {
  const law = householdLaw("2026-07-01");
  const good = KINDS["single parent, child of 4"](1_500);
  const [adult] = good.adults;
  const wrong: [string, unknown][] = [
    ["money below zero", { ...good, rent: -1 }], ["pay that is not a number", { ...good, adults: [{ pay: NaN }] }],
    ["endless pay", { ...good, adults: [{ pay: Infinity }] }],
    ["nobody grown up", { ...good, adults: [] }], ["three adults", { ...good, adults: [adult, adult, adult] }],
    ["rent level 0", { ...good, rentLevel: 0 }], ["rent level 8", { ...good, rentLevel: 8 }], ["rent level 2.5", { ...good, rentLevel: 2.5 }],
    ["unborn child", { ...good, children: [{ age: -1 }] }], ["grown-up child", { ...good, children: [{ age: 18 }] }],
    ["child of 4 and a half", { ...good, children: [{ age: 4.5 }] }],
    ["adult of 16", { ...good, adults: [{ pay: 100, age: 16 }] }], ["childless parent", { ...good, adults: [{ pay: 100, childless: true }] }],
    ["maintenance below zero", { ...good, children: [{ age: 4, maintenance: -5 }] }],
    ["maintenance for a couple", { ...good, adults: [adult, adult], children: [{ age: 4, maintenance: 100 }] }],
    ["pensioner with child", { ...good, adults: [{ pay: 0, pension: { amount: 900, since: 2020 } }] }],
    ["pensioner with a partner of working age", { ...good, children: [], adults: [{ pay: 0, pension: { amount: 900, since: 2020 } }, adult] }],
    ["pensioner with a full job", { ...good, children: [], adults: [{ pay: 2_000, pension: { amount: 900, since: 2020 } }] }],
  ];
  householdIncome(law, good);
  for (const [what, household] of wrong) assert.throws(() => householdIncome(law, household as Household), /impossible or not covered/, what);
});

test("a child of 14 whose parent earns too little gets no advance on maintenance next to basic support", () => {
  const law = householdLaw("2026-07-01");
  const at = (pay: number, rent: number) => householdIncome(law, { adults: [{ pay }], children: [{ age: 14 }], rent, heating: 100, rentLevel: 4 });
  assert.deepEqual([at(599, 700).maintenanceAdvance, at(600, 700).maintenanceAdvance], [0, 394]);
  assert.equal(at(0, 100).maintenanceAdvance, 394); // with it the child needs no support: 259 + 394 is more than 471 + 100
  assert.ok(Math.abs(at(599, 700).disposable - at(600, 700).disposable) < 0.5); // the advance and basic support take each other's place
});

/** The same households for the same seed. */
function randomHouseholds(seed: number, count: number): Household[] {
  let state = seed;
  const random = () => (state = (state * 48_271) % (2 ** 31 - 1)) / (2 ** 31 - 1);
  const between = (from: number, to: number): number => from + Math.floor(random() * (to - from + 1));
  return Array.from({ length: count }, (): Household => {
    const couple = random() < 0.5, old = random() < 0.25;
    const pay = () => (random() < 0.2 ? 0 : between(1, random() < 0.8 ? 4_000 : 12_000));
    const pensioner = () => ({
      pay: random() < 0.2 ? between(1, 530) : 0, pension: { amount: between(1, 2_500), since: between(2005, 2027) },
      childless: random() < 0.3, insured33Years: random() < 0.5, walkingDisability: random() < 0.2,
    });
    const adult = () => (old ? pensioner() : { pay: pay() });
    const children = old ? [] : Array.from({ length: [0, 0, 1, 1, 2, 2, 3, 4, 6][between(0, 8)]! }, () =>
      ({ age: between(0, 17), ...(!couple && random() < 0.4 ? { maintenance: between(0, 500) } : {}) }));
    const size = (couple ? 2 : 1) + children.length;
    const adults = (couple ? [adult(), adult()] : [adult()]) as unknown as Household["adults"];
    return { adults, children, rent: between(250, 500) + 90 * size, heating: between(20, 40) + 20 * size, rentLevel: between(1, 7), saxony: random() < 0.1 };
  });
}

const tryIncome = (law: HouseholdLaw, household: Household): HouseholdIncome | undefined => {
  try {
    return householdIncome(law, household);
  } catch (error) {
    assert.match((error as Error).message, /voluntary health insurance/); // the only refusal of a possible household
    return undefined;
  }
};

test("4,000 random households: the parts add up, only benefits that go together are paid, and nobody is left below the needs", () => {
  for (const day of DAYS) {
    const law = householdLaw(day);
    let refused = 0;
    for (const household of randomHouseholds(7, 1_000)) {
      const r = tryIncome(law, household);
      if (!r) { refused += 1; continue; }
      const what = `${day} ${JSON.stringify(household)}`;
      const parts = r.pay + r.pensions - r.incomeTax - r.solidarity - r.contributions + r.childBenefit + r.maintenance + r.maintenanceAdvance
        + r.basicSupport + r.childBonus + r.housingBenefit + r.childSupplement + r.childTaxRelief;
      assert.ok(Math.abs(parts - r.disposable) < 0.001, what);
      assert.ok(r.basicSupport === 0 || r.housingBenefit + r.childSupplement === 0, what);
      assert.ok(Object.values(r).every((value) => typeof value !== "number" || Number.isFinite(value)), what);
      const needs = needsOf(law, household);
      assert.ok(r.disposable - r.childTaxRelief >= needs - 0.03 * (household.children.length + 2), `${what}: ${r.disposable} for needs of ${needs}`);
    }
    assert.ok(refused < 20, `${refused} households with only a Minijob and no need`);
  }
});

test("on basic support a household has its needs, what the law leaves free of its pay or pension, and the bonus for children", () => {
  const home = { rent: 520, heating: 90, rentLevel: 4 };
  const pension = (amount: number) => ({ pay: 0, pension: { amount, since: 2020 }, insured33Years: true });
  let seen = 0;
  for (const day of DAYS) {
    const law = householdLaw(day), { benefits } = law;
    for (let money = 0; money <= 1_500; money += 50) {
      const pays = earnedIncomeAllowance(benefits, money, false), paysParent = earnedIncomeAllowance(benefits, money, true);
      const old = 150 + money; // a smaller pension is free as a whole, but not the contributions on it
      const households: [Household, number][] = [
        [{ ...home, adults: [{ pay: money }], children: [] }, pays],
        [{ ...home, adults: [{ pay: money }, { pay: 0 }], children: [] }, pays],
        [{ ...home, adults: [{ pay: money }, { pay: money }], children: [{ age: 6 }, { age: 14 }, { age: 17 }] }, 2 * paysParent],
        // A high rent: otherwise the small ones live on advance and child benefit, and what is left of these counts for the parent.
        [{ ...home, rent: 1_500, adults: [{ pay: money }], children: [{ age: 0 }, { age: 5 }, { age: 6 }, { age: 13 }] }, paysParent],
        [{ ...home, adults: [pension(old)], children: [] }, pensionAllowance(benefits, old)],
        [{ ...home, adults: [pension(old), pension(300)], children: [] }, pensionAllowance(benefits, old) + pensionAllowance(benefits, 300)],
      ];
      for (const [household, free] of households) {
        const result = tryIncome(law, household);
        // A partner in old age whose income covers the own need keeps the allowance too, so the sum holds for couples as well.
        if (!result || result.basicSupport === 0) continue;
        seen += 1;
        const expected = needsOf(law, household) + free + household.children.length * benefits.childBonus;
        assert.ok(Math.abs(result.disposable - expected) < 0.05, `${day} ${JSON.stringify(household)}: ${result.disposable} instead of ${expected}`);
      }
    }
  }
  assert.ok(seen > 400, `${seen} households on basic support`);
});

test("child supplement and housing benefit take a family off basic support only if they cover its needs by the rules of basic support", () => {
  const law = householdLaw("2026-07-01");
  const at = (maintenance: number) =>
    householdIncome(law, { adults: [{ pay: 650 }], children: [{ age: 4, maintenance }], rent: 300, heating: 80, rentLevel: 3 });
  // The child lives on 630 euros of maintenance. Its supplement is then too much for its own need and may not be counted for the mother.
  const { route, compared } = at(630);
  assert.equal(route, "basic support");
  assert.ok(compared.otherBenefits >= compared.basicSupport && compared.missing > 13 && compared.missing < 15, JSON.stringify(compared));
  for (const day of DAYS) {
    for (const household of randomHouseholds(5, 1_000)) {
      const result = tryIncome(householdLaw(day), household);
      if (result && !result.basicSupport) assert.equal(result.compared.missing, 0, JSON.stringify(household));
    }
  }
});

/** Needs of everybody with all housing costs, whether or not a child can live on its own income. */
function needsOf({ benefits }: HouseholdLaw, { adults, children, rent, heating }: Household): number {
  const poor = { grossPay: 0, netPay: 0, otherIncome: 0 };
  const kids = children.map(({ age }) => ({ age, childBenefit: 0, otherIncome: 0 }));
  const everybody = { adults: adults.map(() => poor), children: kids, housing: rent + heating };
  return basicSupport(benefits, everybody as unknown as NeedyHousehold).need;
}

/** The law with every amount of money ten times as large. Shares, ages and months stay; a share per euro is divided. */
function timesTen(law: HouseholdLaw): HouseholdLaw {
  const scaled = (value: unknown, factor: number): unknown => (Array.isArray(value) ? value.map((part) => scaled(part, factor)) : (value as number) * factor);
  const factorOf = (unit: string) => (unit.startsWith("euros") ? 10 : unit.startsWith("share per euro") ? 0.1 : 1);
  const all = (figures: object, values: object) =>
    Object.fromEntries(Object.entries(figures).map(([name, { unit }]) => [name, scaled(values[name as keyof typeof values], factorOf(unit))]));
  const { zone2, zone3, zone4, zone5 } = law.tax;
  const curve = {
    zone2: [zone2[0] / 10, zone2[1]], zone3: [zone3[0] / 10, zone3[1], 10 * zone3[2]], zone4: [zone4[0], 10 * zone4[1]], zone5: [zone5[0], 10 * zone5[1]],
  };
  return { benefits: all(data.figures, law.benefits), tax: { ...all(taxData.figures, law.tax), ...curve } } as unknown as HouseholdLaw;
}

test("ten times all money gives ten times the result, apart from rounding: no amount hides in the code", () => {
  let compared = 0, nextToLimit = 0;
  for (const day of DAYS) {
    const law = householdLaw(day), larger = timesTen(law);
    assert.equal(larger.benefits.housingLeastPayment, 10 * law.benefits.housingLeastPayment);
    for (const household of randomHouseholds(11, 1_000)) {
      const tenfold = JSON.parse(JSON.stringify(household), (key, value) =>
        (["rent", "heating", "pay", "amount", "maintenance"].includes(key) ? 10 * value : value));
      const [small, large] = [tryIncome(law, household), tryIncome(larger, tenfold)];
      if (!small || !large) { assert.equal(small, large); continue; }
      compared += 1;
      // Next to a limit rounding decides between two ways, and then the results differ by a jump. That may happen, but rarely.
      const way = ({ route, incomeTax }: HouseholdIncome) => `${route} ${incomeTax > 0}`;
      if (way(small) !== way(large)) nextToLimit += 1;
      else assert.ok(Math.abs(large.disposable / 10 - small.disposable) < 1.5, `${day} ${JSON.stringify(household)}`);
    }
  }
  assert.ok(compared > 3_900 && nextToLimit < 0.01 * compared, `${nextToLimit} of ${compared} households next to a limit`);
});
