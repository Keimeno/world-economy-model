// The pension value of 1 July (aktueller Rentenwert): sections 68, 68a, 154a and 255e to 255i SGB VI.
// Rounding as in the official papers (value.examples.json): each factor once to four digits, the value once to cents, nothing in between.

import type { ValueInputs, ValueResult } from "./types.ts";

type Floor = NonNullable<ValueInputs["floor"]>;
type Paid = Pick<ValueResult, "value" | "catchUp">;

/** Points of the standard pension times months of a year, section 154a (2). */
const STANDARD_PENSION = 45 * 12;

/** Half rounds up, section 121 (2). Binary numbers hold a half such as 1.00995 slightly too low, so a tiny amount is added first. */
const TINY = 1e-6;
const round = (x: number, digits: number): number => Math.round(x * 10 ** digits + TINY) / 10 ** digits;
const roundUpToCent = (x: number): number => Math.ceil(x * 100 - TINY) / 100;

export function pensionValue(inputs: ValueInputs): ValueResult {
  const { valueBefore, floor } = inputs;
  const factors = { payFactor: payFactor(inputs), rateFactor: rateFactor(inputs), ageingFactor: ageingFactor(inputs) };
  const byFormula = round(valueBefore * factors.payFactor * factors.rateFactor * factors.ageingFactor * (1 - (inputs.rules.heldBack ?? 0)), 2);
  const forFloor = floor && valueForFloor(floor, factors.payFactor);
  const decided = decide(inputs, byFormula, lowestAllowed(inputs, factors.payFactor), forFloor?.byFloor ?? 0);
  return { ...decided, rise: round(decided.value / valueBefore - 1, 4), ...factors, byFormula, ...forFloor };
}

/** Net average pay of the year (verfügbares Durchschnittsentgelt), section 154a (3). The level needs it in every year, floor or not. */
export function netAveragePay(before: Pick<Floor, "netPayBefore" | "netShareBefore" | "netShareNow">, payFactor: number): number {
  return round(before.netPayBefore * payFactor * round(before.netShareNow / before.netShareBefore, 4), 2);
}

/** Pension level before tax, section 154a (1): the standard pension against net average pay, both after contributions. */
export function pensionLevel(value: number, netSharePension: number, netPay: number): number {
  const pension = round(value * STANDARD_PENSION, 2);
  return round((pension - round(pension * (1 - netSharePension), 2)) / netPay, 4);
}

/** Section 68 (2): pay before last, corrected by how insured pay grew that year against all pay. Whole euros. */
export function payBeforeLast({ pay, rules }: Pick<ValueInputs, "pay" | "rules">): number {
  if (!rules.insuredPayCorrection) return pay.beforeLast;
  return round((pay.beforeLast * pay.beforeLastThen * pay.insuredThirdLast) / (pay.thirdLastThen * pay.insuredBeforeLast), 0);
}

function payFactor(inputs: ValueInputs): number {
  return round(inputs.pay.last / payBeforeLast(inputs), 4);
}

/** Section 68 (3): what contributions and the share for private saving leave of pay, against the year before. */
function rateFactor({ rate, saving }: ValueInputs): number {
  return round((1 - saving.last - rate.last) / (1 - saving.beforeLast - rate.beforeLast), 4);
}

/** Section 68 (4): the more pensioners per contributor, the smaller the factor. The ratios have four digits themselves. */
function ageingFactor({ ratio, rules }: ValueInputs): number {
  return round((1 - round(ratio.last, 4) / round(ratio.beforeLast, 4)) * rules.ageingWeight + 1, 4);
}

/** Section 255e (2): the value that gives the guaranteed level. */
function valueForFloor(floor: Floor, payFactor: number): { netPay: number; byFloor: number } {
  const netPay = netAveragePay(floor, payFactor);
  return { netPay, byFloor: roundUpToCent((floor.level * netPay) / (floor.netSharePension * STANDARD_PENSION)) };
}

