"""Imports long lists of events, one row each.   python3 tools/lists-world.py

wars.csv         armed conflicts with at least 25 deaths in battle a year, since 1946     UCDP/PRIO (CC BY 4.0)
elections.csv    national elections in 37 countries since 1945, shares of the vote        ParlGov
governments.csv  governments in the same countries, with parties and prime minister       ParlGov
"""
import csv, io, pathlib, re, subprocess, unicodedata, zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/raw/lists", ROOT / "timeline/lists"
RAW.mkdir(parents=True, exist_ok=True)
P = "https://parlgov.org/data/parlgov-development_csv-utf-8/"
FILES = {"ucdp.zip": "https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip", "elections.csv": P + "view_election.csv", "cabinets.csv": P + "view_cabinet.csv"}


def fetch(item):
    if not (RAW / item[0]).exists():
        subprocess.run(["curl", "-sSfL", "-m", "110", "-A", "Mozilla/5.0", "-o", RAW / item[0], item[1]], check=True)


with ThreadPoolExecutor(3) as pool:
    list(pool.map(fetch, FILES.items()))
world = [r for r in csv.DictReader(open(ROOT / "timeline/places/world.csv", encoding="utf8")) if r["level"] == "country"]
three = {r["oecd"]: r["code"] for r in world} | {"DEU": "DE"}
plain = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", s.lower()))
names = {plain(r["name"]): r["code"] for r in world} | {plain(k): v for k, v in {
    "Germany": "DE", "Netherlands": "NL", "Bosnia-Herzegovina": "BA", "Burma": "MM", "Myanmar (Burma)": "MM", "Cambodia (Kampuchea)": "KH", "Congo": "CG", "DR Congo (Zaire)": "CD", "Ivory Coast": "CI", "Kingdom of eSwatini (Swaziland)": "SZ",
    "Madagascar (Malagasy)": "MG", "Macedonia, FYR": "MK", "North Macedonia": "MK", "Russia (Soviet Union)": "RU", "Serbia (Yugoslavia)": "RS", "Yemen (North Yemen)": "YE", "South Yemen": "YE", "Zimbabwe (Rhodesia)": "ZW", "Vietnam (North Vietnam)": "VN",
    "South Vietnam": "VN", "United States of America": "US", "Turkey": "TR", "Hyderabad": "IN", "Comoros": "KM", "Gambia": "GM", "Laos": "LA", "East Timor": "TL", "Trinidad and Tobago": "TT", "Czech Republic": "CZ", "Rumania": "RO", "Surinam": "SR"}.items()}
HEAD = "id,kind,places,starts,ends,what,size,unit,source,url".split(",")


def write(name, rows):
    with open(OUT / name, "w", newline="", encoding="utf8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(HEAD)
        w.writerows(sorted(rows, key=lambda r: (r[2], r[3], r[0])))
    print(f"{name}: {len(rows)} rows, {len({p for r in rows for p in r[2].split()})} countries")


with zipfile.ZipFile(RAW / "ucdp.zip") as z:
    years = list(csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]), encoding="utf8")))
conflicts, unknown, wars = {}, set(), []
for r in years:
    conflicts.setdefault(r["conflict_id"], []).append(r)
for cid, rows in conflicts.items():
    rows.sort(key=lambda r: int(r["year"]))
    part = []
    for r, nxt in zip(rows, rows[1:] + [None]):
        part.append(r)
        if nxt is None or int(nxt["year"]) > int(r["year"]) + 1:  # a year without fighting ends the episode
            where = []
            for n in re.split(r",\s*(?![^()]*\))", r["location"]):
                code = names.get(plain(n)) or names.get(plain(re.sub(r"\(.*", "", n)))
                where.append(code) if code else unknown.add(n)
            war = max(int(x["intensity_level"]) for x in part) == 2
            about = f"over {r['territory_name']}" if r["territory_name"] else "over the government"
            still = nxt is None and int(r["year"]) == max(int(x["year"]) for x in years)
            if where:
                wars.append([f"ucdp-{cid}-{part[0]['year']}", "war", " ".join(sorted(set(where))), part[0]["year"], "" if still else r["year"], f"{'War' if war else 'Armed conflict'} {about}: {r['side_a']} against {part[0]['side_b'][:160]}", "1000 or more" if war else "25 to 999", "deaths in battle in the worst year", "UCDP/PRIO Armed Conflict Dataset 26.1", "https://ucdp.uu.se/downloads/"])
            part = []
write("wars.csv", wars)
if unknown:
    print("  not placed:", ", ".join(sorted(unknown)))

votes = {}
for r in csv.DictReader(open(RAW / "elections.csv", encoding="utf8")):
    if r["election_type"] == "parliament" and r["election_date"] >= "1945" and r["country_name_short"] in three:
        votes.setdefault((r["election_id"], three[r["country_name_short"]], r["election_date"]), []).append((float(r["vote_share"] or 0), r["party_name_english"] or r["party_name"]))
write("elections.csv", [[f"parlgov-election-{i}", "election", c, d, d, "Election of the national parliament: " + ", ".join(f"{n} {v:.1f}%" for v, n in sorted(p, reverse=True)[:6] if v), "", "", "ParlGov, development version", "https://parlgov.org/data-info/"] for (i, c, d), p in votes.items()])

cab = {}
for r in csv.DictReader(open(RAW / "cabinets.csv", encoding="utf8")):
    if r["start_date"] >= "1945" and r["country_name_short"] in three:
        cab.setdefault((r["cabinet_id"], three[r["country_name_short"]], r["start_date"], r["cabinet_name"], r["caretaker"]), []).append(r)
last = max(k[2] for k in cab)[:4]
order = {}
for k in cab:
    order.setdefault(k[1], []).append(k)
rows = []
for land, ks in order.items():
    ks.sort(key=lambda k: k[2])
    for k, nxt in zip(ks, ks[1:] + [None]):
        inside = [r for r in cab[k] if r["cabinet_party"] == "1"]
        head = next((r["party_name_english"] or r["party_name"] for r in inside if r["prime_minister"] == "1"), "no party")
        rows.append([f"parlgov-cabinet-{k[0]}", "government", land, k[2], nxt[2] if nxt else "", f"Government {k[3]}{' (caretaker)' if k[4] == '1' else ''}: {', '.join(r['party_name_english'] or r['party_name'] for r in inside) or 'no parties'}; led by {head}{'' if nxt else f' (the source ends in {last}, so the end is not known)'}", "", "", "ParlGov, development version", "https://parlgov.org/data-info/"])
write("governments.csv", rows)
