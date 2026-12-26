"""Builds the place lists outside Germany.   python3 tools/places/world.py

world.csv    every country, with currency; members of the EU have the EU as parent          GeoNames (CC BY 4.0), Eurostat
europe.csv   regions (NUTS 2) and districts (NUTS 3) of the EU, EFTA and candidates          Eurostat, NUTS 2024
US.csv       states and counties                                                             US Census Bureau
oecd.csv     large and small regions of the other countries in the OECD's regional tables    OECD (CC BY 4.0)
CN.csv       cities and prefectures of China with their official code                             GeoNames (CC BY 4.0)
regions.csv  first level below the country for all others; no figures attached yet           GeoNames (CC BY 4.0)

Germany has its own script (de.py) with border changes. Here places have no history yet: only today's borders.
"""
import csv, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from xlsx import book

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/places", ROOT / "timeline/places"
RAW.mkdir(parents=True, exist_ok=True)
FILES = {
    "geonames-countries.txt": "https://download.geonames.org/export/dump/countryInfo.txt",
    "geonames-regions.txt": "https://download.geonames.org/export/dump/admin1CodesASCII.txt",
    "geonames-districts.txt": "https://download.geonames.org/export/dump/admin2Codes.txt",
    "nuts-2021-2024.xlsx": "https://ec.europa.eu/eurostat/documents/345175/629341/NUTS2021-NUTS2024.xlsx",
    "us-counties.txt": "https://www2.census.gov/geo/docs/reference/codes2020/national_county2020.txt",
    "us-states.txt": "https://www2.census.gov/geo/docs/reference/codes2020/national_state2020.txt",
    "oecd-regions.csv": "https://sdmx.oecd.org/public/rest/data/OECD.CFE.EDS,DSD_REG_ECO@DF_GDP,2.4/A....POP._T._Z.PS?startPeriod=2015&format=csvfilewithlabels",
}


def fetch(item):
    name, url = item
    if not (RAW / name).exists():
        subprocess.run(["curl", "-sSfL", "-m", "110", "-A", "Mozilla/5.0", "-o", RAW / name, url], check=True)


with ThreadPoolExecutor(6) as pool:
    list(pool.map(fetch, FILES.items()))
ISO = {"EL": "GR", "UK": "GB"}  # where Eurostat and the OECD differ from ISO
HEAD = ["code", "name", "level", "parent", "from", "to", "eurostat", "members", "oecd", "currency"]


def write(name, rows):
    rows = sorted(rows, key=lambda r: (["world", "group", "country", "region", "district"].index(r["level"]), r["code"]))
    assert len({r["code"] for r in rows}) == len(rows), name
    with open(OUT / name, "w", newline="") as f:
        w = csv.DictWriter(f, HEAD, lineterminator="\n", restval="")
        w.writeheader()
        w.writerows(rows)
    return f"{name} {len(rows)}"


sheets = book(RAW / "nuts-2021-2024.xlsx")
nuts = [dict(land=r["A"], code=r["B"], name=r["C"], level=r["D"]) for r in sheets["NUTS2024"][1:] if "D" in r]
extra = [dict(land=r["A"], code=r["B"], name=r["C"], level=r["D"]) for r in sheets["Statistical Regions"][1:] if "D" in r]
members = {ISO.get(r["land"], r["land"]) for r in nuts}
assert len(members) == 27, members
europe, eurostat = [], {ISO.get(r["land"], r["land"]): r["land"] for r in nuts + extra}
for r in nuts + extra:
    iso = ISO.get(r["land"], r["land"])
    if iso in ("DE", "GB") or r["level"] not in "23" or r["code"][2:].strip("Z") == "":
        continue
    europe.append(dict(code=f"{iso}-{r['code']}", name=r["name"], level="region" if r["level"] == "2" else "district", parent=iso if r["level"] == "2" else f"{iso}-{r['code'][:4]}", eurostat=r["code"]))

countries = [dict(code="world", name="World", level="world"), dict(code="EU", name="European Union", level="group", parent="world"),
             # who shares the euro in 2026; earlier years had fewer members, which the list cannot show yet
             dict(code="EURO", name="Euro area", level="group", parent="EU", members="AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK")]
