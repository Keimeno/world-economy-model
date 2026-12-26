// Thousands of random households: the same result as the original tax code of Zenarios, and no amount of money hidden in the code.
// The original is a private project. Where it does not lie next to this one, 300 stored results of it are still compared.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
import stored from "./original.cases.json" with { type: "json" };
import data from "./law.json" with { type: "json" };
import { total } from "./contributions.ts";
import { householdTaxes, type Person } from "./household.ts";
import { pensionTaxableShare, taxLaw, type TaxLaw } from "./law.ts";

type Household = { readonly year: number; readonly people: readonly [Person] | readonly [Person, Person] };
/** Taxable income, income tax, solidarity surcharge, and pension, unemployment, health and care insurance of everybody together. */
type Result = readonly number[];
type Case = Household & { readonly result: Result };

type Answer = {
  taxableIncome: number; incomeTax: number; solidarity: number; socialParts: { pension: number; unemployment: number; health: number; care: number };
};

const FOLDER = new URL("../../../../zenarios-web/src/lib/calc/vendor/zenarios/", import.meta.url);

/** The original as a function, or undefined on a machine without it. */
async function originalCode(): Promise<((household: Household) => Result) | undefined> {
  if (!existsSync(new URL("germanyTax.ts", FOLDER))) return undefined;
  // The original leaves the ending of its files out, which Node does not accept.
  registerHooks({
    resolve: (name, context, next) => next(context.parentURL?.startsWith(FOLDER.href) && !name.endsWith(".ts") ? `${name}.ts` : name, context),
  });
  const { estimateGermanTax } = await import(new URL("germanyTax.ts", FOLDER).href);
  const { GERMANY_PARAMS } = await import(new URL("germanyParams.ts", FOLDER).href);
  return ({ year, people }) => {
    const [{ childless, childrenUnder25, saxony }] = people;
    const context = {
      filing: people.length === 2 ? "joint" : "individual", churchTax: false, region: saxony ? "SN" : "NW", childless, careChildren: childrenUnder25, taxYear: year,
    };
    const insured = people.map((person) => ({ ...person, statutoryInsured: true, otherTaxable: 0 }));
    const { taxableIncome, incomeTax, solidarity, socialParts: paid }: Answer = estimateGermanTax(GERMANY_PARAMS[year], insured, context);
    return [taxableIncome, incomeTax, solidarity, paid.pension, paid.unemployment, paid.health, paid.care];
  };
}

/** The same households for the same seed. Many are drawn close to the limits of the law, where mistakes hide. */
function randomHouseholds(seed: number, count: number): Household[] {
  const random = randomNumbers(seed);
  const between = (from: number, to: number): number => from + Math.floor(random() * (to - from + 1));
  const pick = <T>(list: readonly T[]): T => list[between(0, list.length - 1)]!;
  const amount = (): number => pick([between(1, 24_000), between(6_000, 60_000), between(40_000, 120_000), between(100_000, 600_000)]);

  const household = (): Household => {
    const childless = random() < 0.4;
    const shared = { childless, childrenUnder25: childless ? 0 : between(0, 7), saxony: random() < 0.2 };
    const person = (income: "pay" | "pension" | "both" | "none"): Person => {
      const salary = income === "pay" || income === "both" ? amount() : 0;
      const pension = income === "pension" || income === "both" ? between(1, 45_000) : 0;
      const known = salary > 0 && random() < 0.5 ? { monthlyPay: (salary / 12) * pick([1, 1, 0.9, 0.7]) } : {};
      return { ...shared, ...known, salary, pension, age: between(18, 65), pensionTaxableShare: pensionTaxableShare(between(2005, 2027)) };
    };
    const first = person(pick(["pay", "pay", "pension", "both"]));
    const year = between(2025, 2027);
    return { year, people: random() < 0.5 ? [first] : [first, person(pick(["pay", "pension", "both", "none"]))] };
  };
  return Array.from({ length: count }, household);
}

function randomNumbers(seed: number): () => number {
  let state = seed;
  return () => {
    // Park and Miller: small, and good enough to scatter test cases.
    state = (state * 48_271) % (2 ** 31 - 1);
    return state / (2 ** 31 - 1);
  };
}

const near = (actual: number, expected: number, tolerance: number, what: string): void =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} instead of ${expected}`);
const ours = ({ year, people }: Household): Result => {
  const { taxableIncome, incomeTax, solidarity, contributions } = householdTaxes(taxLaw(year), people);
  const all = (name: "pension" | "unemployment" | "health" | "care"): number => contributions.reduce((sum, paid) => sum + paid[name], 0);
  return [taxableIncome, incomeTax, solidarity, all("pension"), all("unemployment"), all("health"), all("care")];
};
const same = (household: Household, expected: Result): void =>
  ours(household).forEach((value, i) => near(value, expected[i]!, 0.00001, `value ${i} of ${JSON.stringify(household)}`));

test("300 stored households: identical to the original", () => {
  const { cases } = stored as unknown as { cases: Case[] };
  assert.equal(cases.length, 300);
  for (const { result, ...household } of cases) same(household, result);
});

// An extra where the original is at hand. Elsewhere the 300 stored households prove the same, so nothing is skipped.
const original = await originalCode();
if (original) test("20,000 random households: identical to the original", () => {
  for (const household of randomHouseholds(2, 20_000)) same(household, original(household));
});

/** The law with every amount of money ten times as large. Rates, ages and numbers of children stay. */
function timesTen(law: TaxLaw): TaxLaw {
  const { zone2, zone3, zone4, zone5 } = law;
  const money = Object.entries(data.figures).filter(([, { unit }]) => unit.startsWith("euros")).map(([name]) => [name, 10 * (law[name as keyof TaxLaw] as number)]);
  return {
    ...law, ...Object.fromEntries(money),
    zone2: [zone2[0] / 10, zone2[1]], zone3: [zone3[0] / 10, zone3[1], 10 * zone3[2]], zone4: [zone4[0], 10 * zone4[1]], zone5: [zone5[0], 10 * zone5[1]],
  };
}

test("ten times all money gives ten times the result, apart from rounding down to euros: no amount hides in the code", () => {
  for (const year of [2024, 2025, 2026, 2027]) {
    const law = taxLaw(year);
    const larger = timesTen(law);
    assert.equal(larger.otherInsuranceCap, 19_000);
    for (const { people } of randomHouseholds(year, 1_000)) {
      const tenfold = people.map((p) => ({
        ...p, salary: 10 * p.salary, pension: 10 * p.pension, ...(p.monthlyPay === undefined ? {} : { monthlyPay: 10 * p.monthlyPay }),
      })) as unknown as Household["people"];
      const [small, large] = [householdTaxes(law, people), householdTaxes(larger, tenfold)];
      // The law cuts income to whole euros (at most 45 cents of tax) and then the tax, for a couple on each half.
      near(large.taxableIncome / 10, small.taxableIncome, 0.001, "taxable income");
      near(large.incomeTax / 10, small.incomeTax, 1.45 * people.length, "income tax");
      near(large.solidarity / 10, small.solidarity, 0.173 * people.length, "solidarity surcharge");
      large.contributions.forEach((paid, i) => near(total(paid) / 10, total(small.contributions[i]!), 0.001, "contributions"));
    }
  }
});
