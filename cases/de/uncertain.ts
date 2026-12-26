// What is uncertain in a run about German pensions, and where each range comes from: all of it was measured in this project or stands in one of its notes.
// The ranges are what the same methods missed by in the past, or how much a figure has swung.
import { SPREAD } from "../../blocks/pensioners/points.ts";
import { columnName, value as pointOf, type Columns, type Draw, type Range, type Themes, type UncertainPath } from "../../packages/runner/index.ts";
import { table } from "./facts.ts";
import { startAt, surprises, type Sources } from "./forecast.ts";
import { joiningInputs } from "./joining.ts";
import { PRICE_GROWTH } from "./middle.ts";
import { END, START, TODAY, type Chances } from "./outlook.ts";

export type Uncertain = {
  readonly input: Range | UncertainPath;
  /** What a high value means, in words for a reader. */
  readonly about: string;
  /** Where low and high come from. */
  readonly origin: string;
};

/** A place in a range that a block knows itself: 0 = middle, -1 = the 10% point, 1 = the 90% point. */
const PLACE: Range = { low: -1, middle: 0, high: 1 };
/** Standard deviations from the middle to the 90% point. */
const TO_90_PERCENT = 1 / pointOf({ low: -1, middle: 0, high: 1 }, 1);
const YEARS_BACK = 10;

export function uncertainInputs(sources: Sources) {
  const drawing = drawingAtWork();
  return {
    longevity: {
      input: PLACE, about: "how long people live",
      origin: "deathDrift in blocks/people/learn.ts, chosen on forecasts of the past in all of Europe; for Germany since 2005 these ranges were too narrow",
    },
    births: {
      input: PLACE, about: "births per woman", origin: "birthDrift in blocks/people/learn.ts, chosen on forecasts of the past",
    },
    migration: {
      input: PLACE, about: "how many more people come than leave, every year",
      origin: "moveSpread and swingShare in blocks/people/learn.ts, from past swings by age",
    },
    work: {
      input: PLACE, about: "share of people at work, all ages together",
      origin: "yearly swings of men of 25 to 54 since 1999 (blocks/work/rates.ts); they held in 8 of 10 cases abroad and in 1 of 10 for Germany",
    },
    points: {
      input: PLACE, about: "pension points per person from one birth year to the next",
      origin: `SPREAD.growth in blocks/pensioners/points.ts, ${100 * SPREAD.growth}% a birth year, fitted to forecasts of up to 10 years, `
        + "so the surprise stops growing after 10 birth years",
    },
    pay: {
      input: paySwings(sources), about: "growth of pay",
      origin: "surprises() in cases/de/forecast.ts: swings of the ten closed years before the report of 2026",
    },
    prices: {
      input: priceSwings(sources), about: "growth of consumer prices",
      origin: "swings of 2016 to 2025 (data/facts/de-pensions, price_growth), worked out like those of pay; middle: autumn projection until 2028, then 2%",
    },
    worksOn: {
      input: { low: 0.3, middle: 0.5, high: 0.75, min: 0, max: 1 }, about: "how much of a later pension age turns into longer work",
      origin: "research/policy-tax-work/pension-age-rise-keeps-half-at-work.md: employment +8.4 (4.7 to 12.1) for 16.1 points fewer pensioners; "
        + "a Dutch study there finds 16 of 51",
    },
    drawsBefore: {
      input: drawing.before, about: "how many of those who work longer before the regular age draw their pension all the same",
      origin: "data/facts/de-coverage, end of 2025. Low: share of all insured employees from 60 on; middle: pensioners with an insured job only against "
        + "insured employees of 63 to 65 in June; high: share in small jobs. Who draws a pension in extra work has not been measured",
    },
    drawsAfter: {
      input: drawing.after, about: "how many of those who work past the regular age draw their pension all the same",
      origin: "data/facts/de-coverage, share of employees past the regular age who draw an old-age pension. Low: insured jobs in 2021; middle: insured jobs "
        + "in 2025, between the two ways to count; high: small jobs in 2025",
    },
    // They decide only where new self-employed people have to join.
    ...joiningInputs(),
  } as const satisfies Readonly<Record<string, Uncertain>>;
}
export type Name = keyof ReturnType<typeof uncertainInputs>;

/** What moves together: 1 and -1 give the direction. The others have no partner. */
export const THEMES: Themes = {
  "strong economy": { work: 1, migration: 1, pay: 1, prices: 1 },
  "healthy old age": { longevity: 1, worksOn: 1 },
};

