import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { ValueInputs, ValueResult, ValueRules } from "./types.ts";
import { halvedRise, payBeforeLast, pensionLevel, pensionValue } from "./value.ts";

type Formula = Pick<ValueInputs, "pay" | "rate" | "saving" | "ratio">;
type Example = {
  readonly year: number;
  readonly place: string;
  readonly shows: string;
  readonly setByLaw?: readonly string[];
  readonly inputs: Omit<ValueInputs, keyof Formula> & Partial<Formula>;
  readonly rule: ValueResult["rule"];
  readonly printed: Readonly<Record<string, number>>;
};

const { examples } = JSON.parse(readFileSync(new URL("value.examples.json", import.meta.url), "utf8")) as { examples: readonly Example[] };
const national = examples.filter((example) => example.place !== "DE-E");

/** Stands in for figures a paper does not print because they play no part. A test below shows that they really do not. */
const NOT_PRINTED: Formula = {
  pay: { last: 1, beforeLast: 1, beforeLastThen: 1, thirdLastThen: 1, insuredBeforeLast: 1, insuredThirdLast: 1 },
  rate: { last: 0.2, beforeLast: 0.2 },
  saving: { last: 0, beforeLast: 0 },
  ratio: { last: 0.5, beforeLast: 0.5 },
};
const complete = ({ inputs }: Example, rest = NOT_PRINTED): ValueInputs => ({ ...rest, ...inputs, pay: { ...rest.pay, ...inputs.pay } });

const official = (year: number): ValueInputs => complete(national.find((example) => example.year === year)!);
const withNetPayBefore = (inputs: ValueInputs, netPayBefore: number): ValueInputs => ({ ...inputs, floor: { ...inputs.floor!, netPayBefore } });
const decision = ({ value, catchUp, rule }: ValueResult) => [value, catchUp, rule];

for (const example of examples) {
  test(`${example.year} ${example.place}: ${example.shows}`, () => {
    const inputs = complete(example);
    const result = pensionValue(inputs);
    const ours: Record<string, unknown> = {
      ...result,
      payBeforeLast: payBeforeLast(inputs),
      halvedRise: halvedRise(inputs.valueBefore, result.byFormula),
      level: inputs.floor && pensionLevel(result.value, inputs.floor.netSharePension, result.netPay!),
    };
    for (const [name, printed] of Object.entries(example.printed)) assert.equal(ours[name], printed, name);
    assert.equal(result.rule, example.rule);
  });
}

test("a part of the rise is held back, as in the model of the report of 2005", () => {
  const inputs = official(2005);
  const flat = { ...inputs, valueBefore: 100, pay: { ...inputs.pay, last: 103, beforeLast: 100 }, rate: { last: 0.2, beforeLast: 0.2 },
    saving: { last: 0.04, beforeLast: 0.04 }, ratio: { last: 0.5, beforeLast: 0.5 } };
  assert.equal(pensionValue(flat).value, 103);
  assert.equal(pensionValue({ ...flat, rules: { ...flat.rules, heldBack: 0.004 } }).value, 102.59);
});

test("fed with its own results it walks from 2005 to 2026 without losing a cent", () => {
  let last = pensionValue(complete(national[0]!));
  for (const example of national.slice(1)) {
    const setByLaw = example.setByLaw ?? [];
    let inputs: ValueInputs = { ...complete(example), valueBefore: last.value };
    if (!setByLaw.includes("catchUpBefore")) inputs = { ...inputs, catchUpBefore: last.catchUp };
    if (last.netPay && !setByLaw.includes("netPayBefore")) inputs = withNetPayBefore(inputs, last.netPay);
    last = pensionValue(inputs);
    assert.equal(last.value, example.printed["value"], `${example.year}`);
  }
});

test("what a paper does not print plays no part", () => {
  const other: Formula = {
    pay: { last: 3, beforeLast: 2, beforeLastThen: 5, thirdLastThen: 4, insuredBeforeLast: 7, insuredThirdLast: 6 },
    rate: { last: 0.3, beforeLast: 0.1 },
    saving: { last: 0.02, beforeLast: 0.01 },
    ratio: { last: 0.9, beforeLast: 0.4 },
  };
  for (const example of examples) assert.equal(pensionValue(complete(example, other)).value, example.printed["value"]);
});

test("pensioners per contributor count with four digits, as in the paper of 2024 (pages 19 to 21)", () => {
  const ratio = { last: 16376 / 31286, beforeLast: 16299 / 31347 };
  assert.equal(pensionValue({ ...official(2024), ratio }).ageingFactor, 0.9984);
});

test("weight 0 switches the ageing factor off", () => {
  const inputs = official(2012);
  assert.equal(pensionValue({ ...inputs, rules: { ...inputs.rules, ageingWeight: 0 } }).ageingFactor, 1);
});

test("recording the cuts skipped in 2005 and 2006 gives the 0.9825 that a law of 2007 set", () => {
  const inputs = official(2005);
  const { catchUp } = pensionValue({ ...inputs, rules: { ...inputs.rules, catchUp: "halve rises" } });
  // 2006 would have brought another cut of 0.65% (pension report 2006, Bundestag 16/3700, page 35).
  assert.equal(Number((catchUp * (1 - 0.0065)).toFixed(4)), 0.9825);
});

