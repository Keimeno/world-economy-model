// Measures figures 105 and 112 of the council's report 2020/21 (pages 18 and 33). The paper prints no numbers next to the marks, but the PDF holds every mark as
// a drawn shape with its place, so they can be read to about 0.02 points. Checked with the values that the paper does print.
//   node data/facts/de-measures/extract/curves.mjs     prints what was measured
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

export const URL2020 = "https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/jg202021/JG202021_Kapitel_6.pdf";
const SOURCES = join(import.meta.dirname, "../../../raw/sources");

/** Drawing commands of one object of the PDF. */
async function drawing(object) {
  await pages(URL2020); // fetches the paper once
  const file = readFileSync(join(SOURCES, `${createHash("sha256").update(URL2020).digest("hex").slice(0, 16)}.pdf`));
  const at = file.indexOf(`\r${object} 0 obj`), start = file.indexOf("stream\r\n", at) + 8, length = Number(/\/Length (\d+)/.exec(file.subarray(at,
    start).toString("latin1"))?.[1]);
  if (at < 0 || !length) throw new Error(`object ${object} not found, the paper has changed`);
  return inflateSync(file.subarray(start, start + length)).toString("latin1");
}
/** Every painted shape: kind (fill or line), colour, box and number of points. */
function shapes(text) {
  const out = [], kept = [];
  let place = [1, 0, 0, 1, 0, 0], fill = "", line = "", n = [], points = [];
  const put = (x, y) => points.push([place[0] * x + place[2] * y + place[4], place[1] * x + place[3] * y + place[5]]);
  for (const [t] of text.matchAll(/\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f\s]*>|\/[^\s/[\]()<>]+|[[\]]|[^\s[\]()<>/]+/g)) {
    if (/^[-+]?\d*\.?\d+$/.test(t)) { n.push(Number(t)); continue; }
    if (/^[(<[/]/.test(t)) continue;
    if (t === "q") kept.push([place, fill, line]);
    else if (t === "Q") [place, fill, line] = kept.pop() ?? [place, fill, line];
    else if (t === "cm") { const [a, b, c, d, e, f] = n.slice(-6), [A, B, C, D, E, F] = place;
      place = [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F]; }
    else if (/^[mlcvy]$/.test(t) && n.length > 1) put(...n.slice(-2));
    else if (t === "re") { const [x, y, w, h] = n.slice(-4); put(x, y); put(x + w, y + h); }
    else if (t === "scn") fill = n.slice(-3).join(" ");
    else if (t === "SCN") line = n.slice(-3).join(" ");
    else if (/^(f\*?|S|s|B\*?)$/.test(t)) {
      const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
      if (points.length) out.push({ kind: t[0] === "f" ? "fill" : "line", colour: t[0] === "f" ? fill : line, x: [Math.min(...xs), Math.max(...xs)],
        y: [Math.min(...ys),
        Math.max(...ys)], points: points.length });
      points = [];
    } else if (t === "n") points = [];
    n = [];
  }
  return out;
}
const FIGURES = {
  112: { object: 88, printed: { level: 50.5, rate: 18.6, federal: 3.1, age: 64.2 },
    panels: { level: [96, 186, 185, 285, 40, 52], rate: [202, 292, 185, 285, 18, 26], federal: [310, 400, 185, 285, 2.5, 4.5], age: [416, 506, 185, 285, 64,
      66] },
    colours: { "0 0.38 0.639": "base", "0.71 0.122 0.522": "ended45", "1 0.6 0.2": "mothers" } },
  105: { object: 58, printed: { level: 50.5, rate: 18.6, federal: 3.1, age: 64.2 },
    panels: { level: [110, 259, 345, 440, 30, 54], rate: [324, 470, 345, 440, 18, 30], federal: [110, 259, 212, 320, 3, 8], age: [324, 470, 212, 320, 64, 70] },
    colours: { "0 0.38 0.639": "base", "0.4 0.6 0.2": "age", "0.29 0.761 0.949": "floor", "1 0.8 0": "cap", "0.71 0.122 0.522": "both" } },
};
/** { 112: { "rate base 2030": 20.83, ... }, 105: ... } in the units of the axis: percent, or years for the age. */
export async function measure() {
  const out = {};
  for (const [figure, { object, printed, panels, colours }] of Object.entries(FIGURES)) {
    const all = shapes(await drawing(object)), found = out[figure] = {};
    for (const [panel, [left, right, low, high, first, last]] of Object.entries(panels)) {
      const here = all.filter((s) => s.x[0] >= left && s.x[1] <= right && s.y[0] >= low && s.y[1] <= high);
      const ticks = here.filter((s) => s.kind === "line" && s.points === 2 && s.x[1] - s.x[0] < 3.2 && s.x[1] - s.x[0] > 2.5 && !(s.colour in colours)).map(
        (s) => s.y[0]);
      const bottom = Math.min(...ticks), top = Math.max(...ticks), value = (y) => first + (y - bottom) / (top - bottom) * (last - first);
      for (const s of here) {
        const who = colours[s.colour], y = value((s.y[0] + s.y[1]) / 2);
        if (!who) continue;
        // a short line marks 2020, a diamond 2025, a circle 2030, a triangle 2080
        if (s.kind === "line" && s.points === 2 && s.y[0] === s.y[1]) { if (Math.abs(
          y - printed[panel]) > 0.12) throw new Error(`figure ${figure}: ${panel} 2020 measured ${y}, printed ${printed[panel]}`); }
        else if (s.kind === "fill") found[`${panel} ${who} ${s.points === 3 ? 2080 : s.points === 4 ? 2025 : 2030}`] = Number(y.toFixed(2));
      }
    }
  }
  // values the text prints on pages 17 and 18
  for (const [name, value, gap] of [["rate base 2080", 25, 0.1], ["level base 2080", 42, 0.1], ["federal both 2080", 7.3, 0.05], ["level floor 2080", 48, 0.1],
    ["rate cap 2080", 20, 0.1],
    ["rate floor 2080", 28, 0.5]]) if (!(Math.abs(out[105][name] - value) <= gap)) throw new Error(
      `figure 105: ${name} measured ${out[105][name]}, printed ${value}`);
  return out;
}
if (process.argv[1] === import.meta.filename) console.log(await measure());
