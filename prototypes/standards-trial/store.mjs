// Results of 10,000 runs as a column file against an ordinary row database (SQLite).      node store.mjs
import { writeFileSync, readFileSync, statSync, rmSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
const ms = (f) => { const t = performance.now(), r = f(); return [performance.now() - t, r]; }, mb = (b) => (b / 1e6).toFixed(0) + " MB";
// a question asks for 20 figures over 50 years, 10,000 runs: one column of numbers
const RUNS = 10_000, FIG = 20, YEARS = 50, N = RUNS * FIG * YEARS, col = new Float64Array(N); let s = 1;
for (let i = 0; i < N; i++) { s = (Math.imul(s, 1103515245) + 12345) | 0; col[i] = (s >>> 0) / 2 ** 32; }
const range = (c) => { const out = []; for (let k = 0; k < FIG * YEARS; k++) { const v = c.slice(k * RUNS, (k + 1) * RUNS).sort(); out.push([v[RUNS * 0.1], v[RUNS * 0.5], v[RUNS * 0.9]]); } return out; };
const [w] = ms(() => writeFileSync("col.bin", col)), [r, back] = ms(() => { const b = readFileSync("col.bin"); return new Float64Array(b.buffer, b.byteOffset, b.length / 8); }), [q, a] = ms(() => range(back));
console.log(`column file: ${N / 1e6} million numbers, ${mb(statSync("col.bin").size)}, write ${w.toFixed(0)} ms, read ${r.toFixed(0)} ms, all 1,000 ranges ${q.toFixed(0)} ms`);
// the same in an ordinary row database, a tenth of it
const M = N / 10, db = new DatabaseSync("rows.db"); db.exec("PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; CREATE TABLE r(run INTEGER, figure INTEGER, year INTEGER, value REAL)");
const put = db.prepare("INSERT INTO r VALUES (?,?,?,?)"), [wi] = ms(() => { db.exec("BEGIN"); for (let i = 0; i < M; i++) put.run(i % RUNS, (i / RUNS / YEARS) | 0, ((i / RUNS) | 0) % YEARS, col[i]); db.exec("COMMIT"); });
const [qi] = ms(() => { for (const x of db.prepare("SELECT figure, year, avg(value) FROM r GROUP BY figure, year").iterate()) x; });
console.log(`row database: ${M / 1e6} million rows, ${mb(statSync("rows.db").size)}, write ${wi.toFixed(0)} ms, averages only ${qi.toFixed(0)} ms`);
console.log(`per million numbers: column file ${mb(statSync("col.bin").size / (N / 1e6))} and ${(w / (N / 1e6)).toFixed(1)} ms, row database ${mb(statSync("rows.db").size / (M / 1e6))} and ${(wi / (M / 1e6)).toFixed(0)} ms`);
console.log("one full run, 200 countries x 50 years x 500 figures:", mb(200 * 50 * 500 * 8), "| 10,000 full runs:", (200 * 50 * 500 * 8 * 1e4 / 1e9).toFixed(0), "GB | asked-for results of 10,000 runs:", mb(N * 8)); db.close(); rmSync("col.bin"); rmSync("rows.db");
