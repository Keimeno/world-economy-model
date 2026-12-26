// One life in the Danish pension system: public pension, ATP and the pension of the collective agreements, all starting on the same day.
// The pension from savings could start three years before the public one; that is left out.
import type { Economy, Pension, WorkingLife } from "../../../packages/lives/index.ts";
import { rateIn, rule, type Law } from "./law.ts";
import { amountsOf, supplementLeft, waitingShare } from "./public.ts";
import { savingsPensions } from "./savings.ts";

/** Refuses lives that nobody can have. */
function check({ name, birthYear, from, pay }: WorkingLife, startAge: number): void {
  const whole = [birthYear, from, startAge].every(Number.isInteger);
  if (!whole || from < 0 || pay.some((amount) => !(amount >= 0 && Number.isFinite(amount)))) throw new Error(`${name}: not a possible life`);
}

/** Months put off that count: only those of years with work (§ 15 d). Work is taken to be the 750 hours a year that the law asks for. */
function monthsPutOff({ from, pay }: WorkingLife, regular: number, startAge: number): number {
  const months = Array.from({ length: startAge - regular }, (_, i) => regular + i);
  return months.filter((month) => (pay[Math.floor(month / 12) - from] ?? 0) > 0).length;
}

/** The public pension a month: basic amount and what is left of the supplement, both higher if they were put off (§ 15 f). */
function publicPension(law: Law, life: WorkingLife, regular: number, startAge: number, economy: Economy, otherIncome: number) {
  const year = life.birthYear + Math.floor(startAge / 12), amounts = amountsOf(law, year, economy), months = monthsPutOff(life, regular, startAge);
  const age = Math.min(startAge / 12, rule(law, "lastAgeInTable"));
  const share = months === 0 ? 0 : waitingShare(months, Math.floor(12 * economy.yearsToLive(age, year)));
  const withWaiting = (perMonth: number): number => perMonth + Math.round(perMonth * share);
  return { basic: withWaiting(amounts.basic / 12), supplement: withWaiting(supplementLeft(law, amounts, otherIncome)) };
}

/** Monthly pension at the start, before tax. `kept`: share of savings left after turning them into a pension. */
export function pensionOf(law: Law, regular: number, life: WorkingLife, startAge: number, economy: Economy, kept: number): Pension {
  check(life, startAge);
  if (startAge < regular) throw new Error(`${life.name}: no public pension at ${startAge / 12}, only from ${regular / 12} on`);
  if (startAge > regular + rule(law, "mostMonthsPutOff")) throw new Error(`${life.name}: the public pension can be put off by 120 months at most`);
  const { atp, occupational } = savingsPensions(law, life, startAge, economy, kept);
  const parts = { ...publicPension(law, life, regular, startAge, economy, atp + occupational), atp: atp / 12, occupational: occupational / 12 };
  return { startAge, parts };
}

/** What is paid in on average pay, as shares of it. The public pension is paid from taxes. `averagePay`: kroner in the same year. */
export function contributionRates(law: Law, year: number, averagePay: number) {
  const whole = rateIn(law, "occupationalContribution", year), own = rule(law, "occupationalEmployeeShare", `${year}-07-01`);
  const atp = (12 * rateIn(law, "atpContribution", year)) / averagePay, ownAtp = rule(law, "atpEmployeeShare");
  return { employee: { atp: atp * ownAtp, occupational: own }, employer: { atp: atp * (1 - ownAtp), occupational: whole - own } };
}
