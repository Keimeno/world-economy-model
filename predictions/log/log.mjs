// The three-way prediction log: simple rule, our model and AI answer the same dated questions and are scored alike.
//   node predictions/log/log.mjs test      how the rules did on the past; the last years were looked at once, after choosing
//   node predictions/log/log.mjs ask       writes today's questions with the answers of the simple rule and our model
//   node predictions/log/log.mjs ai <model> <answers.csv> ...    takes in the AI's answers of the same day, each one and the middle of all
//   node predictions/log/log.mjs score     enters outcomes that have come out and prints who is ahead
//   node predictions/log/log.mjs check     nothing changed afterwards, every answer complete and in order
// Rows are only added. The AI's answers come from agents that see the questions and the past figures, never these answers (README.md).
import { existsSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { csv, readCsv } from "../../tools/notes.mjs";
import { load as loadTimeline, valueAt } from "../../tools/timeline.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), file = (n) => join(HERE, n), DAY = 86_400_000;
const FILES = { questions: ["id", "asked", "series", "place", "time", "ahead", "unit", "last_value", "last_time", "question"], answers: ["question", "by", "made", "low", "middle", "high", "how"], "answers-ai": ["question", "by", "made", "low", "middle", "high", "model", "why"], outcomes: ["question", "value", "published_by", "entered"] };
const read = (n) => (existsSync(file(`${n}.csv`)) ? readCsv(readFileSync(file(`${n}.csv`), "utf8")) : []);
const add = (n, rows) => { if (!existsSync(file(`${n}.csv`))) writeFileSync(file(`${n}.csv`), csv([FILES[n]])); appendFileSync(file(`${n}.csv`), csv(rows.map((r) => FILES[n].map((c) => r[c] ?? "")))); };
const median = (a) => quantile(a, 0.5), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export function quantile(a, q) { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, l = Math.floor(i); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l); }
/** Score of a middle value and an 80% range against what came: distance and width together, smaller is better (weighted interval score). */
export const score = (y, { low, middle, high }) => (0.5 * Math.abs(y - middle) + 0.1 * (high - low + 10 * Math.max(0, low - y) + 10 * Math.max(0, y - high))) / 1.5;

const month = (t, n) => { const [y, m] = t.split("-").map(Number), k = y * 12 + m - 1 + n; return `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, "0")}`; };
const months = (a, b) => (b.slice(0, 4) - a.slice(0, 4)) * 12 + (b.slice(5, 7) - a.slice(5, 7)), day = (t, n) => new Date(Date.parse(t) + n * DAY).toISOString().slice(0, 10);

/** Newest file of official figures: { series: { place: Map(time -> value) } }, and which values are only estimates. */
function data() {
  const name = readdirSync(file("data")).filter((f) => f.startsWith("series-")).sort().at(-1), out = {}, soft = new Set();
  for (const r of readCsv(readFileSync(file(`data/${name}`), "utf8"))) { ((out[r.series] ??= {})[r.place] ??= new Map()).set(r.time, Number(r.value)); if (/[ef]/.test(r.flag)) soft.add(`${r.series} ${r.place} ${r.time}`); }
  out.inflation = Object.fromEntries(Object.entries(out.price_index).map(([p, m]) => [p, new Map([...m].filter(([t]) => m.has(month(t, -12))).map(([t, v]) => [t, 100 * (v / m.get(month(t, -12)) - 1)]))]));
  return { ...out, soft, name };
}
const timeline = loadTimeline(), taxKnown = new Map();
/** Change of the German diesel tax between two days, as the law stood on the first one, in euros per 1000 litres with VAT. Other countries: not in our timeline yet. */
function dieselTax(place, now, then) {
  if (place !== "DE") return 0;
  const at = (d) => { const k = `${d}|${now}`; if (!taxKnown.has(k)) taxKnown.set(k, Number(valueAt(timeline, "diesel_tax", "DE", d, now)?.value ?? 0) * (1 + Number(valueAt(timeline, "vat_standard_rate", "DE", d, now)?.value ?? 0.19))); return taxKnown.get(k); };
  return at(then) - at(now);
}
/** Price index some months on, if each month brings its usual change (middle of the last five years); `year` fixes the change over twelve months. */
function pricePath(index, now, h, year) {
  const usual = (m) => median([1, 2, 3, 4, 5].map((k) => { const t = month(m, -12 * k); return Math.log(index.get(t) / index.get(month(t, -1))); }).filter(Number.isFinite));
  const twelve = mean(Array.from({ length: 12 }, (_, i) => usual(month(now, i + 1)))), shift = year === undefined ? 0 : Math.log(1 + year) / 12 - twelve;
  let x = Math.log(index.get(now));
  for (let i = 1; i <= h; i += 1) x += usual(month(now, i)) + shift;
  return Math.exp(x);
}
const rate = (d, p, now, h, level) => { const t = month(now, h - 12), I = d.price_index[p]; return 100 * (level / I.get(t) - 1); };
const average = (m, now, n, step) => mean(Array.from({ length: n }, (_, i) => m.get(step(now, -i))).filter((x) => x !== undefined));

