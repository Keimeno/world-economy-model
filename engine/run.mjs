// Runs one question.   node engine/run.mjs engine/questions/ai-2030.json
// A question is data, not code: which levers of which blocks change, from which source, and what is asked. The runner checks it
// strictly, draws every uncertain value many times, runs the blocks and reports the middle, the 80% range and what matters most.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const ENGINE = "0.1", MODULES = ["german-taxes", "ai-output"];
const KEYS = { top: ["id", "question", "engine", "draws", "context", "changes", "ask"], change: ["block", "lever", "value", "source"] };

export async function check(q) {
  const bad = [], blocks = {}, need = (ok, text) => { if (!ok) bad.push(text); };
  for (const k of Object.keys(q)) need(KEYS.top.includes(k), `unknown field "${k}" (allowed: ${KEYS.top.join(", ")})`);
  for (const k of ["id", "question", "engine", "changes", "ask"]) need(k in q, `missing "${k}"`);
  need(q.engine === ENGINE, `written for engine ${q.engine}, this is ${ENGINE}`);
  for (const [i, c] of (q.changes ?? []).entries()) {
    const at = `changes[${i}]`;
    for (const k of Object.keys(c)) need(KEYS.change.includes(k), `${at}: unknown field "${k}"`);
    if (!MODULES.includes(c.block)) { bad.push(`${at}: unknown block "${c.block}" (there are: ${MODULES.join(", ")})`); continue; }
    blocks[c.block] ??= await import(`./modules/${c.block}.mjs`);
    const lever = blocks[c.block].levers[c.lever];
    if (!lever) { bad.push(`${at}: ${c.block} has no lever "${c.lever}" (it has: ${Object.keys(blocks[c.block].levers).join(", ")})`); continue; }
    const v = typeof c.value === "number" ? [c.value] : [c.value?.low, c.value?.middle, c.value?.high];
    need(v.every((x) => typeof x === "number" && x >= lever.min && x <= lever.max), `${at}: ${c.lever} must be between ${lever.min} and ${lever.max} (${lever.unit}), as a number or as low, middle, high`);
    need(v.every((x, j) => j === 0 || x >= v[j - 1]), `${at}: low, middle and high must rise`);
    need(typeof c.source === "string" && c.source.length > 3, `${at}: every change needs a source, or the word "assumption" with a reason`);
  }
  for (const a of q.ask ?? []) need(Object.values(blocks).some((b) => b.outcomes[a]), `nothing in this question calculates "${a}"`);
  return { bad, blocks };
}
const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const draw = (v, u) => { if (typeof v === "number") return v; const { low: a, middle: m, high: b } = v; if (a === b) return m; const f = (m - a) / (b - a); return u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };

export async function answer(q) {
  const { bad, blocks } = await check(q);
  if (bad.length) throw new Error(`${q.id ?? "question"} is not valid:\n  - ${bad.join("\n  - ")}`);
  const uncertain = q.changes.filter((c) => typeof c.value !== "number"), n = uncertain.length ? (q.draws ?? 2_000) : 1, r = random(20261225), results = new Map(), inputs = uncertain.map(() => []);
  const once = (value) => Object.entries(blocks).flatMap(([name, b]) => b.run(Object.fromEntries(q.changes.filter((c) => c.block === name).map((c) => [c.lever, value(c)])), q.context ?? {}));
  for (let i = 0; i < n; i += 1) {
    const now = new Map(q.changes.map((c) => [c, draw(c.value, r())]));
    uncertain.forEach((c, j) => inputs[j].push(now.get(c)));
    for (const x of once((c) => now.get(c))) if (q.ask.includes(x.outcome)) { const k = `${x.outcome} | ${x.case}`; results.set(k, [...(n > 1 ? results.get(k) ?? [] : []), x.value]); }
  }
  return [...results].map(([k, v]) => {
    const s = [...v].sort((a, b) => a - b), at = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))], [outcome, name] = k.split(" | ");
    const matters = uncertain.map((c, j) => ({ lever: c.lever, link: Math.abs(correlation(inputs[j], v)) })).sort((a, b) => b.link - a.link).slice(0, 3);
    return { outcome, case: name, middle: at(0.5), low: at(0.1), high: at(0.9), matters };
  });
}
function correlation(x, y) { const m = (a) => a.reduce((s, v) => s + v, 0) / a.length, mx = m(x), my = m(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); return b && c ? a / Math.sqrt(b * c) : 0; }

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const q = JSON.parse(readFileSync(process.argv[2], "utf8")), t = performance.now();
  try {
    const rows = await answer(q); console.log(q.question + "\n");
    for (const x of rows) console.log(`  ${x.outcome.padEnd(18)} ${x.case.padEnd(34)} ${x.middle.toFixed(1).padStart(9)}` + (x.low === x.high ? "" : `   80% range ${x.low.toFixed(1)} to ${x.high.toFixed(1)}   decided by ${x.matters.map((m) => m.lever).join(", ")}`));
    console.log(`\n  ${q.changes.length} changes, ${(performance.now() - t).toFixed(0)} ms`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
