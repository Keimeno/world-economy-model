// Learns, rehearses the scoring on the choosing countries and makes the choice. Writes results/open.md and results/choice.json.
//   node experiments/shocks-across-borders/open.ts
import { writeFileSync } from "node:fs";
import { cases, file, inputs, PRICES, SHOCKS, title } from "./cases.ts";
import { chance } from "./chance.ts";
import { choose, forecast, learn, mean, NAMES, score, shocksOf, VERSIONS, type Case, type Version } from "./model.ts";
import { n, result, table, text, versions } from "./report.ts";

const learning = cases("learn", "outcomes.csv"), choosing = cases("choose", "outcomes.csv");
const priceLearning = cases("learn", "outcomes.csv", [PRICES]), priceChoosing = cases("choose", "outcomes.csv", [PRICES]);
const chosen = choose(learning, choosing), rehearsal = result(chosen, learning, choosing, priceLearning, priceChoosing);

/** Average distance on the learning countries themselves, and with the country itself left out. */
const onLearning = (version: Version) => {
  const places = [...new Set(learning.map((c) => c.place))], whole = learn(version, learning);
  const left = new Map(places.map((p) => [p, learn(version, learning.filter((c) => c.place !== p))]));
  const by = (f: (c: Case) => number) => shocksOf(learning).map((s) => mean(learning.filter((c) => c.shock === s).map((c) => Math.abs(f(c) - c.miss))));
  return { itself: by(whole.predict), without: by((c) => left.get(c.place)!.predict(c)) };
};
const tried = VERSIONS.map((v) => ({ v, ...onLearning(v), choosing: rehearsal.others[v]! }));

const effects = (group: readonly Case[], list: readonly Version[]) => list.flatMap((v) => {
  const { lines, cuts, averages } = learn(v, group);
  return lines.flatMap((l) => {
    const byCountry = l.fit.errors(l.cases.map((c) => c.place)), byRegion = l.fit.errors(l.cases.map((c) => c.region));
    return l.names.map((name, j) => {
      const e = /^exposure (\d)/.exec(name), k = e ? Number(e[1]) - 1 : -1, shock = l.shocks[0]!, common = l.shocks.length > 1;
      const range = k >= 0 && !common ? `${n(averages.get(shock)![k]!)}; ${v === "1" ? "none" : n(cuts.get(shock)![k]!)}` : "";
      const which = name === "expected growth" && shock === PRICES.name ? "expected inflation" :
        k >= 0 && shock.startsWith("war") ? ["energy from Russia", "exports to the three countries"][k]! : name;
      return [v, common ? "2001, 2008, tariffs" : title(shock), which, n(l.fit.effects[j]!, 3), n(byCountry[j]!, 3), n(byRegion[j]!, 3),
        k >= 0 ? n(l.fit.effects[j]! * (common ? 1 : averages.get(shock)![k]!)) : "", range];
    });
  });
});
const priceVersions: Version[] = chosen === "3" ? ["2", "3"] : ["2"];
const HEAD = ["Version", "Shock", "Effect", "Size", "Error", "Error, by region", "At average exposure", "Average; cut"];

const parts = { learn: inputs("learn"), choose: inputs("choose"), locked: inputs("locked") }, open = [...learning, ...choosing];
const luck = [0, 0.25, 0.5, 1, 2].map((k) => chance(open, parts, k, 300));

writeFileSync(file("results/open.md"), [
  "# Learning and choosing countries", "",
  "Written by `open.ts` before any outcome of a locked country was read. Points of growth a year. How it is done: [DETAILS.md](../DETAILS.md).", "",
  `**Choice by the written rule: version ${NAMES[chosen]}.** ${rehearsal.counted.closer > 0 ? "It is closer than the rival in the choosing countries." :
    "No version beats the rival in the choosing countries; this one is the least bad."}`, "",
  "## Every version that was tried", "", "Average distance between forecast and outcome, each shock counting the same.", "",
  table(["Version", "Learning countries", "the same, each country left out once", "Choosing countries", "Divided by the rival's",
    ...SHOCKS.map((s) => `choosing: ${s.title}`)],
    tried.map((t) => [NAMES[t.v], n(mean(t.itself), 3), n(mean(t.without), 3), n(t.choosing.distance, 3), n(t.choosing.ratio, 3),
      ...SHOCKS.map((s) => n(t.choosing.shocks[s.name]!.distance, 3))])), "",
  "## Effects", "",
  "Points of growth a year for one more point of exposure (% of GDP, % of energy). In version 4 for one more average exposure.",
  "A minus means: more exposed, worse than",
  "expected. Errors leave out one country, or one region, at a time.", "",
  table(HEAD, effects(learning, VERSIONS)), "",
  "Consumer prices in the war, points of inflation a year (in version 3 the country's own expectation is expected inflation),",
  "all learning countries and those with expected inflation up to 20%:", "",
  table(HEAD, [...effects(priceLearning, priceVersions), ...effects(priceLearning.filter((c) => c.expected <= 20), priceVersions).map((r) =>
    [...r.slice(0, 1), `${r[1]}, up to 20%`, ...r.slice(2)])]), "",
  "## What luck and a real effect would do", "",
  "The whole procedure on 300 made-up worlds each: the real misses of the open countries dealt out at random, the real exposures,",
  "and an effect of known size planted.", "",
  table(["Planted: growth lost at average exposure", "Passes", "Closer than the rival at all"],
    luck.map((l) => [n(l.planted), `${Math.round(100 * l.passed)}%`, `${Math.round(100 * l.closer)}%`])), "",
  "## Rehearsal: the choosing countries scored as if they were locked", "",
  `This flatters the chosen version, because it was chosen here. By the letter it would read: **${rehearsal.counted.verdict}**.`, "",
    text(rehearsal, "choosing").replaceAll("\n## ", "\n### "), "",
].join("\n"));

const own = learn(chosen, learning);
writeFileSync(file("results/choice.json"), `${JSON.stringify({ experiment: "shocks", chosen, name: NAMES[chosen],
  rule: "smallest average distance in the choosing countries, each shock counting the same",
  made: "on open countries only",
  distances: Object.fromEntries(tried.map((t) => [t.v, { learning: mean(t.itself), choosing: t.choosing.distance, ratio: t.choosing.ratio }])),
  learned: own.lines.map((l) => ({ shocks: l.shocks, effects: Object.fromEntries(l.names.map((name, j) => [name, l.fit.effects[j]])) })),
  cuts: Object.fromEntries(own.cuts), averages: Object.fromEntries(own.averages) }, (_, v) => (v === Infinity ? "none" : v), 2)}\n`);
console.log(versions(rehearsal.others), `\nchosen: ${NAMES[chosen]}`);
