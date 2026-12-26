// Germany as an illustration: what the learned effects would say, next to what came. Germany is a choosing country. Writes germany.md.
//   node experiments/shocks-across-borders/germany.ts
import { readFileSync, writeFileSync } from "node:fs";
import { cases, file, PRICES, title } from "./cases.ts";
import { forecast, learn, NAMES, type Case, type Version } from "./model.ts";
import { n, table } from "./report.ts";

const chosen: Version = JSON.parse(readFileSync(file("results/choice.json"), "utf8")).chosen;
const groups = [{ learning: cases("learn", "outcomes.csv"), all: cases("choose", "outcomes.csv") },
  { learning: cases("learn", "outcomes.csv", [PRICES]), all: cases("choose", "outcomes.csv", [PRICES]) }];
const rows = groups.flatMap(({ learning, all }) => {
  const own = forecast(chosen, learning), plain = forecast("rival", learning), learned = learn(chosen, learning), second = forecast("2", learning);
  return all.filter((c) => c.place === "DE").map((c) => {
    const { low, high } = own.range(c), nothing: Case = { ...c, exposure: c.exposure.map(() => 0) }, average = learned.averages.get(c.shock)!;
    return [title(c.shock), c.exposure.map((x) => n(x, 1 + Number(x < 1))).join(" and "), average.map((x) => n(x, 1 + Number(x < 1))).join(" and "),
      n(own.predict(c) - own.predict(nothing), 1), n(own.predict(c), 1), `${n(low, 1)} to ${n(high, 1)}`, n(second.predict(c), 1), n(plain.predict(c), 1),
        `**${n(c.miss, 1)}**`,
      low <= c.miss && c.miss <= high ? "yes" : "no"];
  });
});
writeFileSync(file("germany.md"), [
  "# Germany: an illustration, not a result", "",
  `Germany is one of the choosing countries. Its own figures were not used for learning. Version ${NAMES[chosen]}.`,
  "Points a year above or below what was expected before the",
  "shock. The expectations themselves come from old editions of the IMF and are not repeated here. Written by `germany.ts`.", "",
  table(["Shock", "Exposure of Germany", "Average of the learning countries, after the cut", "Part due to the exposure", "Forecast miss", "80% range",
    "Version 2 would say",
    "Same miss for all", "What came", "In the range"], rows), "",
  "Exposure: exports to the US in % of GDP; for the war Russian oil, gas and coal in % of all energy used,",
  "and goods exports to Russia, Ukraine and Belarus in % of GDP; for the",
  "tariffs goods exports to the US in % of GDP times the rise of the duties paid.", "",
  "One country proves nothing in either direction. The ranges are wide because they come from all 78 learning countries, poor ones and oil states among them.",
    ""].join("\n"));
console.log(readFileSync(file("germany.md"), "utf8"));