/** Section 68a (1). Until 2009 the guarantee held off the damping factors only: falling pay still lowered the value. */
function lowestAllowed({ valueBefore, rules }: ValueInputs, payFactor: number): number {
  if (rules.guarantee === "none") return 0;
  return rules.guarantee === "no cut at all" ? valueBefore : Math.min(valueBefore, round(valueBefore * payFactor, 2));
}

/** Which rule sets the value: "no cut" means that the guarantee decided, "floor" that the value is `byFloor` (0 if there is no floor). */
function decide(inputs: ValueInputs, byFormula: number, lowest: number, byFloor: number): Paid & Pick<ValueResult, "rule"> {
  const { valueBefore, catchUpBefore, rules, floor } = inputs;
  if (rules.fixedRise !== undefined) return { value: round(valueBefore * (1 + rules.fixedRise), 2), catchUp: catchUpBefore, rule: "fixed by law" };
  if (floor?.following) {
    // Sections 255i and 255h (6): the formula is suspended and nothing is left to make up.
    return byFloor < valueBefore ? { value: valueBefore, catchUp: 1, rule: "no cut" } : { value: byFloor, catchUp: 1, rule: "floor" };
  }
  const paid = afterCatchUp(inputs, byFormula, lowest, byFloor);
  if (byFloor >= paid.value) return { value: byFloor, catchUp: paid.catchUp, rule: "floor" };
  return { ...paid, rule: byFormula < lowest ? "no cut" : "formula" };
}

/** Sections 68a and 255h: a skipped cut is remembered, and made up when the formula gives a rise above the floor. */
function afterCatchUp(inputs: ValueInputs, byFormula: number, lowest: number, byFloor: number): Paid {
  const { valueBefore, catchUpBefore, rules } = inputs;
  // Section 255g of 2018 sets it to 1, whatever was left from before.
  if (rules.catchUp === "off") return { value: Math.max(byFormula, lowest), catchUp: 1 };
  if (byFormula < lowest) return { value: lowest, catchUp: round(catchUpBefore * round(byFormula / lowest, 4), 4) };
  const nothingToDo = rules.catchUp === "record only" || catchUpBefore >= 1 || byFormula <= Math.max(valueBefore, byFloor);
  if (nothingToDo) return { value: byFormula, catchUp: catchUpBefore };
  return rules.catchUp === "halve rises" ? payHalfTheRise(inputs, byFormula) : makeUpAtOnce(inputs, byFormula, byFloor);
}

/** Factor for half of the rise by the formula (hälftiger Anpassungsfaktor), section 68a (3) sentence 2. */
export function halvedRise(valueBefore: number, byFormula: number): number {
  return round((round(byFormula / valueBefore, 4) - 1) / 2 + 1, 4);
}

/** Section 68a (3), 2011 to 2018 and again after 2031: half of the rise, or more in the year in which less is enough to clear the rest. */
function payHalfTheRise({ valueBefore, catchUpBefore }: ValueInputs, byFormula: number): Paid {
  const half = halvedRise(valueBefore, byFormula);
  const catchUp = round(catchUpBefore * half, 4);
  if (catchUp <= 1) return { value: round(valueBefore * half, 2), catchUp };
  return { value: round(valueBefore * round(round(byFormula / valueBefore, 4) * catchUpBefore, 4), 2), catchUp: 1 };
}

/** Section 255h (3) and (4), since 2022: everything at once, but a rise is cut by half at most and never below the floor. */
function makeUpAtOnce({ valueBefore, catchUpBefore }: ValueInputs, byFormula: number, byFloor: number): Paid {
  const allMadeUp = round(byFormula * catchUpBefore, 2);
  const value = Math.max(byFloor, round(valueBefore * halvedRise(valueBefore, byFormula), 2), allMadeUp);
  return { value, catchUp: value === allMadeUp ? 1 : round(catchUpBefore * round(byFormula / value, 4), 4) };
}
