// Asks every source link once whether it still answers.   node tools/check-links.mjs [topic]
// "refused" means the site turns automated readers away; the link can still be fine in a browser.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "research"), only = process.argv[2];
const jobs = [];
for (const t of readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && (!only || d.name === only)))
  for (const f of readdirSync(join(DIR, t.name)).filter((f) => f.endsWith(".md") && !f.startsWith("_"))) {
    const url = /^url:\s*"?(\S+?)"?\s*$/m.exec(readFileSync(join(DIR, t.name, f), "utf8"))?.[1];
    if (url) jobs.push({ note: `${t.name}/${f}`, url });
  }
const out = { ok: 0, refused: [], broken: [], silent: [] };
async function ask(j) {
  try {
    const r = await fetch(j.url, { redirect: "follow", signal: AbortSignal.timeout(12_000), headers: { "User-Agent": "Mozilla/5.0 (link check)" } });
    await r.body?.cancel();
    if (r.ok) out.ok += 1;
    else if ([401, 403, 405, 406, 418, 429, 503].includes(r.status)) out.refused.push(`${j.note} ${r.status}`);
    else out.broken.push(`${j.note} ${r.status} ${j.url}`);
  } catch (e) { out.silent.push(`${j.note} ${e.name} ${j.url}`); }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 24 }, async () => { while (queue.length) await ask(queue.shift()); }));
console.log(`${jobs.length} links: ${out.ok} answer, ${out.refused.length} refuse automated readers, ${out.broken.length} broken, ${out.silent.length} no answer`);
for (const k of ["broken", "silent", "refused"]) if (out[k].length) console.log(`\n${k}:\n  ` + out[k].join("\n  "));