/** Who has a job and draws an old-age pension, as counted on the same day by the pension insurance and the employment agency. */
function drawingAtWork(): { readonly before: Range; readonly after: Range } {
  const rows = new Map(table("de-coverage/figures/coverage.csv").map((r) => [[r.figure, r.variant, r.about].join(), Number(r.value)]));
  const figure = (name: string, who: string, day: string): number => {
    const found = rows.get([name, who, day].join());
    if (found === undefined) throw new Error(`coverage.csv: no ${name} for ${who} on ${day}`);
    return found;
  };
  const share = (who: string, day = "2025-12-31") => figure("share_drawing_pension", who, day);
  const employees = [63, 64, 65].reduce((all, age) => all + figure("employees", `${age}/both/insured`, "2025-06-30"), 0);
  const limits = { min: 0, max: 1 };
  return {
    before: {
      ...limits, low: share("60-regular/both/insured-high"), high: share("60-regular/both/marginal"),
      middle: figure("pensioners_at_work", "before-regular/both/insured-only", "2025-12-31") / employees,
    },
    after: {
      ...limits, low: share("regular+/both/insured-low", "2021-12-31"), high: share("regular+/both/marginal"),
      middle: (share("regular+/both/insured-low") + share("regular+/both/insured-high")) / 2,
    },
  };
}

/** The same ranges as in the replays, for all years until 2070. */
function paySwings(sources: Sources): UncertainPath {
  const swings = surprises(startAt(START, sources)).pay;
  return { ...swings, trend: years(START + 1).map(() => 0) };
}

function priceSwings({ ledger }: Sources): UncertainPath {
  const actual = (year: number) => ledger.known("price_growth", year, { place: "DE", world: TODAY })?.value;
  const past = Array.from({ length: YEARS_BACK }, (_, i) => actual(START - YEARS_BACK + i));
  if (!past.every((x) => x !== undefined)) throw new Error("the growth of prices of the last ten years is missing");
  const swing = spread(past), around = (deviation: number): Range => ({ low: -deviation * TO_90_PERCENT, middle: 0, high: deviation * TO_90_PERCENT });
  return { from: START + 1, trend: years(START + 1).map((year) => usualPrices(ledger, year)), levelError: around(swing / Math.sqrt(YEARS_BACK)),
    yearlyError: around(swing), memory: 0 };
}

/** The government's projection as far as it goes, then the middle case. */
export const usualPrices = (ledger: Sources["ledger"], year: number): number =>
  ledger.known("price_growth", year, { place: "DE", world: TODAY, variant: "government" })?.value ?? PRICE_GROWTH;

const years = (from: number): number[] => Array.from({ length: END - from + 1 }, (_, i) => from + i);

/** Standard deviation, counted for a sample. */
function spread(list: readonly number[]): number {
  const mean = list.reduce((sum, x) => sum + x, 0) / list.length;
  return Math.sqrt(list.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (list.length - 1));
}

/** One draw in the words of the outlook. */
export const chancesOf = (draw: Draw): Chances => ({
  longevity: draw("longevity"), births: draw("births"), migration: draw("migration"), work: draw("work"), points: draw("points"),
  pay: (year) => draw("pay", year), worksOn: draw("worksOn"), drawsBefore: draw("drawsBefore"), drawsAfter: draw("drawsAfter"),
  prices: (year) => draw("prices", year),
  selfEmployed: () => ({ replaced: draw("selfEmployedReplaced"), joins: draw("selfEmployedJoin"), pay: draw("selfEmployedPay") }),
});

/** The middle of every input, read like a draw. */
export function middleDraw(inputs: Readonly<Record<string, Range | UncertainPath>>): Draw {
  return (name, year) => {
    const input = inputs[name], middle = input && ("trend" in input ? input.trend[year! - input.from] : input.middle);
    if (middle === undefined) throw new Error(`nothing is uncertain about "${name}"${year === undefined ? "" : ` in ${year}`}`);
    return middle;
  };
}

/** One column per input for ranks(): of a path its average up to a year, because single years hardly count. */
export function summed(inputs: Readonly<Record<string, Range | UncertainPath>>, drawn: Columns, until: number): Columns {
  return Object.fromEntries(Object.entries(inputs).map(([name, input]) => {
    if (!("trend" in input)) return [name, drawn[name]!];
    const columns = input.trend.map((_, i) => input.from + i).filter((year) => year <= until).map((year) => drawn[columnName(name, year)]!);
    return [name, columns[0]!.map((_, i) => columns.reduce((sum, column) => sum + column[i]!, 0) / columns.length)];
  }));
}