// Per topic: how far ahead, the simple rule, and candidates for our model. A rule gets the figures, a place, the last known time and the steps ahead.
export const TOPICS = {
  diesel: { unit: "euros per 1000 litres, taxes included", relative: true, ahead: [4, 13, 52], step: (t, n) => day(t, 7 * n), name: "weeks", start: "2008-01-01",
    simple: ["same as now", (d, p, t) => d.diesel[p].get(t)],
    models: { "same as now, plus tax changes already in the law": (d, p, t, h) => d.diesel[p].get(t) + dieselTax(p, t, day(t, 7 * h)),
      "a quarter of the way back to the average of the last year, plus tax changes": (d, p, t, h) => 0.75 * d.diesel[p].get(t) + 0.25 * average(d.diesel[p], t, 52, (x, n) => day(x, 7 * n)) + dieselTax(p, t, day(t, 7 * h)) } },
  inflation: { unit: "% against the same month a year before", ahead: [1, 3, 12], step: month, name: "months", start: "2008-01",
    simple: ["same rate as now", (d, p, t) => d.inflation[p].get(t)],
    models: { "usual price change of each month": (d, p, t, h) => rate(d, p, t, h, pricePath(d.price_index[p], t, h)),
      "usual price change of each month, 2% over a year": (d, p, t, h) => rate(d, p, t, h, pricePath(d.price_index[p], t, h, 0.02)),
      "half same rate, half usual price change with 2% over a year": (d, p, t, h) => 0.5 * d.inflation[p].get(t) + 0.5 * rate(d, p, t, h, pricePath(d.price_index[p], t, h, 0.02)) } },
  unemployment: { unit: "% of the labour force, seasonally adjusted", ahead: [2, 4, 13], step: month, name: "months", start: "2008-01",
    simple: ["same rate as now", (d, p, t) => d.unemployment[p].get(t)],
    models: { "half of the change of the last six months goes on for six more": (d, p, t, h) => d.unemployment[p].get(t) + (0.5 * Math.min(h, 6) / 6) * (d.unemployment[p].get(t) - d.unemployment[p].get(month(t, -6))),
      "change of the last three months goes on for three more": (d, p, t, h) => d.unemployment[p].get(t) + (Math.min(h, 3) / 3) * (d.unemployment[p].get(t) - d.unemployment[p].get(month(t, -3))) } },
};
const PARTS = [["learn", "0", "2017"], ["choose", "2017", "2022"], ["locked", "2022", "9999"]];

/** Misses of a rule on the past: one per place and month of asking, sorted into the three parts by the time asked about. */
function misses(d, topic, rule, h) {
  const T = TOPICS[topic], out = { learn: [], choose: [], locked: [] };
  for (const [p, m] of Object.entries(d[topic])) { let last = ""; for (const t of m.keys()) {
    if (t < T.start || (topic === "diesel" && t.slice(0, 7) === last)) continue; // weekly figures: ask once a month
    const y = m.get(T.step(t, h)), x = rule(d, p, t, h); last = t.slice(0, 7);
    if (y === undefined || !Number.isFinite(x)) continue;
    const then = T.step(t, h), part = PARTS.find(([, a, b]) => then >= a && then < b)[0];
    out[part].push({ p, t, then, x, y, miss: T.relative ? y / x - 1 : y - x });
  } }
  return out;
}
const range = (T, x, past) => { const e = past.map((r) => r.miss), at = (q) => (T.relative ? x * (1 + quantile(e, q)) : x + quantile(e, q)); return { low: Math.min(x, at(0.1)), middle: x, high: Math.max(x, at(0.9)) }; };
const judge = (T, rows, past) => ({ score: mean(rows.map((r) => score(r.y, range(T, r.x, past)) / (T.relative ? r.y / 100 : 1))), inside: mean(rows.map((r) => { const g = range(T, r.x, past); return r.y >= g.low && r.y <= g.high ? 1 : 0; })) });

