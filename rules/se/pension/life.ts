// How long people live, as the law uses it: how many years a pension is paid, and what the accounts of the dead bring to the living.
import { rule } from "./law.ts";

/** Years still to live by age, if the death rates of one year stayed as they are. */
export type YearsToLive = (age: number) => number;
/** Share of the people of an age who die within a year. */
export type DeathRisk = (age: number) => number;

/** Beyond this age the risk of dying stays the same; so few are left that it changes no pension by a krona. */
export const OLDEST = 100;
const NOBODY_LEFT = 130;

/** The risk of dying behind two neighbouring numbers of years to live. Who dies is taken to live half of that year. */
export const riskFrom = (yearsToLive: YearsToLive): DeathRisk => (age) => {
  if (age >= OLDEST) return Math.min(1, 1 / (yearsToLive(OLDEST) + 0.5));
  const next = yearsToLive(age + 1);
  return (1 + next - yearsToLive(age)) / (next + 0.5);
};

/**
 * Years a pension from this age is paid for, each month counted with its worth today: formula A.8.1 of the Orange report, annex A (62 kap. 35-36 §§ SFB).
 * `worth` is the value today of one krona after so many years, `payday` the part of the month that has passed when it is paid.
 */
export function paidYears(risk: DeathRisk, age: number, worth: (years: number) => number, payday = 0): number {
  const whole = Math.floor(age);
  if (age > whole) return paidYears(risk, whole, worth, payday) * (whole + 1 - age) + paidYears(risk, whole + 1, worth, payday) * (age - whole);
  let alive = 1, sum = 0;
  for (let k = whole; k < NOBODY_LEFT; k += 1) {
    const next = alive * (1 - risk(k));
    for (let month = payday; month < 12; month += 1) sum += (alive + ((next - alive) * month) / 12) * worth(k - whole + month / 12);
    alive = next;
  }
  return sum / 12;
}

/** Divisor of the income pension (delningstal). */
export const incomeDivisor = (risk: DeathRisk, age: number, year: number): number =>
  paidYears(risk, age, (years) => (1 + rule("advance_interest", year)) ** -years);

/** Payment without steps in time, as formula A.9.1 has it. */
export const MID_MONTH = 0.5;

/** Divisor of the premium pension (formula A.9.1): risks as they will be in the years to come, interest less running costs. */
export function premiumDivisor(risk: DeathRisk, age: number, year: number): number {
  const interest = Math.log(1 + rule("premium_interest", year)) - rule("premium_upkeep", year);
  return paidYears(risk, age, (years) => Math.exp(-interest * years), MID_MONTH);
}

/** By how much an account grows in the year in which its owner reaches `age`, because others of the same age died (formula A.4.1, third line). */
export function inheritance(risk: DeathRisk, age: number): number {
  const lived = 1 - risk(age - 1);
  return (1 + lived) / (lived * (2 - risk(age)));
}

/** Target age in whole years from the years to live at 65 (2 kap. 10 b § SFB): in five years of statistics, and in 1994. It holds six years later. */
export const targetAgeFrom = (yearsToLiveAt65: number, in1994: number, year: number): number =>
  Math.round(rule("target_age_start", year) + rule("target_age_share", year) * (yearsToLiveAt65 - in1994));
