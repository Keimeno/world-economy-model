import { add, inPricesOf, money } from "./money.ts"; import { pay, cpi, cpiFr } from "./values.ts";
const out: [string, boolean][] = [], refused = (what: string, f: () => unknown) => { try { f(); out.push([what, false]); } catch { out.push([what, true]); } };
// the door for data
type Series = { unit?: string; source?: string; published?: string; values: Record<number, number> };
const REGISTER = { rate: { unit: "share", min: 0, max: 0.6 }, pay: { unit: "EUR, current, per person and year", min: 3_000, max: 300_000 } };
const admit = (name: "rate" | "pay", s: Series) => { const q = REGISTER[name]; if (s.unit !== q.unit) throw new Error("unit"); if (!s.source || !s.published) throw new Error("source"); for (const v of Object.values(s.values)) if (!(v >= q.min && v <= q.max)) throw new Error("range"); return s; };
const good: Series = { unit: "share", source: "https://example.org", published: "2026-11-18", values: { 2026: 0.186 } }; admit("rate", good);
refused("8 18.6 where 0.186 is meant", () => admit("rate", { ...good, values: { 2026: 18.6 } }));
refused("9 thousands read as euros", () => admit("pay", { ...good, unit: REGISTER.pay.unit, values: { 2025: 49.147 } }));
refused("10 no unit", () => admit("rate", { source: "x", published: "2026-01-01", values: { 2026: 0.186 } }));
refused("11 no source", () => admit("rate", { unit: "share", values: { 2026: 0.186 } }));
refused("12 wrong label inside a file", () => add(pay, JSON.parse(JSON.stringify({ ...pay, currency: "DEM" }))));
refused("13 French prices on German pay", () => inPricesOf(pay, 2020, cpiFr));
refused("14 euros of 2026 plus euros of 2040", () => add(pay, money(50_000, "EUR", "current", "per year", "DE", 2040)));
// the clock for replays
const editions = [{ published: "2018-11-28", value: 0.2 }], asOf = (today: string) => { const e = editions.filter((x) => x.published <= today).at(-1); if (!e) throw new Error("not known yet"); return e; };
refused("15 a figure published after the replay's date", () => asOf("2017-12-31"));
// the shape of the code
const breaks = (file: string, text: string) => { const layer = file.split("/")[0]!; const bad: string[] = [];
  for (const [, to] of text.matchAll(/from "([^"]+)"/g)) if (layer === "blocks" && !/^@wem\/(money|state)$/.test(to!)) bad.push(`may not use ${to}`);
  if (layer === "blocks") for (const r of [/\bDate\b/, /Math\.random/, /\bfetch\(/, /\b\d[\d_]{3,}\b/]) if (r.test(text)) bad.push(String(r)); return bad; };
const clean = `import { inPricesOf } from "@wem/money"; export const run = (s, levers) => levers.rate * s.pay;`; if (breaks("blocks/a.ts", clean).length) throw new Error("clean block refused");
const shape = (t: string) => () => { const b = breaks("blocks/a.ts", t); if (b.length) throw new Error(b.join()); };
refused("16 a block that calls another block", shape(`import { run } from "../people/block.ts";`));
refused("17 a block that reads a price table itself", shape(`import cpi from "../../data/consumer-prices.json";`));
refused("18 a block with its own dice or clock", shape(`export const run = () => Math.random();`));
refused("19 a euro amount written into the code", shape(`export const run = (s) => Math.max(0, s.pay - 12_348);`));
// tests of the whole model: pensions, tax, prices over 20 years
type Slip = "none" | "fixed amount" | "allowance forgotten" | "money lost";
function model(scale: number, inflation: number, slip: Slip) { const real: number[] = []; let gap = 0;
  for (let t = 0; t <= 20; t++) { const p = (1 + inflation) ** t, wage = scale * 50_000 * p * 1.01 ** t, pension = 0.48 * wage;
    const allowance = slip === "fixed amount" ? 12_348 * p : slip === "allowance forgotten" ? scale * 12_348 : scale * 12_348 * p, tax = 0.2 * Math.max(0, pension - allowance);
    const paidIn = 2.4 * wage * 0.186, office = slip === "money lost" ? 0.01 * paidIn : 0, subsidy = pension - paidIn, received = pension - (slip === "money lost" ? office : 0);
    gap = Math.max(gap, Math.abs(paidIn + subsidy - received) / pension); real.push((received - tax) / p / scale, subsidy / wage); } return { real, gap }; }
const apart = (a: number[], b: number[]) => Math.max(...a.map((x, i) => Math.abs(x - b[i]!) / Math.max(1e-9, Math.abs(x))));
const tests = { "ten times": (s: Slip) => apart(model(1, 0.02, s).real, model(10, 0.02, s).real), "inflation": (s: Slip) => apart(model(1, 0, s).real, model(1, 0.05, s).real), "books": (s: Slip) => model(1, 0.02, s).gap };
for (const [name, f] of Object.entries(tests)) if (f("none") > 1e-9) throw new Error(`${name} fails on the right model: ${f("none")}`);
refused("20 a fixed amount: found by multiplying all money by ten", () => { if (tests["ten times"]("fixed amount") > 1e-9) throw new Error(); });
refused("21 an allowance nobody raised: found by running with 0% and 5% inflation", () => { if (tests.inflation("allowance forgotten") > 1e-9) throw new Error(); });
refused("22 money that leaves and never arrives: found by the books", () => { if (tests.books("money lost") > 1e-9) throw new Error(); });
for (const [w, ok] of out) console.log(ok ? "refused " : "PASSED! ", w); console.log(`${out.filter((x) => x[1]).length} of ${out.length} refused`);
console.log("size of slip 21 after 20 years:", ((1 - model(1, 0.02, "allowance forgotten").real.at(-2)! / model(1, 0.02, "none").real.at(-2)!) * 100).toFixed(1) + "% less pension after tax at 2% inflation");
// old currency: average pay of 1955 was 4,548 DM, pension value of 1957 was 5.35 DM
console.log("1955 pay", (4548 / 1.95583).toFixed(2), "| 1957 pension value", (5.35 / 1.95583).toFixed(4));
// speed: labels on every number or on the column
const N = 300_000, R = 40, x = new Float64Array(N).fill(1.5), y = new Float64Array(N).fill(2.5), z = new Float64Array(N); let keep = 0;
const time = (f: () => void) => { f(); const t = performance.now(); for (let r = 0; r < R; r++) f(); return (performance.now() - t) / R; };
const plain = time(() => { for (let i = 0; i < N; i++) z[i] = x[i]! + y[i]!; keep += z[7]!; });
const label = { currency: "EUR", prices: "current", kind: "per year" }, A = { label, v: x }, B = { label: { ...label }, v: y };
const column = time(() => { if (A.label.currency !== B.label.currency || A.label.prices !== B.label.prices || A.label.kind !== B.label.kind) throw new Error(); const p = A.v, q = B.v; for (let i = 0; i < N; i++) z[i] = p[i]! + q[i]!; keep += z[7]!; });
const many = Array.from({ length: N }, () => pay), single = time(() => { let s = 0; for (let i = 0; i < N; i++) s += add(many[i]!, pay).amount; keep += s; });
console.log(`300,000 additions: bare ${plain.toFixed(2)} ms, label on the column ${column.toFixed(2)} ms, label on every number ${single.toFixed(2)} ms`, keep > 0 ? "" : "!");