/** Chooses our model per topic and distance on the middle part; the locked part only reports. */
export function choose(d) {
  const out = {};
  for (const [topic, T] of Object.entries(TOPICS)) for (const h of T.ahead) {
    const simple = misses(d, topic, T.simple[1], h), s = judge(T, simple.choose, simple.learn).score;
    const all = Object.entries(T.models).map(([name, f]) => { const m = misses(d, topic, f, h); return { name, f, m, s: judge(T, m.choose, m.learn).score }; }).sort((a, b) => a.s - b.s);
    if (all[0].s >= s && !(topic === "diesel" && all.some((a) => a.s <= s * 1.001))) all.unshift({ name: `nothing beat the simple rule: ${T.simple[0]}`, f: T.simple[1], m: simple, s }); // a rule has to earn its place
    const locked = (m) => judge(T, m.locked, [...m.learn, ...m.choose]);
    out[`${topic} ${h}`] = { topic, h, simple: { name: T.simple[0], f: T.simple[1], m: simple, s, locked: locked(simple) }, model: { ...all[0], locked: locked(all[0].m) }, tried: Object.keys(T.models).length };
  }
  return out;
}

function ask(today) {
  const d = data(), rules = choose(d), have = new Set(read("questions").map((q) => q.id)), questions = [], answers = [];
  for (const { topic, h, simple, model } of Object.values(rules)) { const T = TOPICS[topic]; for (const [p, m] of Object.entries(d[topic])) {
    const now = [...m.keys()].at(-1), then = T.step(now, h), id = `${topic}-${p}-${then}`, r = (x) => (topic === "diesel" ? x.toFixed(0) : x.toFixed(2));
    if (have.has(id)) continue;
    if (topic === "diesel" && then <= today) { console.log(`left out, already past: ${id}`); continue; } // a month that is over still counts, as long as its figure is not out
    questions.push({ id, asked: today, series: topic, place: p, time: then, ahead: `${h} ${T.name}`, unit: T.unit, last_value: r(m.get(now)), last_time: now, question: `${{ diesel: "Average price of diesel", inflation: "Consumer prices (HICP), change against a year before", unemployment: "Unemployment rate" }[topic]}, ${timeline.places.get(p)?.name ?? p}, ${then}` });
    for (const [by, x] of [["simple rule", simple], ["our model", model]]) { const g = range(T, x.f(d, p, now, h), [...x.m.learn, ...x.m.choose, ...x.m.locked]); answers.push({ question: id, by, made: today, low: r(g.low), middle: r(g.middle), high: r(g.high), how: x.name }); }
  } }
  if (questions.length) { add("questions", questions); add("answers", answers); }
  return questions.length;
}

/** Joins independent runs of an AI: the middle of the lows, of the middles and of the highs. */
export function join3(runs, open) {
  const by = runs.map((r) => new Map(r.map((a) => [a.id, a]))), bad = [], rows = [];
  for (const id of open) {
    const each = by.map((m) => m.get(id));
    each.forEach((a, i) => { if (!a || !["low", "middle", "high"].every((k) => a[k] !== "" && Number.isFinite(+a[k])) || +a.low > +a.middle || +a.middle > +a.high) bad.push(`run ${i + 1}: ${id} is missing or not in order`); });
    if (each.every(Boolean)) rows.push({ id, runs: each, low: median(each.map((a) => +a.low)), middle: median(each.map((a) => +a.middle)), high: median(each.map((a) => +a.high)) });
  }
  return { bad, rows };
}
function takeIn(today, model, files) {
  const open = read("questions").filter((q) => q.asked === today && !read("answers-ai").some((a) => a.question === q.id)).map((q) => q.id), { bad, rows } = join3(files.map((f) => readCsv(readFileSync(f, "utf8"))), open);
  if (bad.length) throw new Error(`nothing taken in:\n  ${bad.join("\n  ")}`);
  add("answers-ai", rows.flatMap((r) => [{ question: r.id, by: "AI", made: today, low: r.low, middle: r.middle, high: r.high, model, why: `middle of ${files.length} runs` }, ...r.runs.map((a, i) => ({ question: r.id, by: `AI run ${i + 1}`, made: today, low: a.low, middle: a.middle, high: a.high, model, why: a.why }))]));
  return rows.length;
}

