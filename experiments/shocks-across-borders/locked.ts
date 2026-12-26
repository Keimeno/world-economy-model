// The one scoring of the locked countries.
//   node experiments/shocks-across-borders/locked.ts --rehearse    the same steps on the choosing countries, into data/ (not in git)
//   node experiments/shocks-across-borders/locked.ts               once; stops if results/locked.json exists or the choice is not committed
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { cases, file, PRICES } from "./cases.ts";
import { choose, forecast, NAMES } from "./model.ts";
import { result, text } from "./report.ts";

const rehearse = process.argv.includes("--rehearse"), git = (...args: string[]) =>
  execFileSync("git", args, { cwd: import.meta.dirname, encoding: "utf8" }).trim();
const at = (name: string) => file(rehearse ? `data/rehearsal-${name}` : `results/${name}`);
if (!rehearse && existsSync(at("locked.json")))
  throw new Error("results/locked.json exists: the locked countries have been scored, and nobody may do it again");
const mine = ["DETAILS.md", "regions.csv", "fit.ts", "model.ts", "cases.ts", "report.ts", "chance.ts", "open.ts", "locked.ts", "shocks.test.ts",
  "results/choice.json", "results/open.md", "germany.ts", "germany.md"];
const commit = git("log", "-1", "--format=%H", "--", "results/choice.json");
if (!rehearse) {
  const changed = git("status", "--porcelain", "--", ".");
  if (commit === "" || changed !== "" || git("ls-files", "--",
    ...mine).split("\n").length !== mine.length) throw new Error(`the choice is not committed: ${changed}`);
}
const chosen = JSON.parse(readFileSync(file("results/choice.json"), "utf8")).chosen, learning = cases("learn", "outcomes.csv");
if (choose(learning, cases("choose", "outcomes.csv")) !== chosen) throw new Error("the rule now chooses another version than choice.json");

const [part, source, where] = rehearse ? (["choose", "outcomes.csv", "choosing"] as const) : (["locked", "locked-outcomes.csv", "locked"] as const);
const scored = cases(part, source), own = result(chosen, learning, scored, cases("learn", "outcomes.csv", [PRICES]), cases(part, source, [PRICES]));
const { counted } = own, passed = counted.verdict === "passed";
const why = `${counted.closer > 0 ? "closer than" : "further off than"} the rival by ${Math.abs(counted.closer).toFixed(3)} points a year, ` +
  `standard error ${counted.error.toFixed(3)}; ` +
  `${Math.round(counted.inside * 100)}% of the outcomes lie in the 80% ranges`;
writeFileSync(at("locked.json"), `${JSON.stringify({ experiment: "shocks", passed, verdict: counted.verdict, chosen,
  name: NAMES[chosen as keyof typeof NAMES], part, commit,
  ...own }, (_, v) => (v === Infinity ? "none" : v), 2)}\n`, { flag: rehearse ? "w" : "wx" });
writeFileSync(at("locked.md"), `${passed ? "**Passed**" : "**Not passed**"} by the letter of the rules: ${counted.verdict} (${why}).\n\n` +
  `# Locked countries, scored once\n\n` +
  `The choice was committed before in ${commit.slice(0, 7)}. Written by \`locked.ts\`.\n\n${text(own, where)}\n`);
const { predict, range } = forecast(chosen, learning), rival = forecast("rival", learning).predict;
writeFileSync(file(`data/${where}-cases.csv`), ["shock,place,region,expected,miss,forecast,low,high,rival", ...scored.map((c) =>
  [c.shock, c.place, `"${c.region}"`, c.expected, c.miss, predict(c), range(c).low, range(c).high, rival(c)].join(","))].join("\n") + "\n");
console.log(readFileSync(at("locked.md"), "utf8"));
