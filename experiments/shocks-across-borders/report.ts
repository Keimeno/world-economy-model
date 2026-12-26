// The scored part as text. The rehearsal and the locked run use the same code, so that nothing is new when the locked file is opened.
import { title } from "./cases.ts";
import { forecast, learn, mean, NAMES, score, VERSIONS, type Case, type Forecast, type Score, type Version } from "./model.ts";

export const n = (x: number, digits = 2): string => (Number.isFinite(x) ? x.toFixed(digits).replace(/^-(0\.?0*)$/, "$1") : "none");
export const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [`| ${head.join(" | ")} |`, `|${head.map(() => " --- |").join("")}`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const percent = (x: number) => `${Math.round(x * 100)}%`;

/** The effect of the version in the earlier American shocks, used for the later one (DETAILS.md, 12). */
export function earlier(learning: readonly Case[], scored: readonly Case[]) {
  return [{ from: ["2001"], to: "2008" }, { from: ["2001", "2008"], to: "tariffs" }].map(({ from, to }) => {
    const before = learn("4", learning.filter((c) => from.includes(c.shock))), slope = before.lines[0]!.fit.effects.at(-1)!;
    const later = learning.filter((c) => c.shock === to), { cuts, averages } = learn("2", later);
    const size = (c: Case) => slope * (Math.min(c.exposure[0]!, cuts.get(to)![0]!) / averages.get(to)![0]! - 1);
    const known = mean(later.map((c) => c.miss)), past = mean(from.map((s) => mean(learning.filter((c) => c.shock === s).map((c) => c.miss))));
    const cases = scored.filter((c) => c.shock === to), distance = (f: (c: Case) => number) => mean(cases.map((c) => Math.abs(f(c) - c.miss)));
    return { from, to, slope, known, past, cases: cases.length, knownWith: distance((c) => known + size(c)), knownWithout: distance(() => known),
      realWith: distance((c) => past + size(c)), realWithout: distance(() => past), zero: distance(() => 0) };
  });
}

export type Prices = { readonly version: Version; readonly all: Score; readonly calm: Score };
export function prices(chosen: Version, learning: readonly Case[], scored: readonly Case[]): Prices {
  const version = chosen === "4" ? "2" : chosen, calm = (c: Case) => c.expected <= 20;
  const one = (l: readonly Case[], s: readonly Case[]) => score(forecast(version, l), forecast("rival", l), s);
  return { version, all: one(learning, scored), calm: one(learning.filter(calm), scored.filter(calm)) };
}

/** The chosen version with all exposures taken out (DETAILS.md, 16). */
function withoutExposure(version: Version, learning: readonly Case[]): Forecast {
  const bare = (c: Case): Case => ({ ...c, exposure: [] }), own = forecast(version === "4" ? "2" : version, learning.map(bare));
  return { predict: (c) => own.predict(bare(c)), range: (c) => own.range(bare(c)) };
}

export type Result = { readonly version: Version; readonly counted: Score; readonly others: Readonly<Record<string, Score>>;
  readonly withoutGermany: Score | null; readonly growthAlone: Score; readonly withoutHonduras: Score;
  readonly earlier: ReturnType<typeof earlier>; readonly prices: Prices };
type Cases = readonly Case[];
export function result(chosen: Version, learning: Cases, scored: Cases, priceLearning: Cases, priceScored: Cases): Result {
  const rival = forecast("rival", learning), others = Object.fromEntries(VERSIONS.map((v) => [v, score(forecast(v, learning), rival, scored)]));
  const rest = scored.filter((c) => c.place !== "DE");
  const noHonduras = learning.filter((c) => c.place !== "HN");
  return { growthAlone: score(withoutExposure(chosen, learning), rival, scored),
    withoutHonduras: score(forecast(chosen, noHonduras), forecast("rival", noHonduras), scored),
    version: chosen, counted: others[chosen]!, others, withoutGermany: rest.length === scored.length ? null : score(forecast(chosen, learning), rival, rest),
    earlier: earlier(learning, scored), prices: prices(chosen, priceLearning, priceScored) };
}

const perShock = (s: Score) => table(["Shock", "Countries", "Distance", "Rival's distance", "Closer by", "Standard error over regions", "In the range",
  "Width of the range"],
  Object.entries(s.shocks).map(([name, p]) => [title(name), `${p.cases}`, n(p.distance), n(p.rival), n(p.closer), n(p.errorOverRegions), percent(p.inside),
    n(p.width, 1)]));

export function versions(others: Readonly<Record<string, Score>>): string {
  return table(["Version", "Distance", "Divided by the rival's", "Closer than the rival by", "Standard error", "In the range", "Range score",
    "Verdict by the rule"],
    Object.entries(others).map(([v, s]) => [NAMES[v as Version], n(s.distance, 3), n(s.ratio, 3), n(s.closer, 3), n(s.error, 3), percent(s.inside),
      n(s.rangeScore, 1), v === "rival" ? "" : s.verdict]));
}

/** `where`: "locked" or "choosing". */
export function text(r: Result, where: string): string {
  const s = r.counted, half = `${where} countries`;
  return [
    `Version ${NAMES[r.version]}, learned on the learning countries, scored on ${s.cases} cases of ${half}. All distances are points of growth a year.`, "",
    table(["", "Chosen version", "Rival"], [["Average distance, each shock counting the same", n(s.distance, 3), n(s.rival, 3)],
      ["Divided by the rival's", n(s.ratio, 3), "1"],
      ["Closer than the rival by", n(s.closer, 3), ""], ["Standard error over shocks and regions", n(s.error, 3), ""],
      ["for comparison: over shocks alone, regions alone, both crossed", `${n(s.errors.shocks, 3)}, ${n(s.errors.regions, 3)}, ${n(s.errors.both, 3)}`, ""],
      ["Outcomes inside the 80% range (has to be 70 to 90%)", percent(s.inside), percent(s.rivalInside)],
        ["Range score, smaller is better", n(s.rangeScore, 1), n(s.rivalRangeScore, 1)]]),
    "", "## Shown, not counted", "", "**Each shock on its own**", "", perShock(s), "",
    `**All versions on the ${half}.** Only the chosen one counts.`, "", versions(r.others), "",
    `**The chosen version without any exposure,** only with the country's own expected growth: ` +
      `distance ${n(r.growthAlone.distance, 3)}, closer than the rival by ` +
      `${n(r.growthAlone.closer, 3)} (standard error ${n(r.growthAlone.error, 3)}). With the exposures it is ${n(s.distance, 3)}. ` +
      `So the exposures ${s.distance < r.growthAlone.distance ? "bring the forecast closer by" : "make the forecast worse by"} ` +
      `${n(Math.abs(s.distance - r.growthAlone.distance), 3)}.`, "",
    `**Learned without Honduras** (its old growth looks wrong at the World Bank): closer by ` +
      `${n(r.withoutHonduras.closer, 3)} (standard error ${n(r.withoutHonduras.error, 3)}).`, "",
    ...(r.withoutGermany ? [`**Without Germany:** closer by ${n(r.withoutGermany.closer, 3)} (standard error ${n(r.withoutGermany.error, 3)}).`, ""] : []),
    "**The effect of earlier shocks used for a later one.** The effect is in points of growth a year for a country of average exposure.", "",
    table(["Later shock", "Learned from", "Effect", "Distance, average miss known: with exposure", "without", "Real forecast: with exposure",
      "only the average of earlier misses", "the old forecast unchanged"],
      r.earlier.map((e) => [title(e.to), e.from.join(" and "), n(e.slope), n(e.knownWith), n(e.knownWithout), n(e.realWith),
        n(e.realWithout), n(e.zero)])), "",
    `**Consumer prices in the war** (version ${r.prices.version}), points of inflation a year`, "",
    table(["Countries", "Cases", "Distance", "Rival's distance", "Closer by", "Standard error over regions", "In the range"], ([["all", r.prices.all],
      ["expected inflation up to 20%", r.prices.calm]] as const).map(([name, p]) =>
        [name, `${p.cases}`, n(p.distance), n(p.rival), n(p.closer), n(p.error), percent(p.inside)])),
  ].join("\n");
}
