// The Netherlands for comparing countries: the basic pension for everybody and an account from work, which nearly every employee has by collective agreement.
import { readFileSync } from "node:fs";
import type { Country, Economy, Pension, WorkingLife } from "../../packages/lives/index.ts";
import { basicPension, pensionAgeOf } from "../../rules/nl/pension/basic.ts";
import { ALL_KNOWN, amountIn, fixed, valueOn, type KnownOn } from "../../rules/nl/pension/law.ts";
import { account, costOfPension, insuredPay, type Scheme, type YearOfPay } from "../../rules/nl/pension/works.ts";

/** What the law leaves to employers, unions and funds, and which day's law counts. */
export type Setting = {
  readonly knownOn: KnownOn;
  /** Share of insured pay that goes into the account. */
  readonly rate: number;
  /** The threshold agreed by a scheme, or the one of the tax rules. */
  readonly threshold: "scheme_threshold" | "works_threshold_tax";
  /** What the account earns above prices while the pension is paid. The law lets funds count on little more than safe interest (art. 63a Pensioenwet). */
  readonly realReturnAfterStart: number;
  /** Share left after the cost of turning savings into a pension. */
  readonly kept: number;
};

const FIRST_YEAR = 2024;
/** The same people in every country have always lived there, so the basic pension is full. */
const INSURED_YEARS = fixed("basic_years");

const oecd = readFileSync(new URL("../../data/facts/oecd-pensions/figures/oecd.csv", import.meta.url), "utf8").split("\n").map((line) => line.split(","));

/** A figure of the edition of 2025 of "Pensions at a Glance". */
export function oecdFigure(figure: string, variant: string, about = "2024", place = "NL"): number {
  const wanted = [figure, place, variant, about];
  const row = oecd.find(([document, ...cells]) => ["pag-2025", "pag-service"].includes(document!) && wanted.every((cell, i) => cells[i] === cell));
  if (!row) throw new Error(`the OECD's figures hold no ${figure} for ${place}, ${variant}, ${about}`);
  return Number(row[5]);
}

const everywhere = (figure: string): number => oecdFigure(figure, "all-countries", "2024", "OECD");

/**
 * The law of today with the contributions of a large fund that already works under it. The account becomes a pension as the OECD assumes, so that it keeps pace
 * with prices. The fund itself counts on safe interest: it starts higher and may then lose purchasing power (README.md).
 */
export const TODAY: Setting = {
  knownOn: ALL_KNOWN,
  rate: fixed("scheme_rate_account"),
  threshold: "scheme_threshold",
  realReturnAfterStart: everywhere("assumption_real_discount"),
  kept: everywhere("assumption_annuity_factor"),
};

function refuseImpossible(life: WorkingLife, startAge: number): void {
  const { name, birthYear, from, pay, births } = life, no = (why: string): never => { throw new Error(`${name}: ${why}`); };
  const whole = Number.isInteger(birthYear) && Number.isInteger(from);
  if (!whole || from < 0) no("birth year and age at the start of work are whole numbers, and nobody works before birth");
  if (pay.some((x) => !Number.isFinite(x) || x < 0)) no("pay is a number and never below zero");
  const regular = pensionAgeOf(birthYear), latest = regular + fixed("works_latest");
  if (!(startAge >= regular)) no(`the basic pension starts at ${regular / 12} and not earlier; only a pension from work could`);
  if (!Number.isInteger(startAge)) no("a pension starts on the first day of a month");
  if (births.some((age) => !(age >= 0 && age < Infinity))) no("children are born during a life");
  if (startAge > latest) no(`a pension from work has to start by ${latest / 12}`);
  if (birthYear + Math.floor(startAge / 12) < FIRST_YEAR) no(`pensions that started before ${FIRST_YEAR} are not worked out here`);
}

/** Years of work until the pension starts. The year of the start counts in part. */
function yearsOfPay({ birthYear, from, pay }: WorkingLife, startAge: number, averagePay: Economy["averagePay"]): YearOfPay[] {
  return pay.flatMap((multiple, i) => {
    const age = from + i, year = birthYear + age, part = Math.min(1, startAge / 12 - age);
    return part > 0 ? [{ year, part, pay: age >= fixed("works_from_age") ? multiple * averagePay(year) : 0 }] : [];
  });
}

/** Years between the last work and the pension: the account goes on earning. */
function restUntil(startAge: number, { birthYear, from, pay }: WorkingLife): YearOfPay[] {
  const end = from + pay.length;
  const length = Math.max(0, Math.ceil(startAge / 12) - end);
  return Array.from({ length }, (_, i) => ({ year: birthYear + end + i, pay: 0, part: Math.min(1, startAge / 12 - end - i) }));
}

function schemeOf(setting: Setting, pay: Economy["averagePay"]): Scheme {
  const yearly = (what: string) => (year: number): number => amountIn(what, year, pay, setting.knownOn);
  return { rate: setting.rate, threshold: yearly(setting.threshold), payLimit: yearly("works_pay_limit") };
}

function pensionOf(setting: Setting, life: WorkingLife, startAge: number, economy: Economy): Pension {
  refuseImpossible(life, startAge);
  const { averagePay, savingsReturn, yearsToLive } = economy, year = life.birthYear + Math.floor(startAge / 12);
  const years = [...yearsOfPay(life, startAge, averagePay), ...restUntil(startAge, life)];
  const saved = account(years, schemeOf(setting, averagePay), savingsReturn);
  const cost = costOfPension({ yearsToLive: yearsToLive(startAge / 12, year), realReturn: setting.realReturnAfterStart, kept: setting.kept });
  const basic = basicPension("single", year, (startAge % 12) + 1, INSURED_YEARS, averagePay, setting.knownOn);
  return { startAge, parts: { basic, works: saved / cost } };
}

/** Table 8.1, page 223 of the edition of 2025: contributions to works pensions by the employee and by both. The fund leaves the split to each branch. */
const OECD_EMPLOYEE = 0.062, OECD_BOTH = 0.186;

/** Average pay of 2024, the last known one, carried to 2026 with the minimum wage, which by law follows agreed pay. */
function averagePay2026(): number {
  const wageIn = (year: number): number => (valueOn("minimum_wage", `${year}-01-01`) + valueOn("minimum_wage", `${year}-07-01`)) / 2;
  return (oecdFigure("average_pay", "average-worker") * wageIn(2026)) / wageIn(2024);
}

/** Rates of 2026 for every year: the amounts move with pay, so the shares stay. */
function contributions(): ReturnType<Country["contributions"]> {
  const pay = averagePay2026(), on = "2026-01-01";
  const works = (valueOn("scheme_rate_total", on) * insuredPay(pay, valueOn("scheme_threshold", on), valueOn("works_pay_limit", on))) / pay;
  const byEmployee = OECD_EMPLOYEE / OECD_BOTH;
  const basic = (valueOn("basic_rate", on) * Math.min(pay, valueOn("basic_rate_limit", on))) / pay;
  return { employee: { basic, works: works * byEmployee }, employer: { works: works * (1 - byEmployee) } };
}

export const countryWith = (setting: Setting): Country => ({
  place: "NL",
  currency: "EUR",
  regularAge: pensionAgeOf,
  pensionOf: (life, startAge, economy) => pensionOf(setting, life, startAge, economy),
  contributions,
});

export const country: Country = countryWith(TODAY);
