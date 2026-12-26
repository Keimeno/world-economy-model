// The economy the OECD assumes, for the test against its figures, and years to live from the country's own deaths.
import { readFileSync } from "node:fs";
import { bySex, readHistory, type Ages, type BySex, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { learn, pastDeathRates } from "../../blocks/people/learn.ts";
import { deathRates, lifeExpectancy, type Path } from "../../blocks/people/project.ts";
import type { Economy } from "../../packages/lives/index.ts";

const read = (path: string): string => readFileSync(new URL(`../../data/facts/${path}`, import.meta.url), "utf8");
const cells = read("oecd-pensions/figures/oecd.csv").split("\n").map((line) => line.split(","));

const figureOf = (doc: string, figure: string, place: string, variant: string, about: string): number => {
  const row = cells.find((cell) => [doc, figure, place, variant, about].every((wanted, i) => cell[i] === wanted));
  if (!row) throw new Error(`not recorded: ${figure} ${place} ${variant} ${about}`);
  return Number(row[5]);
};
/** One figure of "Pensions at a Glance 2025", rules of 2024. */
export const oecd = (figure: string, variant: string, place = "SE"): number => figureOf("pag-2025", figure, place, variant, "2024");
/** The same report as the OECD's data service gives it. */
const serviceFigure = (figure: string, variant: string, year: number): number => figureOf("pag-service", figure, "SE", variant, `${year}`);

type Tables = { readonly history: History; readonly path: Path };
const tables = (): Tables => {
  const history = readHistory(JSON.parse(read("people/SE.json")) as PlaceFile), known = Math.max(...history.deaths.keys()) + 1;
  return { history, path: learn(history, known).middle };
};

/**
 * Years to live at an age if the death rates of the year stayed, men and women together. Past years as counted, five years together because the law does the
 * same; later ones by the middle path of blocks/people, with `pace` times its fall of death rates.
 */
export function yearsToLive(pace = 1, { history, path }: Tables = tables()): Economy["yearsToLive"] {
  const { longevity } = path, last = longevity.year, known = new Map<number, number[]>();
  const slower = { ...path, longevity: { ...longevity, fall: bySex((sex) => longevity.fall[sex].map((fall) => fall * pace)) } };
  const ratesIn = (year: number): BySex<Ages> =>
    year > last ? deathRates(slower, year) : pastDeathRates(history, ...[-2, -1, 0, 1, 2].map((step) => year + step).filter((counted) => counted <= last));
  return (age, year) => {
    let row = known.get(year);
    if (!row) {
      const { men, women } = ratesIn(year);
      known.set(year, (row = Array.from(men, (_, at) => (lifeExpectancy(men, at) + lifeExpectancy(women, at)) / 2)));
    }
    return row[age]!;
  };
}

/** The same, with death rates that fall just fast enough for the years to live at 65 that the OECD gives for 2065. */
function oecdYearsToLive(): Economy["yearsToLive"] {
  const age = 65, year = 2065, basis = tables();
  const aim = (serviceFigure("life_expectancy_65", "men", year) + serviceFigure("life_expectancy_65", "women", year)) / 2 - age;
  let slow = 0, fast = 2;
  for (let step = 0; step < 20; step += 1) {
    const pace = (slow + fast) / 2;
    if (yearsToLive(pace, basis)(age, year) < aim) slow = pace;
    else fast = pace;
  }
  return yearsToLive(fast, basis);
}

/** Pages 162 and 219 of the report: pay and prices grow evenly, savings earn 2.5% above prices. Other shares can be tried, all but `prices` above prices. */
export function oecdEconomy(tried: { readonly pay?: number; readonly prices?: number; readonly savings?: number } = {}): Economy {
  const all = (figure: string): number => oecd(figure, "all-countries", "OECD"), averagePay = oecd("average_pay", "average-worker");
  const inflation = 1 + (tried.prices ?? all("assumption_price_growth")), growth = inflation * (1 + (tried.pay ?? all("assumption_real_pay_growth")));
  return {
    averagePay: (year) => averagePay * growth ** (year - 2024),
    prices: (year) => inflation ** (year - 2024),
    savingsReturn: () => inflation * (1 + (tried.savings ?? all("assumption_real_return"))) - 1,
    yearsToLive: oecdYearsToLive(),
  };
}
