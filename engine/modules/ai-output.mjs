// Block: what AI does to output, pay and labour's share. Wraps the rebuilt model in prototypes/ai-dials.
import { solve } from "../../prototypes/ai-dials/model.mjs";
const share = (about) => ({ unit: "share", min: 0, max: 1, about });
export const levers = {
  reach: share("part of all paid work AI can do"), use: share("part of that work really done with AI"),
  gain: { unit: "log points", min: 0, max: 3, about: "how much cheaper a task gets" },
  automate: share("AI use that replaces people instead of helping them"), newWork: share("new human tasks per automated one"),
  work: { unit: "share", min: 0.5, max: 1.2, about: "people in work, relative to a world without AI" },
  capital: { unit: "elasticity", min: 0, max: 50, about: "how readily investment follows higher returns" },
};
export const outcomes = { output: { unit: "%", about: "output against a world without AI" }, pay: { unit: "%", about: "average pay against a world without AI" }, labour_share: { unit: "%", about: "labour's share of income" } };
export function run(changes) {
  const r = solve(changes);
  return [["output", r.gdp], ["pay", r.wage], ["labour_share", r.laborShare]].map(([outcome, value]) => ({ outcome, case: "country", value }));
}
