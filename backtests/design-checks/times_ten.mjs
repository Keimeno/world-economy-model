// The times-ten test on the real German tax code: multiply all money by ten, divide the result by ten. Differences above rounding are amounts
// written into the code. Found: the cap of 1,900 euros for other insurance (visible in taxable income at low pay).      node times_ten.mjs
import { plannedLaw } from "../../cases/de/levers/tax.ts"; import { settingOn } from "../../cases/de/what-if.ts"; import { householdTaxes } from "../../rules/de/tax/household.ts";
const P = plannedLaw(settingOn("2024-12-20").households, 2024).law, T = structuredClone(P), scaled = [], left = [];
for (const [k, v] of Object.entries(P)) { if (typeof v === "number") { if (/rate|share|factor|percent/i.test(k) || Math.abs(v) < 30) { left.push(`${k} ${v}`); } else { T[k] = v * 10; scaled.push(k); } } else if (Array.isArray(v) && /^zone[23]$/.test(k)) T[k] = [v[0] / 10, v[1], ...(v.length > 2 ? [v[2] * 10] : [])]; else if (Array.isArray(v) && /^zone[45]$/.test(k)) T[k] = [v[0], v[1] * 10]; else left.push(`${k} (${typeof v})`); }
console.log("multiplied by ten:", scaled.join(", ")); console.log("left alone:", left.join(", "));
const net = (p, pay) => { const e = { salary: pay, pension: 0, pensionTaxableShare: 1, childless: true, age: 40 }, r = householdTaxes(p, [e]); return { tax: r.incomeTax, soli: r.solidarity, social: Object.values(r.contributions[0]).reduce((a, b) => a + b, 0), taxable: r.taxableIncome }; };
console.log("pay      income tax x1 | x10/10     solidarity       contributions      taxable income");
for (const pay of [8000, 15000, 25000, 40000, 50000, 80000, 120000, 300000]) { const a = net(P, pay), b = net(T, pay * 10); console.log(String(pay).padEnd(8), ["tax", "soli", "social", "taxable"].map((k) => `${a[k].toFixed(1)} | ${(b[k] / 10).toFixed(1)}`.padEnd(22)).join(" ")); }
