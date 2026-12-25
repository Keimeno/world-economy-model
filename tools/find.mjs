// Search the research notes.   node tools/find.mjs minimum wage germany        (all words must appear)
//   options: --topic <folder>  --trust A,B  --kind model  --place DE  --effects (search the table of effect sizes instead)
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "research");
const args = process.argv.slice(2), opt = {}, words = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--effects") opt.effects = true;
  else if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[(i += 1)];
  else words.push(args[i].toLowerCase());
}
if (opt.effects) {
  const rows = readFileSync(join(DIR, "effects.csv"), "utf8").trim().split("\n");
  console.log(rows[0]);
  rows.slice(1).filter((r) => words.every((w) => r.toLowerCase().includes(w))).forEach((r) => console.log(r));
} else {
  const notes = JSON.parse(readFileSync(join(DIR, "index.json"), "utf8")).filter((n) => {
    if (opt.topic && n.topic !== opt.topic) return false;
    if (opt.trust && !opt.trust.split(",").includes(n.trust)) return false;
    if (opt.kind && n.kind !== opt.kind) return false;
    if (opt.place && !n.places.map((p) => p.toLowerCase()).includes(opt.place.toLowerCase())) return false;
    let text = "";
    try { text = readFileSync(join(DIR, n.path), "utf8").toLowerCase(); } catch { /* listed but gone: the index needs a new build */ }
    return words.every((w) => text.includes(w));
  }).sort((a, b) => a.trust.localeCompare(b.trust) || String(b.year).localeCompare(String(a.year)));
  console.log(`${notes.length} notes`);
  for (const n of notes) console.log(`\n[${n.trust}] ${n.title} (${n.year}) research/${n.path}\n    ${n.result}\n    For us: ${n.meaning}`);
}