for line in open(RAW / "geonames-countries.txt", encoding="utf8"):
    c = line.rstrip("\n").split("\t")
    if not line.startswith("#") and c[0] not in ("DE", "AN", "CS"):
        countries.append(dict(code=c[0], name=c[4], level="country", parent="EU" if c[0] in members else "world", eurostat=eurostat.get(c[0], ""), currency=c[10], oecd=c[1]))

states = [r.split("|") for r in open(RAW / "us-states.txt", encoding="utf8").read().split("\n")[1:] if r]
us = [dict(code=f"US-{s[0]}", name=s[3], level="region", parent="US", oecd=f"US{s[1]}") for s in states if s[0] not in ("AS", "GU", "MP", "PR", "UM", "VI")]
known = {r["code"] for r in us}
for r in (x.split("|") for x in open(RAW / "us-counties.txt", encoding="utf8").read().split("\n")[1:] if x):
    if f"US-{r[0]}" in known:
        us.append(dict(code=f"US-{r[1]}{r[2]}", name=r[4], level="district", parent=f"US-{r[0]}"))

three = {c["oecd"]: c["code"] for c in countries if c["level"] == "country"} | {"DEU": "DE"}
seen, big = {}, set()
for r in csv.DictReader(open(RAW / "oecd-regions.csv", encoding="utf-8-sig")):
    iso = three.get(r["COUNTRY"])
    if iso and iso not in eurostat and iso != "US" and r["TERRITORIAL_LEVEL"] in ("TL2", "TL3"):
        seen[r["TERRITORIAL_LEVEL"], r["REF_AREA"]] = (iso, r["Reference area"])
        if r["TERRITORIAL_LEVEL"] == "TL2":
            big.add(r["REF_AREA"])
oecd = {}
for (level, code), (iso, name) in sorted(seen.items()):  # large regions first; a small region with the same code is the same place
    parent = next((f"{iso}-{code[:n]}" for n in range(len(code) - 1, 1, -1) if code[:n] in big), iso)
    oecd.setdefault(code, dict(code=f"{iso}-{code}", name=name, level="region" if level == "TL2" else "district", parent=iso if level == "TL2" else parent, oecd=code))

# China's cities and prefectures with their official code: 4403 is Shenzhen, so CN-440300 below Guangdong
geo = [x.rstrip("\n").split("\t") for x in open(RAW / "geonames-regions.txt", encoding="utf8") if x.startswith("CN.")]
province = {r["name"].split()[0].lower(): r["code"] for r in oecd.values() if r["code"].startswith("CN-")}
parent = {c: province[{"nei": "inner", "xizang": "tibet"}.get(n.split()[0].lower(), n.split()[0].lower())] for c, n, *_ in geo}
china = []
for c, n, *_ in (x.rstrip("\n").split("\t") for x in open(RAW / "geonames-districts.txt", encoding="utf8") if x.startswith("CN.")):
    land, region, key = c.split(".")
    if re.fullmatch(r"\d{4}", key):
        china.append(dict(code=f"CN-{key}00", name=re.sub(r" (Shi|Diqu)$", "", n), level="district", parent=parent[f"{land}.{region}"]))

done = {r["code"][:2] for r in europe + us + list(oecd.values())} | {"DE"}
lands = {c["code"] for c in countries}
others = [dict(code=f"{c.split('.')[0]}-{c.split('.')[1]}", name=n, level="region", parent=c.split(".")[0]) for c, n, *_ in (x.rstrip("\n").split("\t") for x in open(RAW / "geonames-regions.txt", encoding="utf8")) if c.split(".")[0] in lands - done]
print(write("world.csv", countries), write("europe.csv", europe), write("US.csv", us), write("oecd.csv", oecd.values()), write("CN.csv", china), write("regions.csv", others), sep=", ")
print("countries with regions:", len({r["code"][:2] for r in europe + us + list(oecd.values()) + others}) + 1, "| with districts:", len({r["code"][:2] for r in europe + us + china + list(oecd.values()) if r["level"] == "district"}) + 1)
