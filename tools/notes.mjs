// Reads and writes the note format shared by research/ and timeline/: a header between --- lines, tables under ## headings, CSV.
export const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
export function front(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const k = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (!k) return { error: `cannot read this line: "${line.slice(0, 60)}"` };
    let v = k[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    else v = v.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
    meta[k[1]] = v;
  }
  return { meta, body: m[2] };
}
export const cells = (line) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
export function table(body, heading) {
  const lines = body.split(/\r?\n/);
  const at = lines.findIndex((l) => new RegExp(`^##\\s+${heading}\\s*$`, "i").test(l));
  if (at < 0) return null;
  const rows = [];
  for (const l of lines.slice(at + 1)) {
    if (/^##\s/.test(l)) break;
    if (l.trim().startsWith("|")) rows.push(cells(l));
  }
  return rows.length ? { head: rows[0].map((h) => h.toLowerCase()), rows: rows.slice(2) } : null;
}

export const csv = (rows) => rows.map((r) => r.map((c) => (/[",\n]/.test(String(c ?? "")) ? `"${String(c).replace(/"/g, '""')}"` : String(c ?? ""))).join(",")).join("\n") + "\n";
export function readCsv(text) {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i], row = rows.at(-1);
    if (quoted) { if (c !== '"') row[row.length - 1] += c; else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i += 1; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0]);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
