// Printed numbers for changed rates, found by the second reader after the locked laws were calculated: the draft of 28 September 2026, which no parliament has
// passed, and the finance ministry's rules of thumb of earlier years.   node replays/tax-laws/later.ts
// They are not part of the mark (rule 14 speaks of laws passed). Nothing was changed because of them.
import { writeFileSync } from "node:fs";
import { openSources } from "../../cases/de/tax-money.ts";
import { earlierRules, estimates, HEAD, lineOf, run } from "./laws.ts";

const sources = openSources();
const write = (name: string, lines: readonly string[]) => {
  writeFileSync(new URL(`results/${name}`, import.meta.url), `${lines.join("\n")}\n`);
  console.log(`${lines.join("\n")}\n`);
};
write("draft-2027.csv", [HEAD.replace(",marked", ""), ...run(estimates("draft"), sources).map((row) => lineOf(row).replace(/,(yes|no),/, ","))]);
write("rules-of-thumb-earlier.csv", ["id,year,printed_billion,ours_billion,ours_with_the_statistic_of_that_year,source",
  ...earlierRules(sources).map(({ id, year, printed, ours, sameYear, source }) =>
    `${id},${year},${printed},${ours.toFixed(2)},${sameYear.toFixed(2)},"${source}"`)]);
