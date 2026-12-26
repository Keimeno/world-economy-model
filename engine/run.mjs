// Runs one question.   node engine/run.mjs engine/questions/ai-2030.json
// A question is data, not code: which levers of which blocks change, from which source, and what is asked. The runner checks it strictly, draws uncertain
// values with packages/runner (separately and moving together, independent of lever order), runs the blocks and reports middle, both 80% ranges and ranks.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { draws, rangeOf, ranks } from "../packages/runner/index.ts";

export const ENGINE = "0.2", SUPPORTED_ENGINES = ["0.1", "0.2"], MODULES = ["german-taxes", "ai-output"];
const KEYS = { top: ["id", "question", "engine", "draws", "context", "changes", "themes", "ask"], change: ["block", "lever", "value", "source"] };
const SEED = 20261225;

export async function check(q) {
  const bad = [], blocks = {}, seen = new Set(), need = (ok, text) => { if (!ok) bad.push(text); };
  for (const k of Object.keys(q)) need(KEYS.top.includes(k), `unknown field "${k}" (allowed: ${KEYS.top.join(", ")})`);
  for (const k of ["id", "question", "engine", "changes", "ask"]) need(k in q, `missing "${k}"`);
  need(SUPPORTED_ENGINES.includes(q.engine), `written for engine ${q.engine}, this is ${ENGINE}`);
  for (const [i, c] of (q.changes ?? []).entries()) {
    const at = `changes[${i}]`;
    for (const k of Object.keys(c)) need(KEYS.change.includes(k), `${at}: unknown field "${k}"`);
    if (!MODULES.includes(c.block)) { bad.push(`${at}: unknown block "${c.block}" (there are: ${MODULES.join(", ")})`); continue; }
    blocks[c.block] ??= await import(`./modules/${c.block}.mjs`);
    const lever = blocks[c.block].levers[c.lever];
    if (!lever) { bad.push(`${at}: ${c.block} has no lever "${c.lever}" (it has: ${Object.keys(blocks[c.block].levers).join(", ")})`); continue; }
    const pair = `${c.block}.${c.lever}`;
    need(!seen.has(pair), `${at}: lever "${c.lever}" of ${c.block} is set more than once`);
    seen.add(pair);
    const v = typeof c.value === "number" ? [c.value] : [c.value?.low, c.value?.middle, c.value?.high];
    need(v.every((x) => typeof x === "number" && x >= lever.min && x <= lever.max), `${at}: ${c.lever} must be between ${lever.min} and ${lever.max} (${lever.unit}), as a number or as low, middle, high`);
    need(v.every((x, j) => j === 0 || x >= v[j - 1]), `${at}: low, middle and high must rise`);
    need(typeof c.source === "string" && c.source.length > 3, `${at}: every change needs a source, or the word "assumption" with a reason`);
  }
  if (!bad.length) {
    for (const [name, block] of Object.entries(blocks)) {
      if (typeof block.validate !== "function") continue;
      const mine = (q.changes ?? []).filter((c) => c.block === name);
      for (const point of ["low", "middle", "high"]) {
        const values = Object.fromEntries(mine.map((c) => [c.lever, typeof c.value === "number" ? c.value : c.value[point]]));
        for (const fault of block.validate(values)) if (!bad.includes(fault)) bad.push(fault);
      }
    }
    const uncertain = new Set((q.changes ?? []).filter((c) => typeof c.value !== "number").map((c) => c.lever));
    if (q.themes !== undefined) {
      if (typeof q.themes !== "object" || q.themes === null || Array.isArray(q.themes)) bad.push("themes must be an object of named groups");
      else {
        const grouped = new Set();
        for (const [theme, members] of Object.entries(q.themes)) {
          if (typeof members !== "object" || members === null || Array.isArray(members)) { bad.push(`theme "${theme}" must map lever names to 1 or -1`); continue; }
          for (const [lever, dir] of Object.entries(members)) {
            need(uncertain.has(lever), `theme "${theme}" moves "${lever}", which is not an uncertain lever in this question`);
            need(dir === 1 || dir === -1, `theme "${theme}": "${lever}" needs direction 1 or -1`);
            need(!grouped.has(lever), `"${lever}" is in more than one theme`);
            grouped.add(lever);
          }
        }
      }
    }
  }
  for (const a of q.ask ?? []) need(Object.values(blocks).some((b) => b.outcomes[a]), `nothing in this question calculates "${a}"`);
  return { bad, blocks };
}

function runSample(q, blocks, sample, n) {
  const names = Object.keys(blocks).sort(), results = new Map();
  const byBlock = Object.fromEntries(names.map((name) => [name, q.changes.filter((c) => c.block === name)]));
  for (let i = 0; i < n; i += 1) {
    for (const name of names) {
      const values = Object.fromEntries(byBlock[name].map((c) => [c.lever, typeof c.value === "number" ? c.value : sample[c.lever][i]]));
      for (const x of blocks[name].run(values, q.context ?? {})) {
        if (!q.ask.includes(x.outcome)) continue;
        const k = `${x.outcome} | ${x.case}`;
        let column = results.get(k);
        if (!column) results.set(k, (column = new Float64Array(n)));
        column[i] = x.value;
      }
    }
  }
  return results;
}

export async function answer(q) {
  const { bad, blocks } = await check(q);
  if (bad.length) throw new Error(`${q.id ?? "question"} is not valid:\n  - ${bad.join("\n  - ")}`);
  const uncertain = q.changes.filter((c) => typeof c.value !== "number");
  const n = uncertain.length ? (q.draws ?? 2_000) : 1;
  const inputs = Object.fromEntries(uncertain.map((c) => {
    const { min, max } = blocks[c.block].levers[c.lever];
    return [c.lever, { ...c.value, min, max }];
  }));
  const themes = q.themes ?? (uncertain.length ? { all: Object.fromEntries(uncertain.map((c) => [c.lever, 1])) } : {});
  const apartDraws = uncertain.length ? draws(inputs, { seed: SEED, n, together: false, themes }) : {};
  const apart = runSample(q, blocks, apartDraws, n);
  const together = uncertain.length ? runSample(q, blocks, draws(inputs, { seed: SEED, n, together: true, themes }), n) : apart;
  return [...apart].map(([k, values]) => {
    const [outcome, name] = k.split(" | ");
    const span = rangeOf(values), linked = rangeOf(together.get(k));
    const matters = uncertain.length ? ranks(apartDraws, values).slice(0, 3).map(({ name: lever, link }) => ({ lever, link: Math.abs(link) })) : [];
    return { outcome, case: name, middle: span.middle, low: span.low, high: span.high, together: { low: linked.low, middle: linked.middle, high: linked.high }, matters };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const q = JSON.parse(readFileSync(process.argv[2], "utf8")), t = performance.now();
  try {
    const rows = await answer(q); console.log(q.question + "\n");
    for (const x of rows) {
      const ranges = x.low === x.high ? "" : `   80% range ${x.low.toFixed(1)} to ${x.high.toFixed(1)} (moving together: ${x.together.low.toFixed(1)} to ${x.together.high.toFixed(1)})   decided by ${x.matters.map((m) => m.lever).join(", ")}`;
      console.log(`  ${x.outcome.padEnd(18)} ${x.case.padEnd(34)} ${x.middle.toFixed(1).padStart(9)}${ranges}`);
    }
    console.log(`\n  ${q.changes.length} changes, ${(performance.now() - t).toFixed(0)} ms`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
