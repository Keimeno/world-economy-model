// Growth of real GDP, 1968 to 2023, for the 31 economies, from data/model.db (World Bank, copy of 25 December 2026).
//   node experiments/budget-changes/outcomes.ts
// Learning and choosing countries go into outcomes.csv, locked ones into locked-outcomes.csv. Of the locked file only the number of rows is printed.
import { writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { split } from "../split.ts";

const groups = {
  rich: ["AT", "AU", "BE", "CA", "DE", "DK", "ES", "FI", "FR", "GB", "IE", "IT", "JP", "NL", "PT", "SE", "US"],
  latin: ["AR", "BO", "BR", "CL", "CO", "CR", "DO", "EC", "GT", "JM", "MX", "PE", "PY", "UY"],
};
const FIRST = 1968, LAST = 2023; // ten years before the first case (1978) to the last year the rules ask for
const COPY = "2026-12-25", SOURCE = "worldbank/NY_GDP_MKTP_KD_ZG";
const here = (file: string) => new URL(file, import.meta.url);
const db = new DatabaseSync(here("../../data/model.db").pathname, { readOnly: true });
const read = db.prepare(`select year, value from figures
  where place = ? and measure = 'gdp_growth' and source = ? and copy = ? and year between ? and ? order by year`);

const parts: string[] = ["country,group,part"], open: string[] = ["country,group,year,growth"], locked: string[] = ["country,group,year,growth"];
for (const [group, countries] of Object.entries(groups)) {
  for (const [part, codes] of Object.entries(split("budget-changes", countries))) {
    for (const code of codes) {
      parts.push(`${code},${group},${part}`);
      const rows = read.all(code, SOURCE, COPY, FIRST, LAST).filter((row) => row.value !== null);
      (part === "locked" ? locked : open).push(...rows.map((row) => `${code},${group},${row.year},${row.value}`));
      if (part !== "locked" && rows.length !== LAST - FIRST + 1)
        console.log(`${code}: ${rows.length} of ${LAST - FIRST + 1} years, from ${rows[0]?.year} to ${rows.at(-1)?.year}`);
    }
  }
}
writeFileSync(here("parts.csv"), `${parts.join("\n")}\n`);
writeFileSync(here("outcomes.csv"), `${open.join("\n")}\n`);
writeFileSync(here("locked-outcomes.csv"), `${locked.join("\n")}\n`);
console.log(`outcomes.csv: ${open.length - 1} rows; locked-outcomes.csv: ${locked.length - 1} rows`);
