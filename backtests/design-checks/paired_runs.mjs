// Does an uncertain economy spoil a household result? Plan against today's law with pay uncertain by 10%: the same pay in both runs, and a
// different pay in each. Also shows that impossible tax brackets pass the sketch's check.      node paired_runs.mjs
import { net, LAW } from "../../engine/modules/german-taxes.mjs"; import { readFileSync } from "node:fs";
const plan = (id) => ({ ...LAW, ...Object.fromEntries(JSON.parse(readFileSync(new URL(`../../engine/questions/${id}.json`, import.meta.url), "utf8")).changes.map((c) => [c.lever, c.value])) });
let s = 3; const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }, z = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const range = (v) => { v.sort((a, b) => a - b); return `${v[Math.floor(v.length * 0.1)].toFixed(0)} to ${v[Math.floor(v.length * 0.9)].toFixed(0)}`; };
console.log("\nSingle, 50,000 euros, pay uncertain by 10% (80% range): plan against today's law, euros a year");
for (const id of ["de-2025-fdp", "de-2025-spd", "de-2025-cdu-csu", "de-2025-gruene"]) { const P = plan(id), h = (p) => ({ adults: 1, pay: p }), level = [], paired = [], apart = [], exact = net(P, h(50000)) - net(LAW, h(50000));
  for (let i = 0; i < 1500; i++) { const a = 50000 * (1 + (0.1 / 1.2816) * z()), b = 50000 * (1 + (0.1 / 1.2816) * z()); level.push(net(LAW, h(a))); paired.push(net(P, h(a)) - net(LAW, h(a))); apart.push(net(P, h(a)) - net(LAW, h(b))); }
  console.log(`  ${id.padEnd(16)} without uncertainty ${exact.toFixed(0).padStart(5)}   same pay in both runs ${range(paired).padStart(13)}   different pay ${range(apart).padStart(15)}   take-home itself ${range(level)}`); }
console.log("\nimpossible brackets pass the check? second zone from 70,000, top rate from 66,760:", net({ ...LAW, second_zone_from: 70000 }, { adults: 1, pay: 90000 }).toFixed(0), "| both at 66,760:", net({ ...LAW, second_zone_from: 66760 }, { adults: 1, pay: 90000 }), "| today's law:", net(LAW, { adults: 1, pay: 90000 }).toFixed(0));
