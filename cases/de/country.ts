// Germany in the form that every country has (packages/lives): the statutory pension alone. Works pensions and private ones are voluntary here.
//
// The law knows an average pay of its own, that of all insured people with part-time work in it (2024: 47,085 euros). The average pay of the economy is that
// of a full-time year, about a third more. So a life is first turned into multiples of the law's average, and those are its points.
import type { Country, Economy, Pension, WorkingLife } from "../../packages/lives/index.ts";
import { agesFor, earnedAt, grossPension, payFigures, type Life } from "../../rules/de/pension/points.ts";
import { openSources } from "./forecast.ts";
import { MIDDLE } from "./middle.ts";
import { END, outlook, START, type Scenario } from "./outlook.ts";
import { readPast } from "./typical-lives.ts";

/** The last year with a final average pay in the law. Later ones follow the pay of the economy, as they do in the forecast of the pension value. */
const LAST_PAY = START - 1;
/** The pension value of 1 July holds from then on, so in the first half of a year that of the year before is paid. */
const JULY = 6;

type Forecast = {
  /** What one point pays in the year from 1 July on, as a share of the law's average pay of the year. After 2070 it stays. */
  readonly pointOfPay: (year: number) => number;
  readonly rate: (year: number) => number;
};

function forecastOf(changes: Partial<Scenario>): Forecast {
  const sources = openSources(), { rows, growthOfPay } = outlook(sources, { ...MIDDLE, ...changes }), past = readPast(sources).rates;
  let pay = payFigures(LAST_PAY).averagePay;
  const shares = rows.map(({ value, year }) => (12 * value) / (pay *= 1 + growthOfPay(year)));
  const index = (year: number): number => Math.min(year, END) - START;
  return {
    pointOfPay: (year) => {
      const share = shares[index(year)];
      if (share === undefined) throw new Error(`the pension value is worked out from ${START} on, not for ${year}`);
      return share;
    },
    rate: (year) => {
      const rate = year <= START ? past.get(year) : rows[index(year)]!.accounts.rate;
      if (rate === undefined) throw new Error(`no contribution rate for ${year}`);
      return rate;
    },
  };
}

/** The law's average pay in euros, in an economy with its own growth of pay. */
export const averageOfLaw = (year: number, { averagePay }: Economy): number =>
  year <= LAST_PAY ? payFigures(year).averagePay : (payFigures(LAST_PAY).averagePay * averagePay(year)) / averagePay(LAST_PAY);

function check({ name, birthYear, from, pay, births }: WorkingLife, startAge: number): void {
  const whole = [birthYear, from, startAge].every(Number.isInteger), possible = (list: readonly number[]) => list.every((x) => x >= 0 && x < Infinity);
  if (!whole || from < 0 || !possible(pay) || !possible(births)) throw new Error(`${name}: not a possible life`);
}

/** Work after the start of the pension earns nothing here: earnedAt() counts the months before it. */
function pensionOf({ pointOfPay }: Forecast, life: WorkingLife, startAge: number, economy: Economy): Pension {
  check(life, startAge);
  const { name, birthYear, from, births } = life, year = birthYear + Math.floor(startAge / 12), inLaw = (y: number) => averageOfLaw(y, economy);
  const pay = life.pay.map((multiple, i) => (multiple * economy.averagePay(birthYear + from + i)) / inLaw(birthYear + from + i));
  const own: Life = { name, birthYear, workFrom: from * 12, pay, births: births.map((age) => Math.round(age * 12)) };
  const { points, total, factor } = earnedAt(own, startAge);
  if (factor === undefined) throw new Error(`${name}: no pension at ${startAge / 12}, the regular age is ${agesFor(birthYear).regular / 12}`);
  const valueOf = startAge % 12 < JULY ? year - 1 : year, value = (pointOfPay(valueOf) * inLaw(valueOf)) / 12;
  const whole = grossPension(total, factor, value), without = grossPension(total - points.longService, factor, value);
  return { startAge, parts: { points: without, longService: Math.round(100 * (whole - without)) / 100 } };
}

export type GermanCountry = Country & Pick<Forecast, "pointOfPay">;

/** `changes`: another course of migration, work or length of life in the forecast of the pension value and the contribution rate. */
export function countryWith(changes: Partial<Scenario> = {}): GermanCountry {
  let made: Forecast | undefined;
  const forecast = (): Forecast => (made ??= forecastOf(changes));
  return {
    place: "DE",
    currency: "EUR",
    regularAge: (birthYear) => agesFor(birthYear).regular,
    pensionOf: (life, startAge, economy) => pensionOf(forecast(), life, startAge, economy),
    pointOfPay: (year) => forecast().pointOfPay(year),
    // Average pay lies below the ceiling, and employer and employee pay half each (§ 168 SGB VI).
    contributions: (year) => ({ employee: { points: forecast().rate(year) / 2 }, employer: { points: forecast().rate(year) / 2 } }),
  };
}

export const country: GermanCountry = countryWith();