test("the cut skipped in 2021 is not recorded: the law held the catch-up at 1 until 2026 (Bundestag 19/4668, page 13)", () => {
  assert.equal(pensionValue(official(2021)).catchUp, 1);
  // Section 255g of 2018 sets it to 1, whatever was left from before.
  for (const year of [2020, 2021]) assert.equal(pensionValue({ ...official(year), catchUpBefore: 0.98 }).catchUp, 1);
});

// No paper has needed the rules of the next four tests yet. The expected numbers are worked out by hand from the wording of the law.

test("falling pay: the guarantee of 2005 lets it through but adds no damping factors, the one of 2009 stops it", () => {
  const inputs = official(2005);
  // Pay falls by 1%: 26.13 × 0.99 = 25.87, with both damping factors 25.55.
  const value = (guarantee: ValueRules["guarantee"]) =>
    pensionValue({ ...inputs, pay: { ...inputs.pay, last: 27283 }, rules: { ...inputs.rules, guarantee } }).value;
  assert.deepEqual([value("none"), value("damping factors only"), value("no cut at all")], [25.55, 25.87, 26.13]);
});

test("section 255h (1): a skipped cut is recorded in full, whether or not the floor lifts the value", () => {
  const inputs = { ...official(2021), rules: official(2022).rules };
  const decided = (netPayBefore: number) => decision(pensionValue(withNetPayBefore(inputs, netPayBefore)));
  assert.deepEqual(decided(34120.64), [34.19, 0.9675, "no cut"]); // 33.08 / 34.19
  assert.deepEqual(decided(36000), [35.08, 0.9675, "floor"]);
});

test("section 255h (2) to (4): the highest of floor, half of the rise and full catch-up", () => {
  const inputs = official(2022); // formula 36.45, half of the rise 35.32
  const decided = (catchUpBefore: number, netPayBefore: number) => decision(pensionValue(withNetPayBefore({ ...inputs, catchUpBefore }, netPayBefore)));
  assert.deepEqual(decided(0.9883, 35000), [36.99, 0.9883, "floor"]); // the formula is below the floor: nothing is made up
  assert.deepEqual(decided(0.95, 33992.16), [35.92, 0.9641, "floor"]); // 0.95 × 36.45 / 35.92
  assert.deepEqual(decided(0.95, 30000), [35.32, 0.9804, "formula"]); // 0.95 × 36.45 / 35.32
});

test("section 255i sentence 2: whoever follows the floor does not follow it down, and nothing is recorded", () => {
  const inputs = official(2026); // with pay of 45,000 euros the floor is 39.81
  assert.deepEqual(decision(pensionValue({ ...inputs, pay: { ...inputs.pay, last: 45000 } })), [40.79, 1, "no cut"]);
});

test("the value for the floor reaches 48%, one cent less does not", () => {
  for (const example of examples.filter(({ rule }) => rule === "floor")) {
    const inputs = complete(example), { value, netPay } = pensionValue(inputs);
    const level = (euros: number) => (euros * 45 * 12 * inputs.floor!.netSharePension) / netPay!;
    assert.ok(level(value) >= 0.48 && level(value - 0.01) < 0.48, `${example.year}`);
  }
});

test("ten times all money gives ten times the unrounded value", () => {
  for (const example of examples) {
    const inputs = complete(example), { value, payFactor, rateFactor, ageingFactor } = pensionValue(inputs);
    const pay = Object.fromEntries(Object.entries(inputs.pay).map(([name, euros]) => [name, euros * 10])) as ValueInputs["pay"];
    const richer = { ...inputs, pay, valueBefore: inputs.valueBefore * 10 };
    const ten = pensionValue(richer.floor ? withNetPayBefore(richer, richer.floor.netPayBefore * 10) : richer);
    // Pay counts in whole euros, which can move the last digit of its factor: 0.9904 in 2010, with ten times the money 0.9903.
    assert.ok(Math.abs(ten.payFactor - payFactor) < 0.00011, `${example.year}`);
    const unrounded = inputs.valueBefore * ten.payFactor * rateFactor * ageingFactor;
    assert.ok(Math.abs(ten.byFormula - 10 * unrounded) < 0.0051, `${example.year}: ${ten.byFormula} against ${unrounded}`);
    assert.ok(Math.abs(ten.value / 10 - value) < 0.0101, `${example.year}: ${ten.value} against ${value}`);
  }
});

test("a higher contribution rate never raises the value by formula", () => {
  for (const example of examples) {
    const inputs = complete(example);
    const byFormula = Array.from({ length: 101 }, (_, step) =>
      pensionValue({ ...inputs, rate: { ...inputs.rate, last: inputs.rate.last + step / 1000 } }).byFormula);
    assert.ok(byFormula.every((value, step) => step === 0 || value <= byFormula[step - 1]!), `${example.year}`);
    assert.ok(byFormula[100]! < 0.9 * byFormula[0]!, `${example.year}: ten points more must take more than a tenth`);
  }
});
