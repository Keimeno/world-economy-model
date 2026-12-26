"""Reads the list of budget changes from the files in data/ and writes data/cases.csv (stays out of git: IMF terms).
Prints counts and checks only. No outcome is read: of the workbook only country, year and the three IMF columns are used.
Usage: python3 read-cases.py"""
import collections, csv, os, re, zipfile
from xml.etree import ElementTree
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, "data")
RICH = dict(AUS="AU", AUT="AT", BEL="BE", CAN="CA", DNK="DK", FIN="FI", FRA="FR", DEU="DE", IRL="IE", ITA="IT", JPN="JP", NLD="NL", PRT="PT",
            ESP="ES", SWE="SE", GBR="GB", USA="US")
LATIN = dict(ARG="AR", BOL="BO", BRA="BR", CHL="CL", COL="CO", CRI="CR", DOM="DO", ECU="EC", GTM="GT", JAM="JM", MEX="MX", PRY="PY", PER="PE", URY="UY")
NAMES = {"Argentina": "AR", "Bolivia": "BO", "Brazil": "BR", "Chile": "CL", "Colombia": "CO", "Costa Rica": "CR", "Dominican Republic": "DO",
         "Ecuador": "EC", "Guatemala": "GT", "Jamaica": "JM", "Mexico": "MX", "Paraguay": "PY", "Peru": "PE", "Uruguay": "UY"}
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"

def rich():
    """Sheet "data" of the workbook: imf_total, imf_tax, imf_spending = Table A1 of IMF working paper 24/210, 1978 to 2019."""
    book = zipfile.ZipFile(os.path.join(DATA, "zenodo-25228811.xlsx"))
    shared = ["".join(t.text or "" for t in s.iter(S + "t")) for s in ElementTree.fromstring(book.read("xl/sharedStrings.xml"))]
    def cells(row):
        for c in row:
            v = c.find(S + "v")
            if v is not None: yield re.match("[A-Z]+", c.get("r"))[0], shared[int(v.text)] if c.get("t") == "s" else v.text
    rows = ElementTree.fromstring(book.read("xl/worksheets/sheet2.xml")).iter(S + "row")
    wanted = ("iso3", "year", "imf_total", "imf_tax", "imf_spending")
    column = {letter: name for letter, name in cells(next(rows)) if name in wanted}
    covered, out = set(), []
    for row in rows:
        r = {column[k]: v for k, v in cells(row) if k in column}
        if "imf_total" not in r: continue
        size = [float(r[k]) for k in wanted[2:]]
        covered.add((RICH[r["iso3"]], int(r["year"])))
        if any(abs(x) > 1e-9 for x in size): out.append((RICH[r["iso3"]], int(r["year"]), *size))
    return covered, out

def latin():
    """What was done = announced + "credibility" (done minus announced), Table B.1 of Banque de France working paper 764.
    Which cases count: the 76 headings "country year" in appendix II of Carriere-Swallow, David and Leigh (2019), 1989 to 2016."""
    sizes = {}
    for line in open(os.path.join(DATA, "banque-de-france-wp764.txt")):
        m = re.match(r"([A-Z]{3}) (\d{4})((?: -?[\d.]+){6})$", line.strip())
        if not m: continue
        n = [None if x == "." else float(x) for x in m[3].split()]
        parts = [None if None in (n[i], n[i + 3]) else round(n[i] + n[i + 3], 2) for i in range(3)]
        sizes[LATIN[m[1]], int(m[2])] = parts
    lines = open(os.path.join(DATA, "carriere-swallow-david-leigh-2019.txt")).read().split("\n")
    start = next(i for i, l in enumerate(lines) if l.startswith("Country by Country Summary of Consolidation Episodes"))
    entries = {}
    for i, line in enumerate(lines):
        m = re.fullmatch(r"([A-Z][A-Za-z ]+) (\d{4})", line)
        if i > start and m and m[1] in NAMES: entries[NAMES[m[1]], int(m[2])] = " ".join(lines[i + 1:i + 6])
    out, filled = [], []
    for key, text in entries.items():
        total, tax, spending = sizes[key]
        if total is None:  # no figure in the French table: a tax cut, partly made up for by an earlier tax rise, from the authors' sentence
            m = re.match(r"Reduction of sales taxes with an estimated impact ([\d.]+) percent of GDP, partly offset by .*? \(([\d.]+) percent of GDP\)", text)
            total = tax = round(float(m[2]) - float(m[1]), 2); spending = 0.0; filled.append(key)
        out.append((*key, total, tax, spending))
    table = open(os.path.join(DATA, "carriere-swallow-david-leigh-2019-table-1.txt")).read()
    printed = {(LATIN[c], int(y)): float(v) for c, y, v in re.findall(r"\b([A-Z]{3}) (\d{4}) (-?\d\.\d\d)\b", table) if c in LATIN}
    return out, filled, printed, sorted(set(sizes) - set(entries))

if __name__ == "__main__":
    covered, r = rich(); l, filled, printed, left = latin()
    cases = [(c, "rich", *x) for c, *x in r] + [(c, "latin", *x) for c, *x in l]
    with open(os.path.join(DATA, "cases.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["country", "group", "year", "total", "taxes", "spending"])
        w.writerows(sorted((c, g, y, *(round(x, 4) for x in v)) for c, g, y, *v in cases))
    print("rich", len(r), "cases,", len({x[0] for x in r}), "countries,", min(y for _, y in covered), "to",
          max(y for _, y in covered), "country-years", len(covered))
    print("Latin America", len(l), "cases,", len({x[0] for x in l}), "countries,", min(x[1] for x in l), "to", max(x[1] for x in l),
          "| from the sentence:", filled)
    print("not in the authors' list, left out:", *(f"{c}{y}" for c, y in left))
    print("taxes + spending = total, off by more than 0.011:", [x for x in r + l if abs(x[3] + x[4] - x[2]) > 0.011])
    print("Finland 2015:", next(x[2:] for x in r if x[:2] == ("FI", 2015)))
    known = {x[:2]: x[2] for x in l}
    print("Table 1 of the authors, read from the picture:", len(printed), "cases, same case:", len(set(printed) & set(known)),
          "| totals off by more than 0.05:", [(k, v, known.get(k)) for k, v in printed.items() if k not in known or abs(known[k] - v) > 0.05],
          "| not read:", sorted(set(known) - set(printed)))
    for name, part in ("rich", r), ("Latin America", l):
        kind = collections.Counter("taxes" if abs(x[3]) > abs(x[4]) + 1e-9 else "spending" if abs(x[4]) > abs(x[3]) + 1e-9 else "equal" for x in part)
        print(name, dict(kind), "| budget loosened (minus sign):", sum(x[2] < 0 for x in part), "| total exactly 0:", sum(abs(x[2]) < 1e-9 for x in part))
        print("  ", " ".join(f"{c} {n}" for c, n in sorted(collections.Counter(x[0] for x in part).items())))
