// The OECD's average earner under our rules, with the OECD's own assumptions: is each country's law right? (Pensions at a Glance 2025, tables 3.4 and 4.1.)
// Born 2002, work from 22 to the age the OECD gives. The tests in cases/<country> explain every gap; here the six stand side by side.
import { country as austria } from "../../cases/at/country.ts";
import { country as germany } from "../../cases/de/country.ts";
import { countryWith as denmarkWith } from "../../cases/dk/country.ts";
import { country as france } from "../../cases/fr/country.ts";
import { countryWith as netherlandsWith, oecdFigure } from "../../cases/nl/country.ts";
import { OECD_ECONOMY, OECD_SETTING } from "../../cases/nl/oecd.ts";
import { country as sweden } from "../../cases/se/country.ts";
import { oecdEconomy } from "../../cases/se/economy.ts";
import { ofLastPay, steadyLife, type Country, type Economy } from "../../packages/lives/index.ts";
import { withAmountsOf } from "../../rules/dk/pension/law.ts";
import { everywhere, type Place } from "./economy.ts";
import figures from "./figures.json" with { type: "json" };
import { FROM, KEPT } from "./systems.ts";

const RULES_OF = 2024;
/** Not printed by the OECD: it follows from its table of pension wealth (cases/dk/README.md and its test). */
const DANISH_YEARS = 16.929;

const ageOf = (place: Place): number => 12 * oecdFigure("retirement_age_normal", "starting-work/men", `${RULES_OF}`, place);

/** Pay and prices from the OECD's average pay of 2024 on. Germany, Austria and France never ask how long people live. */
export function theirEconomy(place: Place): Economy {
  if (place === "SE") return oecdEconomy();
  if (place === "NL") return OECD_ECONOMY;
  const pay = oecdFigure("average_pay", "average-worker", `${RULES_OF}`, place), growth = 1 + everywhere("assumption_pay_growth");
  const prices = 1 + everywhere("assumption_price_growth");
  return {
    averagePay: (year) => pay * growth ** (year - RULES_OF),
    prices: (year) => prices ** (year - RULES_OF),
    savingsReturn: () => prices * (1 + everywhere("assumption_real_return")) - 1,
    yearsToLive: () => {
      if (place === "DK") return DANISH_YEARS;
      throw new Error(`the law of ${place} does not ask how long people live`);
    },
  };
}

/** The law as the OECD had it: in the Netherlands and Denmark the amounts and contributions of 2024. */
const LAWS: Readonly<Record<Place, Country>> = {
  DE: germany, AT: austria, NL: netherlandsWith(OECD_SETTING), FR: france, SE: sweden,
  DK: denmarkWith({ law: withAmountsOf(RULES_OF), regularAge: () => ageOf("DK"), kept: KEPT }),
};

/** First pension against last pay. */
export function shareInTheirEconomy(place: Place, pay = 1): number {
  const age = ageOf(place), life = steadyLife("OECD", everywhere("birth_year"), FROM, age, pay), economy = theirEconomy(place);
  return ofLastPay(LAWS[place].pensionOf(life, age, economy), life, economy);
}

export const printed = (place: Place, pay = 1): number => oecdFigure("replacement_gross", `mandatory/pay-${pay}/men`, `${RULES_OF}`, place);

/** The OECD divides German pay by a provisional average pay of the law for 2024; the final one is higher. So its workers earn more points than ours. */
export const germanyWithTheirAverage = (finalAverage: number): number =>
  (shareInTheirEconomy("DE") * finalAverage) / figures.germanAverageOfOecd.euros;
