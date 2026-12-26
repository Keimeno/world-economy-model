// The timeline of decisions and events. No packages needed.
//   node tools/timeline.mjs check [DE | path/to/event.md]   checks events, places, levers and rates; prints what to fix
//   node tools/timeline.mjs build                           writes timeline/built/ (only if the check finds no errors)
//   node tools/timeline.mjs value <lever> <place> <day> [known by]   the legal value on that day, as decided by the other day
//   node tools/timeline.mjs history <place> [years ...]             all legal values of a place at a few points in time
//   node tools/timeline.mjs country <place>                        what is there about a country: events, lists, latest rates
//   node tools/timeline.mjs question <event id> [YYYY]      turns an event into a question (questions/README.md) until that year, printed as JSON
// The event files are the only source: never edit timeline/built/ by hand. Format: timeline/HOW-TO-ADD.md
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, basename, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { list, front, table, csv, readCsv } from "./notes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const KINDS = ["law", "court", "budget", "central-bank", "treaty", "election", "war", "crisis", "disaster", "technology", "company"];
const NO_LEVER = ["election", "war", "crisis", "disaster", "technology", "court", "company"]; // may change no legal rate
const KEYS = ["id", "title", "kind", "areas", "decided_by", "places", "announced", "decided", "effective", "ended", "part_of", "reacts_to", "clouded_by", "research", "status", "checked"], EXTRA = ["replaces", "followed_until"];
const NEEDED = ["id", "title", "kind", "areas", "decided_by", "places", "effective", "status"];
export const COLS = {
  Changes: ["lever", "place", "from", "to", "unit", "starts", "full from", "ends", "moves", "source"],
  "Expected at the time": ["who", "made", "version", "outcome", "place", "for", "without", "with", "change", "unit", "source"],
  Sources: ["key", "what", "published", "read", "url"],
};
export const MOVES = ["by decision", "with prices", "with pay", "with pensions", "not at all", "not given"]; // how an amount of money in a law goes on after it starts
const VERSIONS = ["draft", "law", "similar plan", "event"], READ = ["full", "part", "note"];
const isDate = (d) => /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(d);
const first = (d) => d.padEnd(10, "-01-01".slice(d.length === 4 ? 0 : 3)), last = (d) => (d.length === 10 ? d : d.length === 7 ? `${d}-31` : `${d}-12-31`);
const isNumber = (v) => /^-?\d+(\.\d+)?$/.test(v);
/** Amounts from before the euro are written as in the law ("630 DM") and converted here, once, at the official rate. */
export const inEuros = (v) => (/ DM$/.test(v) ? String(+(parseFloat(v) / 1.95583).toFixed(2)) : v.replace(/ [A-Z]{3}$/, ""));
/** Outside the euro area amounts stay in the currency of the law ("7.25 USD"). They are never converted here; the currency goes with the value. */
const currencyOf = (v) => / ([A-Z]{3})$/.exec(v)?.[1] ?? "";
const months = (a, b) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
const read = (f) => (existsSync(f) ? readCsv(readFileSync(f, "utf8")) : []);
const files = (d, end) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(end)).sort().map((f) => join(d, f)) : []);

