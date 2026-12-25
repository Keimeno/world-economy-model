// The production side of "Economic Scenarios for Transformative AI" (Korinek, Jones, Sacher, Cotter, McCrory, 2026;
// published by the Anthropic Institute, an AI company's institute), rebuilt from its equations (1) to (6). The paper's
// job-search block is not rebuilt: employment is an input here (`work`, 1 = as many people in work as without AI).
//   node model.mjs
//
// Dials ("AI by 2030, compared with a world without it"):
//   reach     share of all paid work whose tasks AI can do                 (m)
//   use       share of that work actually done with AI                     (d)
//   gain      how much cheaper such a task gets, log points (0.45 = 36%)   (a)
//   automate  share of AI use that replaces the worker instead of helping  (psi)
//   newWork   new human tasks per automated one                            (rho)
//   capital   how readily investment follows higher returns                (epsilon)
//   work      people in work, relative to a world without AI (1 = nobody stays unemployed because of AI)
export const BASE = { laborShare: 0.6, sigma: 0.5, capital: 3, work: 1 };
export const SCENARIOS = {
  modest: { reach: 0.2, use: 0.2, gain: 0.3, automate: 0.5, newWork: 0.5 },
  substantial: { reach: 0.3, use: 0.4, gain: 0.45, automate: 0.75, newWork: 0.25 },
  extreme: { reach: 0.5, use: 0.6, gain: 0.8, automate: 0.9, newWork: 0 },
};
export function solve(dials) {
  const { reach, use, gain, automate, newWork, laborShare: sL, sigma, capital: eps, work } = { ...BASE, ...dials };
  const sK = 1 - sL, x = reach * use, e = 1 - sigma, cheap = Math.exp(-gain * e);
  // Expenditure shares by who does the work, given the wage W and the price of capital R (both 1 without AI).
  const labor = (W) => sL * (1 - x + x * (1 - automate) * cheap + newWork * automate * x) * W ** e;
  const cap = (R) => (sK - sL * newWork * automate * x + sL * x * automate * cheap) * R ** e;
  // For a given R the price level must stay 1, which fixes W; then capital supply = capital demand fixes R.
  const wage = (R) => ((1 - cap(R)) / labor(1)) ** (1 / e);
  const gap = (R) => { const W = wage(R), s = labor(W); return Math.log((W * work * sL) / s) - Math.log((R ** (1 + eps) * sK) / cap(R)); };
  let lo = 0.5, hi = 3;
  while (1 - cap(hi) <= 0) hi *= 0.95;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (gap(mid) > 0) lo = mid; else hi = mid; }
  const R = (lo + hi) / 2, W = wage(R), share = labor(W), Y = (W * work * sL) / share, K = R ** eps;
  return { gdp: 100 * (Y - 1), wage: 100 * (W - 1), laborShare: 100 * share, capitalStock: 100 * (K - 1), rental: 100 * (R - 1), tfp: 100 * (Y / (K ** sK * work ** sL) - 1) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const paper = { modest: [1.6, 0.7, 59.4, 3.9], substantial: [8.3, 2.1, 56.1, 4.6], extreme: [32.4, 9.7, 45.2, 11.9] };
  const row = (k, r, p) => console.log(`${k.padEnd(13)} ${r.gdp.toFixed(1).padStart(6)}% (${p[0]})  ${r.wage.toFixed(1).padStart(5)}% (${p[1]})  ${r.laborShare.toFixed(1)}% (${p[2]})`);
  console.log("2030 against no AI. In brackets: the paper.\nEverybody finds new work at once:\n              output          average pay    labour share");
  for (const [k, d] of Object.entries(SCENARIOS)) row(k, solve(d), paper[k]);
  console.log("With the unemployment the paper reports (3.8% without AI):");
  for (const [k, d] of Object.entries(SCENARIOS)) row(k, solve({ ...d, work: (100 - paper[k][3]) / 96.2 }), paper[k]);
  console.log("\nFrom the middle scenario, move one dial at a time to its modest and its extreme value: output, pay");
  for (const dial of Object.keys(SCENARIOS.modest)) { const [a, b] = ["modest", "extreme"].map((s) => solve({ ...SCENARIOS.substantial, [dial]: SCENARIOS[s][dial] })); console.log(`  ${dial.padEnd(9)} output ${a.gdp.toFixed(1)}% to ${b.gdp.toFixed(1)}%   pay ${a.wage.toFixed(1)}% to ${b.wage.toFixed(1)}%   labour share ${a.laborShare.toFixed(1)}% to ${b.laborShare.toFixed(1)}%`); }
  for (const c of [1, 3, 6]) { const r = solve({ ...SCENARIOS.extreme, capital: c }); console.log(`  extreme, investment response ${c}: output ${r.gdp.toFixed(1)}%, pay ${r.wage.toFixed(1)}%`); }
}
