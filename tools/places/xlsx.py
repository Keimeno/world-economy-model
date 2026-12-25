"""Reads an .xlsx file with nothing but the standard library: {sheet name: [ {column letter: text} ]}."""
import re, zipfile
import xml.etree.ElementTree as ET

N = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def book(path):
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        shared = ["".join(t.text or "" for t in s.iter(N + "t")) for s in ET.fromstring(z.read("xl/sharedStrings.xml"))]
    names = [s.get("name") for s in ET.fromstring(z.read("xl/workbook.xml")).iter(N + "sheet")]
    files = sorted((n for n in z.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml", n)), key=lambda n: int(re.search(r"\d+", n)[0]))
    out = {}
    for name, f in zip(names, files):
        out[name] = []
        for row in ET.fromstring(z.read(f)).iter(N + "row"):
            cells = {}
            for c in row.iter(N + "c"):
                v = c.find(N + "v")
                text = "".join(t.text or "" for t in c.iter(N + "t")) if c.get("t") == "inlineStr" else None if v is None else shared[int(v.text)] if c.get("t") == "s" else v.text
                if text and text.strip():
                    cells[re.match(r"[A-Z]+", c.get("r"))[0]] = text.strip()
            out[name].append(cells)
    return out
