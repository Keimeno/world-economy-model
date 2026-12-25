// The same two workloads in JavaScript (Node), one core, to compare with speed.rs.   node speed.mjs
const n = 4000; let s0 = 123456789, s1 = 362436069;
const r01 = () => { let t = s0; const s = s1; s0 = s; t ^= t << 23; t ^= t >>> 17; t ^= s ^ (s >>> 26); s1 = t; return ((t + s) >>> 0) / 4294967295; };
const a = new Float32Array(n * n).map(() => (r01() * 1.1) / n), shock = new Float32Array(n).map(r01);
function scenario(rounds) {
  let x = Float32Array.from(shock), y = new Float32Array(n);
  for (let k = 0; k < rounds; k++) { for (let i = 0; i < n; i++) { let sum = shock[i]; const o = i * n; for (let j = 0; j < n; j++) sum += a[o + j] * x[j]; y[i] = sum; } [x, y] = [y, x]; }
  return x[0];
}
let t = performance.now(); let keep = 0; for (let i = 0; i < 3; i++) keep += scenario(30);
console.log(`network, 1 core: ${((performance.now() - t) / 3).toFixed(0)} ms per scenario`);
const LO = [12000, 17000, 30000, 66000, 277000], RATE = [0.14, 0.24, 0.3, 0.42, 0.45];
const tax = (y) => { let v = 0; for (let i = 0; i < 5; i++) { const hi = i < 4 ? LO[i + 1] : Infinity; if (y > LO[i]) v += (Math.min(y, hi) - LO[i]) * RATE[i]; } return v; };
const N = 1e6, pay = new Float32Array(N), sav = new Float32Array(N), job = new Uint8Array(N).fill(1);
for (let i = 0; i < N; i++) { const r = r01(); pay[i] = 1200 + 6000 * r * r; sav[i] = 5000 * r; }
t = performance.now(); let total = 0;
for (let i = 0; i < N; i++) for (let m = 0; m < 120; m++) {
  const r = r01(); job[i] = job[i] ? (r > 0.01 ? 1 : 0) : r < 0.15 ? 1 : 0;
  const gross = job[i] ? pay[i] : pay[i] * 0.6, net = gross - (job[i] ? tax(gross * 12) / 12 : 0), spend = net * 0.88 + sav[i] * 0.002;
  sav[i] += net - spend; total += spend;
}
const e = (performance.now() - t) / 1000; console.log(`people, 1 core: 1 million x 10 years of months in ${e.toFixed(2)} s = ${(120 / e).toFixed(0)} million person-months/s`, keep > 0 && total > 0 ? "" : "?");
