// People and people at work by sex and five-year age in the OECD countries outside Europe: the locked part of the second try (replays/work/RULES.md).
// Load it only after the choice is committed.   node data/facts/de-work/extract/outside-europe.mjs   writes   outside-europe.csv, thousand persons
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FOLDER, save } from "./read.mjs";

/** The OECD's codes and ours. */
const PLACES = { AUS: "AU", CAN: "CA", CHL: "CL", COL: "CO", CRI: "CR", ISR: "IL", JPN: "JP", KOR: "KR", MEX: "MX", NZL: "NZ", USA: "US" };
const AGES = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((from) => `Y${from}T${from + 4}`), FILE = join(FOLDER, "raw", "oecd-lfs-outside-europe.csv");
/** The service refuses large questions, so it is asked country by country. */
async function ask(code) {
  const cells = [code, "POP", "PS", "F+M", AGES.join("+"), "EMP+POP"].join(".");
  const answer = await fetch(`https://sdmx.oecd.org/public/rest/data/OECD.ELS.SAE,DSD_LFS@DF_LFS,1.1/${cells}?startPeriod=1960&format=csvfile`,
    { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(120_000) }); // with Node's own "*" for the language the service answers with an error
  if (!answer.ok) throw new Error(`${code}: status ${answer.status}`);
  return (await answer.text()).trim().split(/\r?\n/);
}
if (!existsSync(FILE)) {
  const all = [];
  for (const code of Object.keys(PLACES)) all.push(await ask(code));
  if (new Set(all.map(([head]) => head)).size !== 1) throw new Error("the columns differ from country to country");
  mkdirSync(join(FOLDER, "raw"), { recursive: true });
  writeFileSync(FILE, [all[0][0], ...all.flatMap(([, ...lines]) => lines)].join("\n"));
}
const [head, ...lines] = readFileSync(FILE, "utf8").trim().split(/\r?\n/), names = head.split(","), column = (name) => {
  const i = names.indexOf(name);
  if (i < 0) throw new Error(`no column ${name} in ${head}`);
  return i;
};
const [area, sex, age, status, year, value, factor] = ["REF_AREA", "SEX", "AGE", "LABOUR_FORCE_STATUS", "TIME_PERIOD", "OBS_VALUE", "UNIT_MULT"].map(column);
const rows = lines.map((line) => line.split(",")).filter((cells) => cells[value] !== "").map((cells) => [
  PLACES[cells[area]], cells[year], cells[sex] === "M" ? "men" : "women", cells[age].replace(/^Y(\d\d)T(\d\d)$/, "$1-$2"), cells[status] === "EMP" ? "working" : "people",
  Number(cells[value]) * 10 ** (Number(cells[factor] || 0) - 3)]);
if (rows.some((row) => row.some((cell) => cell === undefined || Number.isNaN(cell)))) throw new Error("a cell could not be read");
save("outside-europe.csv", ["place", "year", "sex", "age", "figure", "thousand"], rows.sort((a, b) => a.slice(0, 5).join().localeCompare(b.slice(0, 5).join())));
