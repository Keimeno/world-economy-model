// The five charts with example households, taken out of the ZEW paper without loss, and the length of every bar measured in them.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { pages } from "../../../../tools/source.mjs";

export const URL_OF_PAPER = "https://ftp.zew.de/pub/zew-docs/gutachten/Bundestagswahlprogramme_ZEW_2025.pdf";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** Number of the picture inside the PDF, and the values of the grid lines from top to bottom as printed at the axis. */
const CHARTS = {
  33: { object: 227, grid: [8000, 6000, 4000, 2000, 0, -2000, -4000] },
  34: { object: 232, grid: [12500, 10000, 7500, 5000, 2500, 0, -2500] },
  35: { object: 237, grid: [15000, 10000, 5000, 0] },
  36: { object: 242, grid: [12500, 10000, 7500, 5000, 2500, 0, -2500] },
  37: { object: 247, grid: [20000, 15000, 10000, 5000, 0] },
};
const FIRST_BAR = 105, BAR = 21.33, GROUP = 186; // pixels: left edge of the first bar, width of a bar, step from pay to pay

function picture(pdf, object) {
  const start = new RegExp(`[\\r\\n]${object} 0 obj`).exec(pdf.toString("latin1")).index, stream = pdf.indexOf("stream", start, "latin1");
  const head = pdf.toString("latin1", start, stream), number = (key) => Number(new RegExp(`/${key} (\\d+)`).exec(head)[1]);
  const from = stream + (pdf[stream + 6] === 13 ? 8 : 7);
  const width = number("Width"), height = number("Height"), pixels = inflateSync(pdf.subarray(from, from + number("Length")));
  if (pixels.length !== width * height * 3) throw new Error(`picture ${object} has an unexpected size`);
  return { height, at: (x, y) => pixels.subarray((y * width + x) * 3, (y * width + x) * 3 + 3) };
}

const isWhite = ([r, g, b]) => r > 240 && g > 240 && b > 240;
/** The background is a grey-blue: 212, 211, 216. Bars differ from it strongly, and so does their white edge, which is not counted. */
const isColour = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) > 40 || Math.max(r, g, b) < 90;

function gridLines(chart) {
  const rows = [];
  for (let y = 0; y < chart.height; y += 1) if (isWhite(chart.at(91, y))) rows.push(y);
  const lines = [];
  for (const y of rows) if (lines.length && y - lines.at(-1).at(-1) === 1) lines.at(-1).push(y); else lines.push([y]);
  return lines.map((line) => (line[0] + line.at(-1)) / 2);
}

/** For every chart: five pay levels with seven bars each, in euros as measured, and the euros of one pixel. */
export async function measured() {
  await pages(URL_OF_PAPER);
  const pdf = readFileSync(join(ROOT, "data/raw/sources", `${createHash("sha256").update(URL_OF_PAPER).digest("hex").slice(0, 16)}.pdf`));
  const out = {};
  for (const [figure, { object, grid }] of Object.entries(CHARTS)) {
    const chart = picture(pdf, object), lines = gridLines(chart).slice(1, -1); // the first and last line are the frame
    if (lines.length !== grid.length) throw new Error(`figure ${figure}: ${lines.length} grid lines, ${grid.length} expected: ${lines}`);
    const zero = lines[grid.indexOf(0)], perPixel = (grid[0] - grid.at(-1)) / (lines.at(-1) - lines[0]);
    const bar = (group, party) => {
      const x = Math.round(FIRST_BAR + GROUP * group + BAR * (party + 0.5)), rows = [];
      for (let y = 12; y < chart.height - 58; y += 1) if (isColour(chart.at(x, y))) rows.push(y);
      if (!rows.length) return 0;
      // the numbers above the bars are dark grey and stand apart from the bar: keep only the run that touches the zero line
      const run = rows.filter((y) => Math.abs(y - zero) < 4);
      if (!run.length) return 0;
      let top = Math.min(...run), bottom = Math.max(...run);
      while (rows.includes(top - 1)) top -= 1;
      while (rows.includes(bottom + 1)) bottom += 1;
      // the white edge is about two pixels wide and centred on the true end of the bar
      return bottom - zero > zero - top ? -(bottom + 1.5 - zero) * perPixel : (zero - top + 1.5) * perPixel;
    };
    out[figure] = { perPixel, bars: [0, 1, 2, 3, 4].map((group) => [0, 1, 2, 3, 4, 5, 6].map((party) => bar(group, party))) };
  }
  return out;
}
