// The laws passed from 2021 on, once.   node replays/tax-laws/locked.ts
// Run after the choice was made and committed. A second run is refused: whoever changes the calculator later has no unseen laws left to test it on.
import { existsSync, writeFileSync } from "node:fs";
import { CHOICE, openSources } from "../../cases/de/tax-money.ts";
import { averageMiss, estimates, HEAD, isMarked, largestMiss, lineOf, percent, rulesOfThumb, run, wholeLaws } from "./laws.ts";

/** Rule 14 in questions/programmes/RULES.md. */
const AVERAGE = 0.1, LARGEST = 0.2;
const at = (name: string) => new URL(`results/${name}`, import.meta.url), names = ["locked.csv", "locked-rules-of-thumb.csv", "locked.json"];
if (names.some((name) => existsSync(at(name)))) {
  console.error("The locked laws were calculated already. The result stays as it is: see replays/tax-laws/results/.");
  process.exit(1);
}
const sources = openSources(), results = run(estimates("locked"), sources), whole = wholeLaws("locked", sources), rules = rulesOfThumb(sources);
const marked = results.filter(isMarked), average = averageMiss(marked), largest = largestMiss(marked);
const summary = { date: new Date().toISOString(), choice: CHOICE, marked: marked.length, averageMiss: average, largestMiss: largest,
  usable: average <= AVERAGE && largest <= LARGEST, averageMissOfAllParts: averageMiss(results), largestMissOfAllParts: largestMiss(results) };
writeFileSync(at("locked.csv"), `${[HEAD, ...[...results, ...whole].map(lineOf)].join("\n")}\n`, { flag: "wx" });
writeFileSync(at("locked-rules-of-thumb.csv"), `id,about,printed_billion,ours_billion\n${rules.map(({ id, about, printed, ours }) =>
  `${id},"${about}",${printed},${ours.toFixed(2)}`).join("\n")}\n`, { flag: "wx" });
writeFileSync(at("locked.json"), `${JSON.stringify(summary, undefined, 2)}\n`, { flag: "wx" });
console.log(`${marked.length} estimates: ${percent(average)} on average, at most ${percent(largest)}. ${summary.usable ? "Usable" : "Not usable"} by rule 14.`);
