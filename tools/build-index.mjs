// Builds the research index from the notes in research/<topic>/*.md. No packages needed.
//   node tools/build-index.mjs                 writes INDEX.md, <topic>/_index.md, index.json and the CSV tables
//   node tools/build-index.mjs --check <topic> only checks that topic's notes and prints what to fix
// The notes are the only source: never edit the generated files by hand.
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "research");

export const TOPICS = {
  "forecast-record": "How good forecasts have been",
  "party-platforms": "Scoring party programmes and governments",
  "macro-models": "Models of whole economies",
  "agent-and-household-models": "Agent-based and household models",
  "ai-growth": "AI and growth: scenarios and limits",
  "ai-jobs": "AI and jobs: what has been measured",
  "policy-tax-work": "Effect sizes: taxes, spending, work, pensions",
  "policy-trade-energy-housing": "Effect sizes: trade, energy, housing, migration, money",
  "past-events": "Past events: predicted against actual",
  "local-effects": "Regions, cities and districts",
  "language-models": "Language models in forecasting and simulation",
  "data-sources": "Data we could use",
  "other-fields": "Lessons from other fields",
};
export const QUESTIONS = {
  parties: "What would a party's policies do to the economy?",
  ai: "What happens to the economy and to jobs as AI grows?",
  accuracy: "How close can predictions get?",
  scale: "How fine can it go: world, country, region, household?",
  build: "How do we build it, and how fast can it run?",
  data: "Which data do we need?",
  "language-models": "Where do language models belong, and where not?",
};
const LEVELS = ["world", "country", "region", "district", "sector", "firm", "household", "person"];
const KINDS = ["estimate", "meta-analysis", "backtest", "forecast", "scenario", "model", "dataset", "tool", "method", "review", "critique"];
const TRUST = ["A", "B", "C", "D"];
const READ = ["full", "part", "abstract", "snippet"];
const REQUIRED = ["id", "title", "topic", "questions", "level", "places", "kind", "result", "meaning", "trust", "trust_why", "read", "source", "year", "url", "checked", "tags"];
const TABLES = {
  Effects: { file: "effects.csv", cols: ["lever", "change", "outcome", "effect", "unit", "low", "high", "place", "horizon", "note"] },
  "Predicted and actual": { file: "predicted-vs-actual.csv", cols: ["case", "who", "made", "predicted", "actual", "unit", "verdict"] },
  Numbers: { file: "numbers.csv", cols: ["measure", "value", "unit", "low", "high", "place", "period", "note"] },
};
const EXTRA = {
  dataset: { file: "datasets.csv", cols: ["coverage", "detail", "span", "updated", "vintages", "licence", "access", "key"] },
  model: { file: "models.csv", cols: ["scope", "detail", "open", "language", "licence", "tested"] },
};

