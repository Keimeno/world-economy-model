// Runs the experiment on one wave (computers, robots, ai).
//   node experiments/technology-and-jobs/score.ts open computers      all versions on the open countries, the choice, and a rehearsal; may be repeated
//   node experiments/technology-and-jobs/score.ts locked computers    the locked countries, once, after the choice is committed
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { type Data, load, type Wave } from "./data.ts";
import { compare, effectsOfUse, report } from "./report.ts";
import { type Effect, type Version, VERSIONS } from "./technology.ts";

const here = import.meta.dirname, results = `${here}/results`;
const [mode, wave] = process.argv.slice(2) as [string, Wave];
if (!["open", "locked"].includes(mode) || !["computers", "robots", "ai"].includes(wave)) throw new Error("say: open or locked, then computers, robots or ai");

const TITLES: Readonly<Record<Wave, string>> = {
  computers: "Computers, jobs 2000 to 2005", robots: "Robots, jobs 2001 to 2016", ai: "AI in firms, jobs 2021 to 2025" };
const FILES = ["technology.ts", "report.ts", "data.ts", "score.ts", `${wave}-countries.csv`, `${wave}-use.csv`, `${wave}-outcomes.csv`];
const checksums = () => Object.fromEntries(FILES.map((file) => [file, createHash("sha256").update(readFileSync(`${here}/${file}`)).digest("hex")]));
const json = (value: object) => `${JSON.stringify(value, null, 2)}\n`;

/** A shown table uses the version chosen for the outcome that it belongs to. */
const belongsTo = (shown: string): string => wave !== "robots" ? "jobs" : shown.startsWith("all jobs") ? "all jobs" : "factory workers";

function runOpen(data: Data): void {
  const chosen: Record<string, { version: Version }> = {}, text = [`# ${TITLES[wave]}: what the open countries say`, "",
    "Written by `score.ts open` before the locked countries were read. Rules: [RULES.md](../RULES.md) and its additions; how the program reads them:",
    "[RULES-program.md](../RULES-program.md).", ""];
  for (const [name, tables] of Object.entries(data.scored)) {
    const { chosen: version, text: lines, json: entry } = compare(name, tables, data), rehearsal = report(name, tables, "choose", version, data, true);
    chosen[name] = { ...entry, version };
    text.push(...lines, `### Rehearsal of "${name}": the choosing countries as if they were locked`, "",
      "The version was chosen on these countries, so this flatters it.", "", `**${rehearsal.headline}**`, "", ...rehearsal.text);
    console.log(`${wave}, ${name}: version ${version}, ${VERSIONS[version]}`);
  }
  text.push("## Shown, not counted (choosing countries)", "");
  for (const [name, tables] of Object.entries(data.shown)) {
    const shown = report(name, tables, "choose", chosen[belongsTo(name)]!.version, data, false);
    text.push(`### ${shown.headline}`, "", ...shown.text, "Effects of use in the learning countries:", "", ...effectsOfUse(tables.learn, data), "");
  }
  writeFileSync(`${results}/${wave}-open.md`, text.join("\n"));
  writeFileSync(`${results}/${wave}-choice.json`, json({ wave, chosen, checksums: checksums() }));
}

type Choice = { readonly chosen: Record<string, { version: Version; coefficients: Effect[] }>; readonly checksums: Record<string, string> };
const git = (...args: string[]) => execFileSync("git", args, { cwd: here, encoding: "utf8" }).trim();

/** Stops unless the choice is committed, nothing has changed since, and nobody has looked before. */
function checkBefore(): Choice {
  if (existsSync(`${results}/${wave}-locked.json`)) throw new Error(`the locked countries of "${wave}" have been read already; there is no second run`);
  const files = [...FILES, `results/${wave}-choice.json`, `results/${wave}-open.md`];
  for (const file of files) if (!git("log", "-1", "--format=%h", "--", file)) throw new Error(`${file} is not committed`);
  const changed = git("status", "--porcelain", "--", ...files);
  if (changed) throw new Error(`changed since the commit:\n${changed}`);
  const choice: Choice = JSON.parse(readFileSync(`${results}/${wave}-choice.json`, "utf8"));
  if (JSON.stringify(choice.checksums) !== JSON.stringify(checksums())) throw new Error("program or tables are not those of the choice");
  return choice;
}

function runLocked(data: Data, { chosen }: Choice): void {
  const all = (tables: Data["scored"], counts: boolean) =>
    Object.entries(tables).map(([name, table]) => report(name, table, "locked", chosen[counts ? name : belongsTo(name)]!.version, data, counts));
  const counted = all(data.scored, true), shown = all(data.shown, false), commit = git("log", "-1", "--format=%H", "--", `results/${wave}-choice.json`);
  const asCommitted = JSON.stringify(counted.map((one) => one.json.coefficients)) === JSON.stringify(Object.values(chosen).map((one) => one.coefficients));
  writeFileSync(`${results}/${wave}-locked.json`, json({ wave, choiceCommitted: commit, run: new Date().toISOString(), coefficientsAsCommitted: asCommitted,
    counted: counted.map((one) => one.json), shown: shown.map((one) => one.json) }), { flag: "wx" });
  const headlines = counted.map(({ headline }) => headline);
  writeFileSync(`${results}/${wave}-locked.md`, [`**${headlines.join(" ")}**`, "", `# ${TITLES[wave]}: the locked countries, read once`, "",
    `The choice was committed before, in ${commit.slice(0, 7)}. The coefficients are ${asCommitted ? "the same as" : "NOT the same as"} in the choice.`,
    "Figures are those of today, revised since. In the tables only the chosen version against the two rivals counts, the rest is shown.", "",
    ...counted.flatMap((one) => [`## ${one.headline}`, "", ...one.text]),
    "## Shown, not counted", "", ...shown.flatMap((one) => [`### ${one.headline}`, "", ...one.text])].join("\n"));
  console.log(headlines.join("\n"));
}

mkdirSync(results, { recursive: true });
if (mode === "open") runOpen(load(wave, false));
else {
  const choice = checkBefore(); // before a locked file is opened
  runLocked(load(wave, true), choice);
}
