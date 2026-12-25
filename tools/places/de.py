"""Builds timeline/places/DE.csv and DE-changes.csv from the official lists.   python3 tools/places/de.py

Sources: Destatis district list (keys, names, Eurostat codes), Destatis yearly lists of border changes since 2007,
Eurostat's tables of code changes. Downloads are kept in data/raw/places/ and only fetched when missing.
"""
import csv, datetime as dt, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from xlsx import book

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/places", ROOT / "timeline/places"
RAW.mkdir(parents=True, exist_ok=True)
D = "https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/"
E = "https://ec.europa.eu/eurostat/documents/345175/629341/"
YEARS = {y: f"{D}Namens-Grenz-Aenderung/{'2009-januar-dezmber' if y == 2009 else y}.xlsx" for y in range(2007, 2026)}
FILES = {"kreise.xlsx": D + "Administrativ/04-kreise.xlsx", "nuts-2021-2024.xlsx": E + "NUTS2021-NUTS2024.xlsx",
         "nuts-2013-2016.xlsx": E + "NUTS2013-NUTS2016.xlsx", **{f"changes-{y}.xlsx": u for y, u in YEARS.items()}}
# Two-letter codes from ISO 3166-2, by the first two digits of the German key.
STATES = dict(zip([f"{i:02}" for i in range(1, 17)], "SH HH NI HB NW HE RP BW BY SL BE BB MV SN ST TH".split()))


def fetch(item):
    name, url = item
    if not (RAW / name).exists():
        subprocess.run(["curl", "-sSfL", "-m", "60", "-A", "Mozilla/5.0", "-o", RAW / name, url + "?__blob=publicationFile"], capture_output=True)
    return name, (RAW / name).exists() and (RAW / name).read_bytes()[:2] == b"PK"


with ThreadPoolExecutor(6) as pool:
    got = dict(pool.map(fetch, FILES.items()))
missing = [n for n, ok in got.items() if not ok]


def date(text):
    text = str(text)
    if re.fullmatch(r"\d{5}(\.0)?", text):  # Excel counts days
        return (dt.date(1899, 12, 30) + dt.timedelta(int(float(text)))).isoformat()
    m = re.search(r"(\d\d)\.(\d\d)\.(\d{4})", text)
    return f"{m[3]}-{m[2]}-{m[1]}" if m else ""


def biggest(sheets):
    return max(sheets.values(), key=len)


rows = [r for r in biggest(book(RAW / "kreise.xlsx")) if "A" in r]
states = {r["A"]: r["B"] for r in rows if re.fullmatch(r"\d\d", r["A"]) and "C" not in r}
places = {"DE": dict(name="Germany", level="country", parent="EU", eurostat="DE")}
for key, name in states.items():
    places[f"DE-{STATES[key]}"] = dict(name=name, level="region", parent="DE")
nuts_state = {}
for r in rows:
    if re.fullmatch(r"\d{5}", r["A"]):
        places[f"DE-{r['A']}"] = dict(name=r["C"], level="district", parent=f"DE-{STATES[r['A'][:2]]}", eurostat=r["D"])
        nuts_state.setdefault(r["A"][:2], set()).add(r["D"][:3])
for key, codes in nuts_state.items():
    assert len(codes) == 1, (key, codes)
    places[f"DE-{STATES[key]}"]["eurostat"] = codes.pop()

# Eurostat gave some districts a new code after a border shift; the place stays the same, so it carries both codes.
by_code = {p["eurostat"]: c for c, p in places.items()}
extra = {}
for f, sheet, old, new, label in (("nuts-2021-2024.xlsx", "Changes NUTS-3", "B", "C", "D"), ("nuts-2013-2016.xlsx", "Correspondence NUTS-3", "A", "B", "C")):
    part = [r for r in book(RAW / f)[sheet] if (r.get(old, "") + r.get(new, "")).startswith("DE")]
    fresh = {r[label]: r[new] for r in part if new in r}
    for r in part:
        if old in r and r.get(new) != r[old]:
            extra[r[old]] = (r[label], by_code.get(fresh.get(r[label], "")))

changes, moved = [], {}
for y in YEARS:
    if f"changes-{y}.xlsx" in missing:
        continue
    for r in biggest(book(RAW / f"changes-{y}.xlsx")):
        unit, a, b = r.get("B", ""), re.sub(r"\D", "", r.get("C", "")), re.sub(r"\D", "", r.get("I", ""))
        when = date(r.get("L", ""))
        if not when or len(a) < 5 or len(b) < 5 or a[:5] == b[:5]:
            continue
        old, new = f"DE-{a[:5]}", f"DE-{b[:5]}"
        if unit == "Kreis":
            changes.append(dict(date=when, old=old, new=new, what="merged into", people="", source=YEARS[y]))
            places.setdefault(old, dict(name=r["E"], level="district", parent=f"DE-{STATES[a[:2]]}"))["to"] = when
            if new in places:
                places[new]["from"] = when
        elif unit == "Gemeinde":
            people = r.get("H", "0")
            moved.setdefault((when, old, new, y), []).append(int(float(people)) if re.fullmatch(r"[\d.]+", people) else 0)
gone = {(c["date"], c["old"]) for c in changes}
for (when, old, new, y), n in sorted(moved.items()):
    if (when, old) not in gone and old in places and new in places:
        changes.append(dict(date=when, old=old, new=new, what="part moved to", people=sum(n) or "", source=YEARS[y]))
for code, (label, same) in extra.items():  # a dissolved district of that name keeps its own old code, otherwise the place lives on
    name = lambda t: t.split(",")[0]
    old = [c for c, p in places.items() if p.get("to") and name(p["name"]) == name(label) and places[p["parent"]]["eurostat"] == code[:3]]
    target = old[0] if old else same
    assert target, (code, label)
    places[target]["eurostat"] = f"{code} {places[target].get('eurostat', '')}".strip()

# Not a state: the area of the former GDR. East Berlin belongs to it, but offices only count Berlin as a whole.
places["DE-EAST"] = dict(name="Eastern Germany (area of the former GDR)", level="group", parent="DE", members="DE-BE DE-BB DE-MV DE-SN DE-ST DE-TH")
order = lambda c: (["country", "group", "region", "district"].index(places[c]["level"]), c)
with open(OUT / "DE.csv", "w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["code", "name", "level", "parent", "from", "to", "eurostat", "members"])
    for c in sorted(places, key=order):
        p = places[c]
        w.writerow([c, p["name"], p["level"], p["parent"], p.get("from", ""), p.get("to", ""), p.get("eurostat", ""), p.get("members", "")])
with open(OUT / "DE-changes.csv", "w", newline="") as f:
    w = csv.DictWriter(f, ["date", "old", "new", "what", "people", "source"], lineterminator="\n")
    w.writeheader()
    w.writerows(sorted(changes, key=lambda c: (c["date"], c["new"], c["old"])))
now = sum(p["level"] == "district" and "to" not in p for p in places.values())
print(f"{now} districts today, {sum('to' in p for p in places.values())} dissolved since 2007, {len(changes)} changes. Not found: {', '.join(missing) or 'none'}")
