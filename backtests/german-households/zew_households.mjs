// Can the Zenarios tax code reproduce what ZEW published for the seven German party programmes of 2025?
// Test: change in yearly take-home income for a single employee and for a couple with one earner, no children.
// Source: ZEW, Reformvorschläge der Parteien zur Bundestagswahl 2025 (17 January 2025): rules on pages 5 to 11, results in
// figures 33 and 36 (read from the pictures). Law of 2024 as the starting point, as in the study.
//   cd ~/Code/tests/zenarios-web && node --experimental-strip-types --import ./scripts/test-hooks.mjs \
//     ~/Code/tests/economy-sim/backtests/german-households/zew_households.mjs
import { homedir } from "node:os";
const V = `${homedir()}/Code/tests/zenarios-web/src/lib/calc/vendor/zenarios/`;
const { estimateGermanTax } = await import(V + "germanyTax.ts");
const { GERMANY_PARAMS } = await import(V + "germanyParams.ts");

// A tariff from its corner points: basic allowance, start of the second zone, top rate, highest rate, and the marginal
// rates there. Gives the coefficients of the formula in § 32a EStG.
function tariff(e0, e1, e2, e3, t1 = 0.2397, top = 0.42, max = 0.45, t0 = 0.14) {
  const y = (e1 - e0) / 1e4, z = (e2 - e1) / 1e4;
  const zone2 = y > 0 ? [((t1 - t0) * 1e4) / (2 * y), t0 * 1e4] : [0, 0];
  const c = (zone2[0] * y + zone2[1]) * y, zone3 = [((top - t1) * 1e4) / (2 * z), t1 * 1e4, c];
  const at = (zone3[0] * z + zone3[1]) * z + c, d4 = top * e2 - at;
  return { basicAllowance: e0, zone2Limit: e1, zone3Limit: e2, zone4Limit: e3, zone2, zone3, zone4: [top, d4], zone5: [max, max * e3 - (top * e3 - d4)] };
}
const LAW = { ...GERMANY_PARAMS[2025], ...tariff(11_784, 17_005, 66_760, 277_825), pensionCeiling: 90_600, healthCeiling: 62_100, healthRate: 0.0815, careRate: 0.017, solidarityExemptionSingle: 18_130, solidarityExemptionJoint: 36_260, minijobLimitMonthly: 538 };
const HIGH = Math.round(277_825 * 1.063), NO_SOLI = { solidarityRate: 0, solidarityPhaseInRate: 0 };
// `clean`: ZEW prints the whole curve. For the other two it leaves one corner open; we took the one that fits, so they are no
// proof, only a sign that nothing else is missing.
const PLANS = {
  SPD: { clean: true, ...tariff(13_230, 18_451, 77_021, 210_000, 0.2397, 0.45, 0.47), solidarityExemptionSingle: 21_189, solidarityExemptionJoint: 42_378, bonus: 136 },
  "CDU/CSU": { clean: true, ...tariff(11_884, 17_005, 80_000, HIGH, 0.21), ...NO_SOLI },
  Grüne: { clean: true, ...tariff(12_500, 17_005, 73_500, 250_000, 0.2397, 0.465, 0.5), ...NO_SOLI, employeeLumpSum: 1_500, bonus: 136, extra: [100_000, 0.015] },
  FDP: { clean: true, ...tariff(12_784, 12_784, 96_600, HIGH, 0.14), ...NO_SOLI, bonus: 136 },
  AfD: { clean: true, ...tariff(15_000, 17_005, 66_760, 277_825), ...NO_SOLI, employeeLumpSum: 2_000 },
  "Die Linke": { clean: false, ...tariff(16_800, 22_021, 70_000, 260_533, 0.2397, 0.53, 0.6), bonus: 320 },
  BSW: { clean: false, ...tariff(16_600, 17_005, 56_630, 277_825) },
};
const HOUSEHOLDS = {
  "single employee": {
    adults: 1, pay: [20_000, 40_000, 60_000, 80_000, 120_000],
    zew: { SPD: [410, 554, 650, 765, 156], "CDU/CSU": [48, 538, 1119, 1854, 3999], Grüne: [520, 316, 204, -32, 79], FDP: [158, 1729, 3209, 4940, 8378], AfD: [12, 833, 878, 928, 2710], "Die Linke": [3756, 2379, 1314, 170, -4335], BSW: [914, 824, 495, 6, null] },
  },
  "couple, one earner, no children": {
    adults: 2, pay: [40_000, 60_000, 80_000, 120_000, 180_000],
    zew: { SPD: [840, 1027, 1126, 1361, 1791], "CDU/CSU": [111, 589, 1179, 2623, 5796], Grüne: [619, 600, 538, 199, -74], FDP: [786, 2141, 3730, 7348, 13841], AfD: [1266, 1423, 1448, 1503, 2894], "Die Linke": [1928, 3222, 3319, 2158, -3722], BSW: [1288, 1789, 1607, 694, null] },
  },
};
function net(p, pay, adults) {
  const earner = { salary: pay, statutoryInsured: true, pension: 0, pensionTaxableShare: 1, otherTaxable: 0, age: 40 };
  const people = adults === 2 ? [earner, { ...earner, salary: 0 }] : [earner];
  const r = estimateGermanTax(p, people, { filing: adults === 2 ? "joint" : "individual", churchTax: false, region: "NW", childless: true, taxYear: 2025 });
  const extra = p.extra ? adults * Math.max(0, r.taxableIncome / adults - p.extra[0]) * p.extra[1] : 0;
  return pay - r.incomeTax - r.solidarity - r.social.reduce((a, b) => a + b, 0) - extra + adults * (p.bonus ?? 0);
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, rows = [];
for (const [name, h] of Object.entries(HOUSEHOLDS)) {
  console.log(`\n${name}: change in yearly take-home income, euros, ZEW / Zenarios tax code\n${"".padEnd(10)}${h.pay.map((p) => String(p).padStart(17)).join("")}`);
  for (const [party, { clean, ...change }] of Object.entries(PLANS)) {
    const plan = { ...LAW, ...change }, ours = h.pay.map((pay) => Math.round(net(plan, pay, h.adults) - net(LAW, pay, h.adults)));
    ours.forEach((v, i) => { const z = h.zew[party][i]; if (z !== null) rows.push({ party, clean, lowest: i === 0, miss: Math.abs(v - z), size: Math.abs(z) }); });
    console.log(party.padEnd(10) + ours.map((v, i) => `${h.zew[party][i] ?? "-"} / ${v}`.padStart(17)).join(""));
  }
}
const say = (label, r) => { const m = r.map((x) => x.miss).sort((a, b) => a - b); console.log(`${label}: ${r.length} results, average miss ${mean(m).toFixed(0)} euros a year, middle ${m[m.length >> 1]}, largest ${m.at(-1)}; saying "no change" would miss by ${mean(r.map((x) => x.size)).toFixed(0)}`); };
console.log("");
say("Five parties with a complete curve, without the lowest pay level", rows.filter((r) => r.clean && !r.lowest));
say("All seven, without the lowest pay level", rows.filter((r) => !r.lowest));
say("Lowest pay level, where benefits matter (not in the tax code)", rows.filter((r) => r.lowest));
