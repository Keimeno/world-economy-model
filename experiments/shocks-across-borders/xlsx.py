"""Reads a sheet of an Excel file with the standard library alone."""
import re, zipfile
from xml.etree import ElementTree as E
N = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}; REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
def sheets(path):
    z = zipfile.ZipFile(path); links = {r.get("Id"): r.get("Target") for r in E.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    return {s.get("name"): "xl/" + links[s.get(REL)].removeprefix("/xl/") for s in E.fromstring(z.read("xl/workbook.xml")).find("m:sheets", N)}
def read(path, sheet):
    z = zipfile.ZipFile(path); text = ["".join(t.text or "" for t in s.iter("{%s}t" % N["m"])) for s in E.fromstring(z.read("xl/sharedStrings.xml"))]
    for r in E.fromstring(z.read(sheets(path)[sheet])).iter("{%s}row" % N["m"]):
        out = {}
        for c in r.findall("m:c", N):
            v = c.find("m:v", N)
            if v is not None: out[re.match("[A-Z]+", c.get("r"))[0]] = text[int(v.text)] if c.get("t") == "s" else v.text
        yield int(r.get("r")), out