// Area of a policy lever, from its wording. The first match wins, so narrow areas stand before wide ones.
const AREAS = [
  ["who governs", /party|programme|populist|ideology|election|head of government/],
  ["AI", /\bai\b|gpt|chatbot|generative|remote work potential|artificial intell|full automation|unlimited automation|share of tasks automated/],
  ["robots and computers", /robot|computer|automation|patents that/],
  ["minimum wage", /minimum wage|low-wage/],
  ["housing and rents", /rent\b|rents|rental|housing|homes|zoning|house price|loan to (house|income)|buyers|flat\b/],
  ["wealth, inheritance and property tax", /wealth tax|estate tax|inherit|property tax/],
  ["business tax", /corporate|business tax|write-off|company tax|profit tax/],
  ["VAT and consumption taxes", /\bvat\b|sales tax|consumption tax|excise/],
  ["trade and tariffs", /tariff|trade|import|export|nafta|eu membership|retaliation|brexit|customs|trading across/],
  ["sanctions and bans", /sanction|\bban\b|embargo/],
  ["energy and climate", /carbon|emission|energy|gas\b|oil\b|nuclear|coal|renewable|wind|solar|climate|electricity price|fuel/],
  ["migration", /migra|refugee|asylum|years since arrival/],
  ["job schemes and training", /training|job search|job scheme|subsidised private jobs/],
  ["family policy", /child|parental|family|nursery|mother/],
  ["pensions and working time", /pension|retire|working week|working time|hours cut|four-day/],
  ["unemployment benefits and cash", /unemployment benefit|benefits|cash|basic income|transfers|short-time|hartz|unemployed/],
  ["education and research", /school|education|teacher|universit|research|r&d|innovation|broadband/],
  ["interest rates, banks and money", /interest rate|capital of banks|central bank rate|money supply|quantitative|credit/],
  ["exchange rate", /exchange rate|dollar|currency|franc|devaluation/],
  ["public investment", /public investment|infrastructure|investment grant/],
  ["income tax", /income tax|tax rise|tax cut|taxes on the rich|kept after tax|take-home|marginal tax|overtime|tax deduction|labour tax|tax and spending bill|reform, whole package|share kept|2017 reform/],
  ["public spending and budgets", /spending|purchases|budget|austerity|stimulus|multiplier|public debt|military|slump|boom on record/],
  ["places and firms", /plant|mass layoff|steady job|dominant|factory|exporting industry|recession/],
  ["rules and regulation", /regulat|licens|law|deregul|privatis|corruption|institution|rule|limits on|uncertainty/],
];
const areaOf = (lever) => AREAS.find(([, re]) => re.test(String(lever).toLowerCase()))?.[0] ?? "other";

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
function front(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const k = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (!k) return { error: `cannot read this line: "${line.slice(0, 60)}"` };
    let v = k[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    else v = v.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
    meta[k[1]] = v;
  }
  return { meta, body: m[2] };
}
const cells = (line) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
function table(body, heading) {
  const lines = body.split(/\r?\n/);
  const at = lines.findIndex((l) => new RegExp(`^##\\s+${heading}\\s*$`, "i").test(l));
  if (at < 0) return null;
  const rows = [];
  for (const l of lines.slice(at + 1)) {
    if (/^##\s/.test(l)) break;
    if (l.trim().startsWith("|")) rows.push(cells(l));
  }
  return rows.length ? { head: rows[0].map((h) => h.toLowerCase()), rows: rows.slice(2) } : null;
}

function readTopic(topic) {
  const dir = join(DIR, topic), notes = [], problems = [];
  if (!existsSync(dir)) return { notes, problems };
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md") && !f.startsWith("_")).sort()) {
    const path = join(dir, f), text = readFileSync(path, "utf8"), p = front(text), bad = (s) => problems.push(`${topic}/${f}: ${s}`);
    if (!p) { bad("no frontmatter between --- lines"); continue; }
    if (p.error) { bad(p.error); continue; }
    const { meta: m, body } = p;
    for (const k of REQUIRED) if (!list(m[k]).length || !String(list(m[k])[0]).trim()) bad(`missing "${k}"`);
    if (m.id !== f.replace(/\.md$/, "")) bad(`id "${m.id}" must equal the file name`);
    if (m.topic !== topic) bad(`topic must be "${topic}"`);
    for (const q of list(m.questions)) if (!QUESTIONS[q]) bad(`unknown question "${q}" (use ${Object.keys(QUESTIONS).join(", ")})`);
    for (const l of list(m.level)) if (!LEVELS.includes(l)) bad(`unknown level "${l}" (use ${LEVELS.join(", ")})`);
    if (!KINDS.includes(m.kind)) bad(`unknown kind "${m.kind}" (use ${KINDS.join(", ")})`);
    if (!TRUST.includes(m.trust)) bad(`trust must be A, B, C or D`);
    if (!READ.includes(m.read)) bad(`read must be ${READ.join(", ")}`);
    if (m.read === "snippet" && ["A", "B"].includes(m.trust)) bad("a source seen only as a search snippet cannot be above C");
    if (m.read === "abstract" && m.trust === "A") bad("a source read only as an abstract cannot be A");
    if (m.url && !/^https?:\/\/\S+$/.test(m.url)) bad("url must be one full link");
    if (m.checked && !/^\d{4}-\d{2}-\d{2}$/.test(m.checked)) bad("checked must be YYYY-MM-DD");
    const tables = {};
    for (const [h, spec] of Object.entries(TABLES)) {
      const t = table(body, h);
      if (!t) continue;
      if (t.head.join("|") !== spec.cols.join("|")) { bad(`"## ${h}" needs exactly these columns: ${spec.cols.join(" | ")}`); continue; }
      const off = t.rows.filter((r) => r.length !== spec.cols.length);
      if (off.length) bad(`"## ${h}" has ${off.length} row(s) with the wrong number of cells`);
      tables[h] = t.rows.filter((r) => r.length === spec.cols.length);
    }
    for (const c of EXTRA[m.kind]?.cols ?? []) if (!(c in m)) bad(`a ${m.kind} note also needs "${c}" (write "unknown" if you could not find it)`);
    notes.push({ ...m, questions: list(m.questions), level: list(m.level), places: list(m.places), tags: list(m.tags), path: relative(DIR, path), tables });
  }
  if (!existsSync(join(dir, "_summary.md"))) problems.push(`${topic}: _summary.md is missing`);
  return { notes, problems };
}

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const topics = args[1] ? [args[1]] : Object.keys(TOPICS);
  let bad = 0;
  for (const t of topics) {
    if (!TOPICS[t]) { console.log(`unknown topic "${t}"`); bad += 1; continue; }
    const { notes, problems } = readTopic(t);
    bad += problems.length;
    console.log(`${t}: ${notes.length} notes, ${problems.length} problems`);
    problems.forEach((p) => console.log("  - " + p));
  }
  process.exit(bad ? 1 : 0);
}