/** Reads everything and returns it with all errors (must be fixed) and warnings (worth a look). `dir` is the timeline folder. */
export function load(dir = join(ROOT, "timeline"), notes = join(ROOT, "research")) {
  const errors = [], warnings = [], places = new Map(), levers = new Map(), events = [];
  const say = (to, f) => (text) => to.push({ file: relative(dir, f), text });

  for (const f of files(join(dir, "places"), ".csv").filter((f) => !f.endsWith("-changes.csv"))) for (const p of read(f)) {
    if (places.has(p.code)) say(errors, f)(`place ${p.code} is listed twice`);
    places.set(p.code, p);
  }
  for (const f of files(join(dir, "places"), ".csv")) for (const p of read(f)) {
    if (p.code && p.parent && !places.has(p.parent)) say(errors, f)(`${p.code}: unknown parent "${p.parent}"`);
    for (const c of (p.members ?? "").split(" ").filter(Boolean)) if (!places.has(c)) say(errors, f)(`${p.code}: unknown member "${c}"`);
    if (p.old) for (const c of [p.old, p.new]) if (!places.has(c)) say(errors, f)(`border change of ${p.date}: unknown place "${c}"`);
  }
  for (const f of files(dir, ".csv").filter((f) => basename(f).startsWith("levers"))) for (const l of read(f)) { // levers-<area>.csv: proposals of an agent, merged into levers.csv later
    if (levers.has(l.lever)) say(errors, f)(`lever ${l.lever} is listed twice`);
    if (!l.unit || !isNumber(l.min) || !isNumber(l.max)) say(errors, f)(`${l.lever}: needs unit, min and max`);
    levers.set(l.lever, l);
  }
  const up = (c) => { const out = []; while (c && !out.includes(c)) { out.push(c); c = places.get(c)?.parent; } return out; };
  const spread = (c) => [c, ...(places.get(c)?.members ?? "").split(" ").filter(Boolean)]; // a group such as the former GDR stands for its states
  const overlap = (a, b) => a.flatMap(spread).some((x) => b.flatMap(spread).some((y) => up(x).includes(y) || up(y).includes(x)));
  const values = []; // every dated legal value, from events and from imported lists
  const checkValue = (bad, l, raw, name) => {
    if (currencyOf(raw)) { if (!l.unit.includes("euros")) bad(`${name} "${raw}": a currency, but the lever counts in ${l.unit}`); else if (!isNumber(inEuros(raw)) || +inEuros(raw) < 0) bad(`${name} "${raw}" must be a number and a currency`); return; } // limits are in euros
    const v = / DM$/.test(raw) && l.unit.includes("euros") ? inEuros(raw) : raw; const parts = v.split(" to "); if (v !== "none" && !(parts.length <= 2 && parts.every((x) => isNumber(x) && +x >= +l.min && +x <= +l.max) && +parts[0] <= +parts.at(-1))) bad(`${name} "${v}" must be a number from ${l.min} to ${l.max} (${l.unit}), "low to high" if the law sets a range, or "none"`); };
  const same = (a, b) => a === b || (isNumber(a) && isNumber(b) && +a === +b);
  const inOrder = (bad, a, b, text) => { if (a && b && first(a) > last(b)) bad(text); };

  const root = join(dir, "events");
  for (const folder of existsSync(root) ? readdirSync(root).filter((d) => !d.startsWith(".")).sort() : []) for (const f of files(join(root, folder), ".md")) {
    const bad = say(errors, f), odd = say(warnings, f), p = front(readFileSync(f, "utf8"));
    if (!p) { bad("no header between --- lines"); continue; }
    if (p.error) { bad(p.error); continue; }
    const m = p.meta, id = `${folder}-${basename(f, ".md")}`;
    for (const k of Object.keys(m)) if (![...KEYS, ...EXTRA].includes(k)) bad(`unknown field "${k}"`);
    for (const k of KEYS) if (!(k in m)) bad(`missing "${k}:" (leave it empty if there is nothing to say)`);
    for (const k of NEEDED) if (k in m && !list(m[k]).length) bad(`"${k}" must not be empty`);
    if (m.id !== id) bad(`id must be "${id}", from folder and file name`);
    if (!KINDS.includes(m.kind)) bad(`unknown kind "${m.kind}" (use ${KINDS.join(", ")})`);
    if (!["draft", "checked"].includes(m.status)) bad("status must be draft or checked");
    if (m.status === "checked" && !m.checked) bad("checked entries need the day of the check");
    for (const k of ["announced", "decided", "effective", "ended", "followed_until", "checked"]) if (m[k] && !isDate(m[k])) bad(`${k} must be YYYY, YYYY-MM or YYYY-MM-DD`);
    inOrder(bad, m.announced, m.decided, "announced after it was decided"); inOrder(bad, m.effective, m.ended, "ended before it took effect");
    if (m.decided && m.effective && first(m.decided) > last(m.effective)) odd("decided after it took effect: right only for a law that reaches back");
    for (const c of [...String(m.decided_by ?? "").split(/,\s*/), ...list(m.places)].filter(Boolean)) if (!places.has(c)) bad(`unknown place "${c}"`);
    if (m.decided_by && !up(String(m.decided_by).split(/,\s*/)[0]).includes(folder)) bad(`lies in ${folder}/, but was decided by ${m.decided_by}`);
    const when = String(m.decided || m.effective || "").slice(0, 7);
    if (when && !basename(f).startsWith(when)) bad(`file name must start with ${when}, the month of the decision (or of the event)`);
    for (const n of list(m.research)) if (!noteSet(notes).has(n)) bad(`no research note "${n}"`);

    const t = {};
    for (const [h, cols] of Object.entries(COLS)) {
      const x = table(p.body, h);
      if (!x) { t[h] = []; continue; }
      if (x.head.join("|") !== cols.join("|")) { bad(`"## ${h}" needs exactly these columns: ${cols.join(" | ")}`); t[h] = []; continue; }
      const off = x.rows.filter((r) => r.length !== cols.length).length;
      if (off) bad(`"## ${h}" has ${off} row(s) with the wrong number of cells`);
      t[h] = x.rows.filter((r) => r.length === cols.length).map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    }
    const sources = new Map(t.Sources.map((s) => [s.key, s])), used = new Set();
    if (!sources.size) bad("no sources");
    for (const s of t.Sources) {
      if (!/^https?:\/\/\S+$/.test(s.url)) bad(`source ${s.key}: url must be one full link`);
      if (!READ.includes(s.read)) bad(`source ${s.key}: read must be ${READ.join(", ")} (open the page; a search snippet is not enough)`);
      if (s.published && !isDate(s.published)) bad(`source ${s.key}: published must be a date`);
    }
    const cite = (keys, at) => { const k = keys.split(/,\s*/).filter(Boolean); if (!k.length) bad(`${at}: no source`); for (const x of k) { used.add(x); if (!sources.has(x)) bad(`${at}: source "${x}" is not in the table of sources`); } };
    if (!t.Changes.length && !NO_LEVER.includes(m.kind)) bad(`a ${m.kind} needs "## Changes"`);
    for (const c of t.Changes) {
      const at = `change of ${c.lever}`, l = levers.get(c.lever);
      if (!l) { bad(`unknown lever "${c.lever}": add it to levers.csv, or use one that is there`); continue; }
      if (c.unit !== l.unit) bad(`${at}: unit must be "${l.unit}"`);
      checkValue(bad, l, c.from, `${at}: from`); checkValue(bad, l, c.to, `${at}: to`);
      if (same(c.from, c.to)) bad(`${at}: nothing changes`);
      if (!places.has(c.place)) bad(`${at}: unknown place "${c.place}"`); else if (!overlap([c.place], list(m.places))) bad(`${at}: ${c.place} is not one of the event's places`);
      for (const k of ["starts", "full from", "ends"]) if (c[k] ? !isDate(c[k]) : k === "starts") bad(`${at}: "${k}" must be a date`);
      inOrder(bad, c.starts, c["full from"], `${at}: complete before it starts`); inOrder(bad, c.starts, c.ends, `${at}: ends before it starts`);
      if (/euro|dollar|pound|money/.test(l.unit) ? !MOVES.includes(c.moves) : c.moves) bad(/euro|dollar|pound|money/.test(l.unit) ? `${at}: "moves" must say how the amount goes on (${MOVES.join(", ")})` : `${at}: "moves" is only for amounts of money`);
      cite(c.source, at);
      values.push({ ...c, value: inEuros(c.to), original: c.to === inEuros(c.to) ? "" : c.to, currency: currencyOf(c.to), decided: m.decided, replaces: list(m.replaces), followed: m.followed_until, event: id, status: m.status, url: sources.get(c.source.split(/,\s*/)[0])?.url ?? "" });
    }
    for (const e of t["Expected at the time"]) {
      const at = `expectation of ${e.who}`;
      if (!isDate(e.made)) bad(`${at}: "made" must be a date`);
      else if (first(e.made) > last(m.effective || e.made)) { // late: still a forecast while the change comes in slowly, or if it is about a later year
        const done = [m.effective, ...t.Changes.flatMap((c) => [c.starts, c["full from"]])].filter(isDate).map(last).sort().at(-1);
        const ahead = /^\d{4}$/.test(e.for) ? e.made.slice(0, 4) <= e.for : months(done, first(e.made)) <= 12;
        (first(e.made) > done && !ahead ? bad : odd)(`${at}: made after the event ${first(e.made) <= done ? "began" : ahead ? "was complete, about a later time" : "was complete, so it is no expectation"}`);
      }
      if (!VERSIONS.includes(e.version)) bad(`${at}: version must be ${VERSIONS.join(", ")}`);
      for (const k of ["without", "with", "change"]) if (e[k] && !/^-?\d+(\.\d+)?( to -?\d+(\.\d+)?)?$/.test(e[k])) bad(`${at}: ${k} must be a number or "low to high"`);
      if (!e.with && !e.change) bad(`${at}: needs a value in "with" or "change"`);
      if ([e.without, e.with, e.change].every(isNumber) && Math.abs(e.with - e.without - e.change) > 0.051 * Math.max(1, Math.abs(e.change) / 100)) bad(`${at}: with minus without is ${(e.with - e.without).toFixed(2)}, not ${e.change}`);
      if (!e.unit) bad(`${at}: no unit`);
      if (!places.has(e.place)) bad(`${at}: unknown place "${e.place}"`);
      cite(e.source, at);
      for (const k of e.source.split(/,\s*/)) { const s = sources.get(k); if (s?.published && s.read !== "note" && first(s.published) > last(e.made)) odd(`${at}: the source is younger (${s.published}) than the expectation (${e.made})`); }
    }
    for (const s of sources.keys()) if (!used.has(s) && !p.body.includes(`[${s}]`)) odd(`source "${s}" is not used by any row or by [${s}] in the text`);
    events.push({ ...m, areas: list(m.areas), places: list(m.places), reacts_to: list(m.reacts_to), clouded_by: list(m.clouded_by), research: list(m.research), path: relative(dir, f), changes: t.Changes, expected: t["Expected at the time"], sources: t.Sources, file: f });
  }

  for (const f of files(join(dir, "rates"), ".csv")) for (const [i, r] of read(f).entries()) {
    const bad = say(errors, f), at = `row ${i + 2}`, l = levers.get(r.lever);
    if (!l) { bad(`${at}: unknown lever "${r.lever}"`); continue; }
    if (!places.has(r.place)) bad(`${at}: unknown place "${r.place}"`);
    if (r.unit !== l.unit) bad(`${at}: unit must be "${l.unit}"`);
    checkValue(bad, l, r.value, at);
    if (!isDate(r.starts)) bad(`${at}: starts must be a date`);
    if (r.decided && !isDate(r.decided)) bad(`${at}: decided must be a date or empty`);
    if (!/^https?:\/\//.test(r.url ?? "")) bad(`${at}: no link to the source`);
    values.push({ ...r, value: inEuros(r.value), original: r.value === inEuros(r.value) ? "" : r.value, currency: currencyOf(r.value), "full from": "", event: "", status: "checked", list: basename(f) });
  }
  const lists = []; // long lists from one source: elections, governments, wars. One row each, no file of their own
  for (const f of files(join(dir, "lists"), ".csv")) for (const [i, r] of read(f).entries()) {
    const bad = say(errors, f), at = `row ${i + 2}`;
    for (const c of r.places.split(" ")) if (!places.has(c)) bad(`${at}: unknown place "${c}"`);
    if (![...KINDS, "government"].includes(r.kind)) bad(`${at}: unknown kind "${r.kind}"`);
    if (!isDate(r.starts) || (r.ends && !isDate(r.ends))) bad(`${at}: starts and ends must be dates`); else inOrder(bad, r.starts, r.ends, `${at}: ends before it starts`);
    if (!r.what || !/^https?:\/\//.test(r.url ?? "")) bad(`${at}: needs a text and a link`);
    lists.push({ ...r, places: r.places.split(" "), list: basename(f) });
  }
  // Two values for the same day: the later decision replaces the earlier one, even if that one never applied. Otherwise it is an error.
  const seen = new Map();
  for (const v of values) {
    const k = `${v.lever} ${v.place} ${first(v.starts)}`, o = seen.get(k), name = (x) => x.event || x.list;
    if (!o || same(o.value, v.value)) { seen.set(k, o ?? v); continue; }
    if (!o.decided || !v.decided || first(o.decided) === first(v.decided)) { errors.push({ file: name(v), text: `${k}: says ${v.value}, but ${name(o)} says ${o.value}, and the dates of the decisions do not tell which one holds` }); continue; }
    const [early, late] = first(o.decided) < first(v.decided) ? [o, v] : [v, o];
    early.replaced = `${name(late)}, ${late.decided}`;
    seen.set(k, late);
  }
  const ids = new Map(events.map((e) => [e.id, e]));
  for (const e of events) {
    for (const k of ["part_of", "reacts_to", "clouded_by", "replaces"]) for (const x of list(e[k])) if (!ids.has(x)) say(errors, e.file)(`${k}: no event "${x}"`);
    for (const o of events) if (o.id < e.id && Math.abs(months(first(o.effective), first(e.effective))) <= 2 && overlap(o.places, e.places) && e.changes.some((c) => o.changes.some((d) => d.lever === c.lever && d.place === c.place))) say(warnings, e.file)(`may be the same event as ${o.id}`);
  }
  return { errors, warnings, places, levers, events, values, lists, overlap };
}
const noteIds = new Map();
function noteSet(dir) { // ids of all research notes, read once
  if (!noteIds.has(dir)) noteIds.set(dir, new Set(existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => files(join(dir, d.name), ".md").map((f) => basename(f, ".md"))) : []));
  return noteIds.get(dir);
}

/** Events that hit an overlapping place from one year before to two years after: what a measured effect could be confused with. */
export function sameTime({ events, overlap }) {
  return events.flatMap((e) => events.filter((o) => o !== e && overlap(e.places, o.places)).map((o) => ({ event: e.id, other: o.id, months: months(first(e.effective), first(o.effective)), clouds: e.clouded_by.includes(o.id) ? "yes" : "", area: e.areas.filter((a) => o.areas.includes(a)).join("; ") }))
    .filter((x) => x.clouds || (x.months >= -12 && x.months <= 24)).sort((a, b) => a.months - b.months));
}

export function build(data, out = join(ROOT, "timeline/built")) {
  mkdirSync(out, { recursive: true });
  const byDate = [...data.events].sort((a, b) => first(a.effective).localeCompare(first(b.effective)) || a.id.localeCompare(b.id));
  const put = (name, head, rows) => writeFileSync(join(out, name), csv([head, ...rows]));
  put("events.csv", ["id", "effective", "announced", "decided", "ended", "kind", "areas", "decided_by", "places", "title", "status", "research", "path"], byDate.map((e) => [e.id, e.effective, e.announced, e.decided, e.ended, e.kind, e.areas.join("; "), e.decided_by, e.places.join("; "), e.title, e.status, e.research.join("; "), e.path]));
  put("rates.csv", ["lever", "place", "starts", "full_from", "ends", "from", "value", "original", "unit", "moves", "decided", "replaced_before_start", "event", "status", "url"], data.values.filter((v) => !v.list?.startsWith("world-")).sort((a, b) => `${a.lever} ${a.place} ${first(a.starts)}`.localeCompare(`${b.lever} ${b.place} ${first(b.starts)}`)).map((v) => [v.lever, v.place, v.starts, v["full from"], v.ends, inEuros(v.from ?? ""), v.value, v.original, v.unit, v.moves ?? "", v.decided, v.replaced ?? "", v.event, v.status, v.url]));
  put("expected.csv", ["event", ...COLS["Expected at the time"].slice(0, -1), "status", "url"], byDate.flatMap((e) => e.expected.map((x) => [e.id, ...COLS["Expected at the time"].slice(0, -1).map((c) => x[c]), e.status, e.sources.find((s) => s.key === x.source.split(/,\s*/)[0])?.url])));
  const near = sameTime(data);
  put("same-time.csv", ["event", "other", "months", "clouds", "same_area"], near.map((n) => [n.event, n.other, n.months, n.clouds, n.area]));
  const years = [...new Set(byDate.map((e) => e.effective.slice(0, 4)))];
  const row = (e) => `- **${e.effective}** [${e.title}](../${e.path}) (${e.places.join(", ")}${e.ended ? `, ended ${e.ended}` : ""}${e.status === "draft" ? ", draft" : ""})\n  ${e.changes.map((c) => `${c.lever} ${c.from} → ${c.to}${c.starts === e.effective ? "" : ` from ${c.starts}`}`).join("; ") || "changes no legal rate"}. ${e.expected.length} expectations`;
  writeFileSync(join(out, "TIMELINE.md"), `<!-- Built by tools/timeline.mjs. Do not edit: change the event files and build again. -->\n# Timeline\n\n${byDate.length} events by the day they took effect. How to add one: [HOW-TO-ADD.md](../HOW-TO-ADD.md).\n\n${years.map((y) => `## ${y}\n\n${byDate.filter((e) => e.effective.startsWith(y)).map(row).join("\n")}\n`).join("\n")}`);
  return near.length;
}

/** The legal value on a day, as far as it was decided by another day (a replay sees only decisions made until then). The value that began last holds;
 *  if two began on the same day, the one decided later. When a temporary rule ends, the one before it is back. A step planned by an earlier law stays
 *  planned, unless a later one names that law under `replaces`. Between "starts" and "full from" the value is on its way: `partly` is true. */
export function valueAt(data, lever, place, day, known = "9999") {
  const up = [], groups = [...data.places.values()].filter((p) => p.members); // the place itself, groups it belongs to (the former GDR), its state, its country
  for (let c = place; c && !up.includes(c); c = data.places.get(c)?.parent) up.push(c, ...groups.filter((g) => g.members.split(" ").includes(c)).map((g) => g.code));
  const made = (v) => first(v.decided || v.starts), by = last(known); // rows of old lists without a day of decision: known from the day they start
  const mine = data.values.filter((v) => v.lever === lever && up.includes(v.place) && v.status === "checked" && made(v) <= by);
  const gone = (v) => mine.some((w) => w.replaces?.includes(v.event) && made(w) > made(v) && first(v.starts) > made(w));
  const v = mine.filter((v) => first(v.starts) <= day && (!v.ends || last(v.ends) >= day) && !gone(v))
    .sort((a, b) => up.indexOf(a.place) - up.indexOf(b.place) || first(b.starts).localeCompare(first(a.starts)) || made(b).localeCompare(made(a)))[0];
  if (!v || (v.followed && last(v.followed) < day)) return null; // later decisions may be missing: no value is better than an old one
  return { value: v.value, unit: v.currency ? v.unit.replace("euros", v.currency) : v.unit, since: v.starts, partly: Boolean(v["full from"] && first(v["full from"]) > day), from: v.event || v.list, url: v.url };
}

/** The question "what did this decision change?" in the format of questions/README.md, asked from the law of the day before it. Levers without a file in
 *  cases/<country>/levers/ cannot be moved by any calculator and are listed as skipped. `made` is the day the question is written. */
export function question(data, id, year, made = new Date().toISOString().slice(0, 10)) {
  const e = data.events.find((x) => x.id === id), place = id.split("-")[0];
  if (!e) throw new Error(`no event "${id}"`);
  if (e.status !== "checked") throw new Error(`${id} is a draft: a question only takes checked events`);
  const movable = (c) => c.place === place && existsSync(join(ROOT, "cases", place.toLowerCase(), "levers", `${c.lever}.ts`));
  const rows = e.changes.filter((c) => movable(c) && (!year || first(c.starts).slice(0, 4) <= year)).sort((a, b) => first(a.starts).localeCompare(first(b.starts))), skipped = [...new Set(e.changes.filter((c) => !movable(c)).map((c) => c.lever))];
  if (!e.changes.some(movable)) throw new Error(`no calculator can move ${skipped.join(", ") || "anything in this event"} yet`);
  if (!rows.length) throw new Error(`nothing that a calculator can move starts by ${year} in ${id}`);
  for (const c of rows) if (c.to.includes(" to ")) throw new Error(`${c.lever} is a range in the law (${c.to}); choose a value`);
  const dayBefore = (d) => new Date(Date.parse(first(d)) - 86_400_000).toISOString().slice(0, 10), number = (v) => (v === "none" ? v : Number(inEuros(v)));
  const changes = rows.map((c, i) => {
    const same = (x) => x.lever === c.lever, before = rows.slice(0, i).find(same), next = rows.slice(i + 1).find(same);
    // A question compares with the law before the event: a later step at one stroke starts from there too, and the step before it ends the day before.
    const from = before && !c["full from"] ? before.from : c.from, ends = c.ends ? last(c.ends) : next ? dayBefore(next.starts) : "";
    return { lever: c.lever, place: c.place, from: number(from), to: number(c.to), unit: c.unit, starts: first(c.starts), "full from": c["full from"] && first(c["full from"]), ends, moves: c.moves, source: c.source.split(/,\s*/)[0] };
  }).filter((c) => c.from !== c.to); // a step back to the value before the event is the end of the step before it
  const known = [dayBefore(e.decided || e.effective), changes[0].starts].sort()[0], cited = new Set(rows.flatMap((c) => c.source.split(/,\s*/)));
  const until = Number(year ?? Math.max(...changes.map((c) => Number((c.ends || c["full from"] || c.starts).slice(0, 4))), Number(known.slice(0, 4)) + 1));
  const sources = Object.fromEntries(e.sources.filter((s) => cited.has(s.key)).map(({ key, what, published, url }) => [key, { what, published, url }]));
  return { skipped, question: { format: 1, id, question: `What did this change: ${e.title}?`, made, place, known, until, changes, sources } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, arg, year] = process.argv.slice(2), data = load();
  if (cmd === "country") {
    const p = data.places.get(arg), at = "2026-12-25", inside = [...data.places.values()].filter((x) => x.code.startsWith(`${arg}-`) && !x.to), n = (l) => inside.filter((x) => x.level === l).length;
    if (!p) console.log(`no place "${arg}"`); else {
      console.log(`${p.name}: ${n("region")} regions, ${n("district")} districts`);
      const wide = new Set([...data.places.values()].filter((g) => g.members?.split(" ").includes(arg)).map((g) => g.code).concat(p.parent, "world")), ev = data.events.filter((e) => e.places.some((x) => x === arg || x.startsWith(`${arg}-`))); console.log(`\n${ev.length} events with their own entry`); ev.sort((a, b) => a.effective.localeCompare(b.effective)).slice(-15).forEach((e) => console.log(`  ${e.effective.padEnd(10)} ${e.title}`));
      const far = data.events.filter((e) => !ev.includes(e) && e.places.some((x) => wide.has(x))), said = data.events.flatMap((e) => e.expected.filter((x) => x.place === arg).map(() => e.id));
      console.log(`\n${far.length} events that hit it from outside, ${said.length} forecasts for it in ${new Set(said).size} events`); far.sort((a, b) => a.effective.localeCompare(b.effective)).slice(-6).forEach((e) => console.log(`  ${e.effective.padEnd(10)} ${e.title}`));
      const db = join(ROOT, "data/model.db");
      if (existsSync(db)) { // the main figures, if the database was built on this machine
        const { DatabaseSync } = await import("node:sqlite"), q = new DatabaseSync(db, { readOnly: true }).prepare("select year, value, unit from figures where place = ? and measure = ? and source like 'worldbank/%' order by year desc limit 1"), n = (v) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en") : v.toFixed(1));
        console.log("\nmain figures"); for (const m of ["population_midyear", "share_65_and_older", "births_per_woman", "life_expectancy", "net_migration_midyear", "gdp_per_person_ppp", "gdp_growth", "inflation", "unemployment_rate_ilo", "exports"]) { const x = q.get(arg, m); if (x) console.log(`  ${m.padEnd(38)} ${n(x.value)} ${x.unit} (${x.year})`); }
      }
      const li = data.lists.filter((x) => x.places.includes(arg)); for (const k of new Set(li.map((x) => x.kind))) { const mine = li.filter((x) => x.kind === k).sort((a, b) => a.starts.localeCompare(b.starts)); console.log(`\n${mine.length} from lists: ${k}`); mine.slice(-4).forEach((x) => console.log(`  ${x.starts}${x.ends && x.ends !== x.starts ? ` to ${x.ends}` : ""}  ${x.what}`)); }
      console.log("\nrates today"); for (const l of data.levers.keys()) { const v = valueAt(data, l, arg, at); if (v && v.value !== "none") console.log(`  ${l.padEnd(38)} ${v.value} ${v.unit}, since ${v.since}`); }
    }
  } else if (cmd === "history") { // all legal values of a place at a few points in time: the quickest way to see a series that stopped being kept up
    const days = (year ? process.argv.slice(4) : ["1990", "2000", "2005", "2010", "2015", "2020", "2026"]).map((y) => first(`${y}-07-01`)), used = [...data.levers.keys()].filter((l) => days.some((d) => valueAt(data, l, arg, d)));
    console.log("on 1 July".padEnd(40) + days.map((d) => d.slice(0, 4).padStart(10)).join(""));
    for (const l of used) console.log(l.padEnd(40) + days.map((d) => { const v = valueAt(data, l, arg, d); return (v ? v.value.slice(0, 8) + (v.partly ? "~" : "") : "-").padStart(10); }).join(""));
  } else if (cmd === "value") {
    const [, l, p, d, k] = process.argv.slice(2);
    console.log(!data.levers.has(l) ? `no lever "${l}"` : JSON.stringify(valueAt(data, l, p, first(d), k) ?? "no value in the timeline"));
  } else if (cmd === "question") {
    try { const q = question(data, arg, year); if (q.skipped.length) console.error(`skipped, no calculator can move them yet: ${q.skipped.join(", ")}`); console.log(JSON.stringify(q.question, null, 2)); } catch (e) { console.error(e.message); process.exit(1); }
  } else {
    const wanted = process.argv.slice(3), mine = (x) => !arg || cmd !== "check" || (/\.(md|csv)$/.test(arg) ? wanted.some((a) => resolve(ROOT, "timeline", x.file) === resolve(a)) : x.file.startsWith(`events/${arg}/`) || x.file.startsWith(`places/${arg}`) || x.file.includes(`${arg}-`));
    const e = data.errors.filter(mine), w = data.warnings.filter(mine);
    console.log(`${data.events.length} events, ${data.places.size} places, ${data.levers.size} levers, ${data.values.length} dated rates, ${data.lists.length} rows in lists: ${e.length} errors, ${w.length} warnings`);
    for (const x of e) console.log(`  ERROR ${x.file}: ${x.text}`);
    for (const x of w) console.log(`  look at ${x.file}: ${x.text}`);
    if (cmd === "build" && !data.errors.length) console.log(`written to timeline/built/, ${build(data)} pairs of events at the same time`);
    process.exit(e.length ? 1 : 0);
  }
}