function outcomes(today) {
  const d = data(), have = new Set(read("outcomes").map((o) => o.question)), rows = [];
  for (const q of read("questions")) { const v = d[q.series][q.place]?.get(q.time), key = `${q.series === "inflation" ? "price_index" : q.series} ${q.place} ${q.time}`; if (v !== undefined && !have.has(q.id) && !d.soft.has(key)) rows.push({ question: q.id, value: q.series === "diesel" ? v.toFixed(0) : v.toFixed(2), published_by: d.name, entered: today }); }
  if (rows.length) add("outcomes", rows);
  return rows.length;
}

/** Average score per topic and distance, as a share of the simple rule's score: below 1 is better than the simple rule. */
export function table(questions, answers, results) {
  const q = new Map(questions.map((x) => [x.id, x])), y = new Map(results.map((o) => [o.question, Number(o.value)])), groups = {};
  for (const a of answers) if (y.has(a.question)) { const x = q.get(a.question), g = (groups[`${x.series}, ${x.ahead}`] ??= { times: new Set(), by: {} }); g.times.add(x.time); (g.by[a.by] ??= []).push(score(y.get(a.question), { low: +a.low, middle: +a.middle, high: +a.high }) / (x.series === "diesel" ? y.get(a.question) / 100 : 1)); }
  return Object.entries(groups).map(([group, g]) => ({ group, settled: g.by["simple rule"]?.length ?? 0, times: g.times.size, share: Object.fromEntries(Object.entries(g.by).map(([b, s]) => [b, mean(s) / mean(g.by["simple rule"])])) }));
}

export function check() {
  const bad = [], q = new Map(read("questions").map((x) => [x.id, x]));
  if (q.size !== read("questions").length) bad.push("a question stands there twice");
  for (const n of ["answers", "answers-ai"]) { const seen = new Set(); for (const a of read(n)) {
    const at = `${n}: ${a.question}, ${a.by}`, x = q.get(a.question);
    if (!x) { bad.push(`${at}: no such question`); continue; }
    if (seen.has(`${a.question}|${a.by}`)) bad.push(`${at}: twice`); seen.add(`${a.question}|${a.by}`);
    if (![a.low, a.middle, a.high].every((v) => v !== "" && Number.isFinite(+v)) || +a.low > +a.middle || +a.middle > +a.high) bad.push(`${at}: low, middle and high must be numbers and rise`);
    if (a.made.slice(0, x.time.length) >= x.time && x.series === "diesel") bad.push(`${at}: made after the day it is about`);
    if (a.made !== x.asked) bad.push(`${at}: made on ${a.made}, but asked on ${x.asked}; all three must answer on the same day`);
  } }
  for (const x of q.values()) for (const by of ["simple rule", "our model"]) if (!read("answers").some((a) => a.question === x.id && a.by === by)) bad.push(`${x.id}: no answer by ${by}`);
  for (const o of read("outcomes")) if (!q.has(o.question)) bad.push(`outcome without question: ${o.question}`);
  return bad;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const cmd = process.argv[2], today = new Date().toISOString().slice(0, 10);
  if (cmd === "test") {
    console.log("score on 2022 to 2026, simple rule = 1; share of cases inside the 80% range\n");
    for (const { topic, h, simple, model, tried } of Object.values(choose(data()))) console.log(`${topic.padEnd(13)}${String(h).padStart(3)} ${TOPICS[topic].name.padEnd(7)} chosen part ${(model.s / simple.s).toFixed(2)}  locked part ${(model.locked.score / simple.locked.score).toFixed(2)}  inside: simple ${(100 * simple.locked.inside).toFixed(0)}%, model ${(100 * model.locked.inside).toFixed(0)}%  ${model.m.locked.length} cases, ${tried} tried: ${model.name}`);
  } else if (cmd === "ask") console.log(`${ask(today)} questions written`);
  else if (cmd === "ai") console.log(`${takeIn(today, process.argv[3], process.argv.slice(4))} questions answered by the AI`);
  else if (cmd === "score") {
    console.log(`${outcomes(today)} new outcomes`);
    for (const g of table(read("questions"), [...read("answers"), ...read("answers-ai").filter((a) => a.by === "AI")], read("outcomes"))) console.log(`${g.group.padEnd(26)} ${g.settled} settled, ${g.times} different dates   ${Object.entries(g.share).map(([b, s]) => `${b} ${s.toFixed(2)}`).join("   ")}`);
  } else { const bad = check(); console.log(bad.length ? bad.map((b) => `  ${b}`).join("\n") : `${read("questions").length} questions, everything in order`); process.exitCode = bad.length ? 1 : 0; }
}