const all = [], problems = [];
for (const t of Object.keys(TOPICS)) { const r = readTopic(t); all.push(...r.notes); problems.push(...r.problems); }
const csv = (rows) => rows.map((r) => r.map((c) => (/[",\n]/.test(String(c ?? "")) ? `"${String(c).replace(/"/g, '""')}"` : String(c ?? ""))).join(",")).join("\n") + "\n";
const line = (n, from) => `- [${n.title}](${relative(from, join(DIR, n.path))}): ${n.result} **For us:** ${n.meaning} _(trust ${n.trust}, ${n.kind}, ${n.year}${n.read === "full" ? "" : `, read: ${n.read}`})_`;
const rank = (a, b) => a.trust.localeCompare(b.trust) || READ.indexOf(a.read) - READ.indexOf(b.read) || String(b.year).localeCompare(String(a.year));
const mark = "<!-- Built by tools/build-index.mjs. Do not edit: change the notes and build again. -->\n";

const counts = {}, areaCounts = new Map();
for (const [h, spec] of Object.entries(TABLES)) {
  const effects = h === "Effects", rows = all.flatMap((n) => (n.tables[h] ?? []).map((r) => [...(effects ? [areaOf(r[0])] : []), ...r, n.trust, ...(effects ? [n.year] : []), n.id, n.url]));
  if (effects) { rows.sort((a, b) => a[0].localeCompare(b[0])); for (const r of rows) areaCounts.set(r[0], (areaCounts.get(r[0]) ?? 0) + 1); }
  counts[spec.file] = rows.length;
  writeFileSync(join(DIR, spec.file), csv([[...(effects ? ["area"] : []), ...spec.cols, "trust", ...(effects ? ["source_year"] : []), "note_id", "url"], ...rows]));
}
for (const [kind, spec] of Object.entries(EXTRA)) {
  const rows = all.filter((n) => n.kind === kind).map((n) => [n.title, ...spec.cols.map((c) => list(n[c]).join("; ")), n.result, n.trust, n.id, n.url]);
  counts[spec.file] = rows.length;
  writeFileSync(join(DIR, spec.file), csv([["name", ...spec.cols, "summary", "trust", "note_id", "url"], ...rows]));
}
writeFileSync(join(DIR, "sources.csv"), csv([["id", "topic", "source", "year", "url", "kind", "trust", "read", "checked"], ...all.map((n) => [n.id, n.topic, n.source, n.year, n.url, n.kind, n.trust, n.read, n.checked])]));
writeFileSync(join(DIR, "index.json"), JSON.stringify(all.map(({ tables, ...n }) => n), null, 1) + "\n");

for (const [t, name] of Object.entries(TOPICS)) {
  const dir = join(DIR, t);
  if (!existsSync(dir)) continue;
  const mine = all.filter((n) => n.topic === t).sort(rank);
  writeFileSync(join(dir, "_index.md"), `${mark}# ${name}\n\n${mine.length} notes, strongest first. What it adds up to: [_summary.md](_summary.md).\n\n${mine.map((n) => line(n, dir)).join("\n")}\n`);
}
// Front page: for each question the strongest notes from the topics that answer it, taken in turn. Details stand in the topic lists.
const MAIN = {
  parties: ["party-platforms", "policy-tax-work", "policy-trade-energy-housing", "past-events"],
  ai: ["ai-jobs", "ai-growth"],
  accuracy: ["past-events", "forecast-record", "macro-models"],
  scale: ["local-effects", "agent-and-household-models"],
  build: ["macro-models", "agent-and-household-models", "other-fields"],
  data: ["data-sources"],
  "language-models": ["language-models"],
};
const by = Object.entries(QUESTIONS).map(([q, name]) => {
  const mine = all.filter((n) => n.questions.includes(q)).sort(rank), piles = MAIN[q].map((t) => mine.filter((n) => n.topic === t)), best = [];
  while (best.length < 9 && piles.some((p) => p.length)) for (const p of piles) if (p.length && best.length < 9) best.push(p.shift());
  return `### ${name}\n\n${mine.length} notes, mostly in ${MAIN[q].map((t) => `[${TOPICS[t]}](${t}/_index.md)`).join(", ")}. To start with:\n\n${best.map((n) => `- [${n.title}](${n.path}) _(${n.trust}, ${n.year})_`).join("\n")}\n`;
});
const topics = Object.entries(TOPICS).map(([t, name]) => `| [${name}](${t}/_index.md) | ${all.filter((n) => n.topic === t).length} | [summary](${t}/_summary.md) |`);
writeFileSync(join(DIR, "INDEX.md"), `${mark}# Research index

${all.length} notes, each on one source: what was found, what it means for our engine, and how far to trust it.
Start with [WHAT-IT-MEANS.md](WHAT-IT-MEANS.md) for the short version. How to add a note: [HOW-TO-ADD.md](HOW-TO-ADD.md).

## Tables for code

| File | Rows | What is in it |
| --- | --- | --- |
| [effects.csv](effects.csv) | ${counts["effects.csv"]} | Policy lever, change, outcome, size of the effect with its range. In a backtest leave out every row with a \`source_year\` after the event |
| [predicted-vs-actual.csv](predicted-vs-actual.csv) | ${counts["predicted-vs-actual.csv"]} | What was predicted for an event and what happened |
| [numbers.csv](numbers.csv) | ${counts["numbers.csv"]} | Every other key figure |
| [datasets.csv](datasets.csv) | ${counts["datasets.csv"]} | Data sources: coverage, detail, licence, access |
| [models.csv](models.csv) | ${counts["models.csv"]} | Existing models: scope, open or closed, tested or not |
| [sources.csv](sources.csv) | ${all.length} | Every source with its link |
| [index.json](index.json) | ${all.length} | All notes without their text |

Effect sizes by area: ${[...areaCounts].sort((a, b) => b[1] - a[1]).map(([a, n]) => `${a} (${n})`).join(", ")}.
Look one up with \`node tools/find.mjs --effects "minimum wage"\`.

## By topic

| Topic | Notes | What it adds up to |
| --- | --- | --- |
${topics.join("\n")}

## By question

${by.join("\n")}
`);
const seen = new Map();
for (const n of all) { const k = String(n.url).replace(/[#?].*$/, "").replace(/\/$/, ""); seen.set(k, [...(seen.get(k) ?? []), n.id]); }
const dup = [...seen].filter(([, ids]) => ids.length > 1);
console.log(`${all.length} notes indexed. ${problems.length} problems. ${dup.length} links used by more than one note.`);
problems.forEach((p) => console.log("  - " + p));
dup.forEach(([u, ids]) => console.log(`  = ${ids.join(", ")} (${u})`));
