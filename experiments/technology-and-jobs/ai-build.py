"""Turns the raw tables in data/ai/ into the tables of the wave "ai".
    python3 ai-build.py
Countries are split by experiments/split.ts under the name "ai". Of the locked countries only the number of rows is printed."""
import csv, datetime, gzip, io, json, pathlib, re, sqlite3, subprocess, zipfile
from xml.etree import ElementTree

HERE = pathlib.Path(__file__).parent
RAW = HERE / "data" / "ai"
ROOT = HERE.parent.parent
SECTIONS = "C D E F G H I J L M N".split()  # industries that both tables of use and of jobs print, finance (K) is not asked
FIRST, SECOND, LAST = 2021, 2023, 2025
ISO = {"EL": "GR", "UK": "GB"}
AREAS = re.compile(r"^(EU|EA)")

def eurostat(name):
    """Yields (labels, period, value, flag) for every filled or flagged cell."""
    with gzip.open(RAW / name, "rt") as f:
        rows = csv.reader(f, delimiter="\t"); head = next(rows)
        names = [n.split("\\")[0] for n in head[0].split(",")]
        for row in rows:
            labels = dict(zip(names, row[0].split(",")))
            labels["geo"] = ISO.get(labels["geo"], labels["geo"])
            for period, cell in zip(head[1:], row[1:]):
                value, _, flag = cell.strip().partition(" ")
                yield labels, period.strip(), None if value in (":", "") else float(value), flag.replace(" ", "")

def write(name, header, rows, quiet=False):
    with open(HERE / name, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(header); w.writerows(rows)
    print(f"{name}: {len(rows)} rows")

def shown(value):
    return "" if value is None else f"{value:.10g}"

# ---------- use of AI by firms
use = {}
rows = []
for d, year, value, flag in eurostat("use-nace2.tsv.gz"):
    use[d["geo"], d["nace_r2"], int(year)] = value
    rows.append([d["geo"], d["nace_r2"], "NACE 2", year, shown(value), flag, "isoc_eb_ain2"])
for d, year, value, flag in eurostat("use-nace21.tsv.gz"):
    rows.append([d["geo"], d["nace_r2_1"], "NACE 2.1", year, shown(value), flag, "isoc_e_aitn"])
write("ai-use.csv", ["country", "industry", "classification", "year", "share_of_firms", "flag", "table"], sorted(r for r in rows if r[4] or r[5]))

# ---------- people, hours and pay by industry
jobs = {}
def note(d, year, column, value, flag):
    cell = jobs.setdefault((d["geo"], d["nace_r2"], int(year)), {})
    if value is not None: cell[column] = value
    if flag: cell["flag"] = cell.get("flag", set()) | set(flag)
COLUMN = {("EMP_DC", "THS_PER"): "people", ("SAL_DC", "THS_PER"): "employees", ("EMP_DC", "THS_HW"): "hours", ("SAL_DC", "THS_HW"): "employee_hours"}
for d, year, value, flag in eurostat("jobs.tsv.gz"): note(d, year, COLUMN[d["na_item"], d["unit"]], value, flag)
for d, year, value, flag in eurostat("pay.tsv.gz"): note(d, year, "pay_million_own_currency", value, flag)

# ---------- who takes part, seen from which cells are filled and from nothing else
def case(country, industry):
    return (all(use.get((country, industry, y)) is not None for y in (FIRST, SECOND))
            and all("people" in jobs.get((country, industry, y), {}) for y in (2014, 2019, FIRST, LAST)))
industries = {c: [i for i in SECTIONS if case(c, i)] for c in sorted({k[0] for k in use if not AREAS.match(k[0])})}
taken = [c for c, found in industries.items() if len(found) >= len(SECTIONS) / 2]
code = f'import {{ split }} from {json.dumps(str(ROOT / "experiments" / "split.ts"))}; console.log(JSON.stringify(split("ai", {json.dumps(taken)})))'
parts = json.loads(subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, check=True).stdout)
part = {c: name for name, countries in parts.items() for c in countries}

model = sqlite3.connect(f"file:{ROOT / 'data' / 'model.db'}?mode=ro", uri=True)
def table(measure, since=0):
    return model.execute("select place, year, value, source, copy from figures where measure = ? and source like 'worldbank/%' and detail = '' and year >= ? "
                         "and value is not null order by place, year", (measure, since)).fetchall()
income = {p: v for p, y, v, *_ in table("gdp_per_person_ppp") if y == FIRST}
order = sorted(taken, key=lambda c: -income[c])
half = {c: "richer" if n < len(order) / 2 else "poorer" for n, c in enumerate(order)}
write("ai-countries.csv", ["country", "part", "half", f"output_per_person_{FIRST}_ppp_dollars", "cases", "industries"],
      [[c, part[c], half[c], f"{income[c]:.0f}", len(industries[c]), " ".join(industries[c])] for c in sorted(taken)])
for name, countries in parts.items():
    print(f"  {name}: {len(countries)} countries, {sum(len(industries[c]) for c in countries)} cases: {' '.join(sorted(countries))}")
print("  left out:", " ".join(f"{c} ({len(industries[c])})" for c in industries if c not in taken))
print("  cases by industry:", " ".join(f"{i} {sum(i in industries[c] for c in taken)}" for i in SECTIONS))

# ---------- outcomes, sealed for the locked countries
columns = ["people", "employees", "hours", "employee_hours", "pay_million_own_currency"]
level = lambda i: "total" if i == "TOTAL" else "section" if len(i) == 1 else "detail"
def outcomes(wanted):
    return [[c, i, level(i), y] + [shown(cell.get(k)) for k in columns] + ["".join(sorted(cell.get("flag", ())))]
            for (c, i, y), cell in sorted(jobs.items()) if part.get(c) in wanted and any(k in cell for k in columns)]
header = ["country", "industry", "level", "year"] + columns + ["flag"]
write("ai-outcomes.csv", header, outcomes({"learn", "choose"}))
write("ai-locked-outcomes.csv", header, outcomes({"locked"}))
adds, off = 0, 0
for c in taken:
    for y in range(2010, LAST + 1):
        cells = [jobs.get((c, i, y), {}).get("people") for i in "ABCDEFGHIJKLMNOPQRST"]
        total = jobs.get((c, "TOTAL", y), {}).get("people")
        if total and all(v is not None for v in cells): adds += 1; off += abs(sum(cells) / total - 1) > 0.005
print(f"  check: in {adds} country-years with all sections filled, the sections miss the total by more than 0.5% in {off}")

# ---------- description: professions and young people
rows = []
def tell(country, period, measure, group, age, value, unit, flag, source):
    if value is not None: rows.append([country, period, measure, group, age, shown(value), unit, flag, source])
NAMES = {"TOTAL": "all", "OC2": "professionals", "OC3": "technicians", "OC4": "clerks", "OC24": "business professionals", "OC25": "IT professionals",
    "OC35": "IT technicians",
         "OC41": "general office clerks", "OC42": "customer service clerks", "OC241": "finance professionals", "OC242": "administration professionals",
             "OC243": "sales and marketing professionals",
         "OC251": "software developers and analysts", "OC252": "database and network professionals", "OC351": "IT operations technicians",
             "OC352": "telecom technicians",
         "OC413": "keyboard clerks", "OC422": "client information clerks"}
for d, y, v, f in eurostat("occupations.tsv.gz"): tell(d["geo"], y, "people at work", NAMES[d["isco08"]], d["age"], v, "thousand", f, "eurostat/lfsa_egai2d")
for d, y, v, f in eurostat("occupations-by-age.tsv.gz"): tell(d["geo"], y, "people at work", NAMES[d["isco08"]], d["age"], v, "thousand", f,
    "eurostat/lfsa_egaisedm")
for d, y, v, f in eurostat("occupations-quarter.tsv.gz"): tell(d["geo"], y, "people at work", NAMES[d["isco08"]], d["age"], v, "thousand", f,
    "eurostat/lfsq_egais")
for d, y, v, f in eurostat("it-specialists-by-age.tsv.gz"): tell(d["geo"], y, "people at work", "IT specialists", d["age"], v, "thousand", f,
    "eurostat/isoc_sks_itspa")
KINDS = {"OJA": "online job advertisements", "JOBVAC": "vacancies", "JVR": "vacancies per 100 posts"}
for d, y, v, f in eurostat("adverts.tsv.gz"):
    if d["indic_em"] in KINDS and (len(d["geo"]) == 2 or AREAS.match(d["geo"])):
        tell(d["geo"], y, KINDS[d["indic_em"]], NAMES[d["isco08"]], "", v, {"THS": "thousand", "PC": "%"}.get(d["unit"], d["unit"]), f,
            "eurostat/jvs_a_isco3_r1")
BLS = {"LEU0254477100": ("computer programmers", "full-time employees"),
    "LEU0254477200": ("software developers, applications and systems software", "full-time employees"),
       "LEU0254476900": ("computer and mathematical occupations", "full-time employees"),
           "LEU0254477300": ("computer support specialists", "full-time employees"),
       "LNU02032203": ("professional and related occupations", "people at work"),
           "LNU02032207": ("office and administrative support occupations", "people at work"),
       "LNU02000000": ("all", "people at work"), "CES6054150001": ("industry: computer systems design and related services", "jobs in firms"),
       "CES5051800001": ("industry: computing infrastructure, data processing, web hosting", "jobs in firms"),
           "CES0000000001": ("all outside farms", "jobs in firms")}
for name in ("bls-2015.json", "bls-2025.json"):
    for series in json.loads((RAW / name).read_text())["Results"]["series"]:
        group, measure = BLS[series["seriesID"]]
        for item in series["data"]:
            if item["value"] == "-": continue
            period = item["year"] if item["period"] == "A01" else f"{item['year']}-{item['period'][1:]}"
            tell("US", period, measure, group, "Y_GE16" if series["seriesID"][0] == "L" else "", float(item["value"]), "thousand",
                 "p" if any(n.get("code") == "P" for n in item["footnotes"]) else "", f"bls/{series['seriesID']}")
WANTED = {"Total:": "all", **{n: n.lower() for n in ("Computer programmers", "Software developers", "Software quality assurance analysts and testers",
    "Web developers", "Computer systems analysts",
          "Computer support specialists", "Customer service representatives", "Office clerks, general")}}
found = []
for year in (2018, 2019):
    for r in csv.reader((RAW / f"acs-labels-{year}.txt").read_text("latin-1").splitlines()):
        if len(r) > 7 and r[1] == "B24114" and r[7] in WANTED and r[3]:
            with zipfile.ZipFile(RAW / f"acs-{year}-{r[2]}.zip") as z:
                name = next(n for n in z.namelist() if n.startswith("e"))
                line = next(l for l in csv.reader(io.StringIO(z.read(name).decode("latin-1"))) if l[5] == "0000001")
            first = min(int(float(q[3])) for q in csv.reader((RAW / f"acs-labels-{year}.txt").read_text("latin-1").splitlines())
                        if len(q) > 7 and q[1] == "B24114" and q[2] == r[2] and q[3])
            found.append((year, WANTED[r[7]], float(line[6 + int(float(r[3])) - first])))
for year in range(2021, 2026):
    shell = {r[4]: r[3] for r in csv.reader((RAW / f"acs-labels-{year}.txt").read_text("latin-1").splitlines(),
        delimiter="|") if r and r[0] == "B24114" and r[4] in WANTED}
    data = list(csv.DictReader((RAW / f"acs-{year}.dat").read_text().splitlines(), delimiter="|"))
    line = next(r for r in data if r["GEO_ID"] == "0100000US")
    found += [(year, WANTED[label], float(line[cell.replace("_", "_E")])) for label, cell in shell.items()]
for year, group, value in found: tell("US", str(year), "people at work, large census survey", group, "Y_GE16", value / 1000, "thousand", "",
    "census/acs1/B24114")
write("ai-description.csv", ["country", "period", "measure", "group", "age", "value", "unit", "flag", "source"], sorted(rows))

# ---------- the world: use, income, access, price
rows = []
places = [p for p in json.loads((RAW / "wb-countries.json").read_text())[1] if p["region"]["value"] != "Aggregates"]
iso2 = {p["id"]: p["iso2Code"] for p in places}; label = {p["iso2Code"]: p["name"] for p in places}
label.update({"TW": "Taiwan"}); iso2.update({"TWN": "TW", "EU27": "EU27_2020"})
def world(country, period, measure, value, unit, source, note=""):
    if value is not None: rows.append([country, label.get(country, ""), period, measure, shown(value), unit, note, source])
ALIAS = {"South Korea": "KR", "Taiwan": "TW", "Czech Republic": "CZ", "Slovakia": "SK", "Turkey": "TR", "Türkiye": "TR", "Russia": "RU", "Iran": "IR",
    "Syria": "SY", "Egypt": "EG", "Venezuela": "VE",
         "Vietnam": "VN", "Laos": "LA", "Kyrgyzstan": "KG", "Yemen": "YE", "Gambia": "GM", "The Gambia": "GM", "Congo": "CG", "Congo (DRC)": "CD",
             "Democratic Republic Of The Congo": "CD", "Democratic Republic of the Congo": "CD",
         "Cote D'Ivoire": "CI", "Cote d'Ivoire": "CI", "Côte d'Ivoire": "CI", "Hong Kong": "HK", "Puerto Rico": "PR", "Somalia": "SO",
             "French Guiana": "GF", "Palestinian Authority": "PS", "Bosnia And Herzegovina": "BA",
         "Trinidad And Tobago": "TT", "Macao": "MO", "Brunei": "BN", "Bahamas": "BS", "Cape Verde": "CV", "Swaziland": "SZ", "Macedonia": "MK",
             "Réunion": "RE", "Reunion": "RE", "Libya": "LY"}
names = {n.lower(): c for c, n in label.items()}
unknown = []
for r in csv.DictReader((RAW / "microsoft-diffusion.csv").read_text("mac_roman").splitlines()):
    name = r.pop("Economy").strip(); c = ALIAS.get(name) or names.get(name.lower())
    if not c: unknown.append(name); continue
    label.setdefault(c, name)
    for column, v in r.items():
        if v and v.strip().endswith("%"): world(c, {"H1 2025": "2025-H1", "H2 2025": "2025-H2", "Q1 2026": "2026-Q1", "Q2 2026": "2026-Q2"}[column[:7]],
            "people who used generative AI",
                                                 float(v.strip()[:-1]), "% of people aged 15 to 64", "microsoft/ai-diffusion",
                                                     "modelled from Windows use; missing countries carry their region's average")
print("  Microsoft names without a code:", unknown)
for r in csv.DictReader((RAW / "claude-use.csv").read_text().splitlines()):
    c = iso2.get(r["geo_id"], r["geo_id"])
    if r["metric_id"] == "usage_per_capita_index": world(c, r["date_start"][:7], "Claude use per person, 1 = world average", float(r["value"]), "index",
        "anthropic/economic-index-v1.0", "share of Claude chats / share of people aged 15 to 64")
    else: world(c, r["date_start"][:7], "share of the world's Claude chats", float(r["value"]), "%", "anthropic/economic-index-v1.0")
for d, y, v, f in eurostat("use-nace21.tsv.gz"):
    if d["nace_r2_1"] == "C10-T951_X_L": world(d["geo"], y, "firms that use AI", v, "% of firms with 10+ people", "eurostat/isoc_e_aitn",
        f"flag {f}" if f else "")
PEOPLE = {"I_IUAI": "people who used generative AI in the last 3 months", "I_IUAIWP": "people who used generative AI for work"}
for d, y, v, f in eurostat("people-use.tsv.gz"):
    if d["indic_is"] in PEOPLE: world(d["geo"], y, PEOPLE[d["indic_is"]], v, "% of people aged 16 to 74", "eurostat/isoc_ai_iaiu", f"flag {f}" if f else "")
def oecd(name, wanted, measure, unit, source):
    for r in csv.DictReader((RAW / name).read_text("utf-8-sig").splitlines()):
        if all(r[k] == v for k, v in wanted.items()) and r["OBS_VALUE"] and r["REF_AREA"] != "EU27":
            status = " ".join(r[k] for k in ("Observation status", "Time horizon") if r.get(k) and r[k] != "Normal value")
            world(iso2.get(r["REF_AREA"], r["REF_AREA"]), r["TIME_PERIOD"], measure, float(r["OBS_VALUE"]), unit, source, status)
oecd("oecd-firms.csv", {"ACTIVITY": "_T", "SIZE_CLASS": "S_GE10"}, "firms that use AI", "% of firms with 10+ people", "oecd/DSD_ICT_B")
oecd("oecd-people.csv", {"AGE": "Y16T74", "SEX": "_T", "EDUCATION_LEVEL": "_T", "INCOME_GROUP": "_T", "EMP_STATUS": "_T"},
    "people who used generative AI in the last 3 months", "% of people aged 16 to 74", "oecd/DSD_ICT_HH_IND")
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
with zipfile.ZipFile(RAW / "btos.xlsx") as z:
    def sheet(n):
        return [["".join(t.text or "" for t in c.iter() if t.tag in (S + "t",
            S + "v")) for c in r.iter(S + "c")] for r in ElementTree.fromstring(z.read(f"xl/worksheets/sheet{n}.xml")).iter(S + "row")]
    answers, calendar = sheet(1), sheet(5)
start = {}  # survey round -> first day of asking; dates are day numbers since 30 December 1899
for r in calendar[1:]:
    at = next((n for n, cell in enumerate(r) if re.fullmatch(r"20\d{4}", cell)), None)
    if at is not None: start[r[at]] = str(datetime.date(1899, 12, 30) + datetime.timedelta(days=int(float(r[at + 1]))))
for r in answers[1:]:
    if len(r) > 4 and r[1].startswith("In the last two weeks, did this business use") and "ntelligence" in r[1] and r[3] == "Yes":
        for cycle, v in zip(answers[0][4:], r[4:]):
            if v.endswith("%"): world("US", start[cycle], "firms that used AI in the last two weeks", float(v[:-1]), "% of firms of any size",
                "census/btos", f"survey round {cycle}, question {r[0]}")
for measure, name, unit in (("gdp_per_person_ppp", "income per person", "international dollars"),
    ("internet_users", "people who use the internet", "% of people")):
    for p, y, v, source, copy in table(measure, 2015):
        if p in label: world(p, str(y), name, v, unit, source, f"copy of {copy}")
for r in json.loads((RAW / "wb-electricity.json").read_text())[1]:
    c = iso2.get(r["countryiso3code"])
    if c: world(c, r["date"], "people with electricity", r["value"], "% of people", "worldbank/EG.ELC.ACCS.ZS")
# prices: written down by hand from the page, and only kept if the page as fetched really prints them
PRICES = [("US", "2026-01", "ChatGPT Go, a month", 8, "dollars", "price-openai-go.html", r"\$8"),
    ("US", "2026-01", "ChatGPT Plus, a month", 20, "dollars", "price-openai-go.html", r"\$20"),
          ("US", "2026-01", "ChatGPT Pro, a month", 200, "dollars", "price-openai-go.html", r"\$200"),
          ("euro page", "2026-12", "ChatGPT Go, a month", 8, "euros", "price-chatgpt.html", r"€8\b"),
              ("euro page", "2026-12", "ChatGPT Plus, a month", 23, "euros", "price-chatgpt.html", r"€23\b"),
          ("US", "2026-12", "Claude Pro, a month", 20, "dollars", "price-claude.html", r"\$20\b"),
          ("IN", "2025-08", "ChatGPT Go, a month", 399, "rupees", "price-india.html", "₹399"),
              ("IN", "2025-08", "ChatGPT Plus, a month", 1999, "rupees", "price-india.html", "₹1,999"),
          ("ID", "2025-09", "ChatGPT Go, a month", 75000, "rupiah", "price-indonesia.html", "Rp ?75,000")]
for c, period, what, value, unit, page, sign in PRICES:
    if re.search(sign, (RAW / page).read_text(errors="ignore")): world(c, period, "price: " + what, value, unit, "price page/" + page)
    else: print("  price not on the page:", what, page)
api = (RAW / "price-claude-api.md").read_text().split("## Model pricing")[1].split("\n## ")[0]  # the first table only: list prices
for m in re.finditer(r"^\| (Claude (?:Opus|Sonnet|Haiku|Fable) [\d.]+[^|]*?) \| \$([\d.]+) / MTok[^|]*\|[^|]*\|[^|]*\|[^|]*\| \$([\d.]+) / MTok", api, re.M):
    if "retired" in m[1]: continue
    world("world", "2026-12", f"price: {m[1]}, input", float(m[2]), "dollars per million tokens", "price page/price-claude-api.md")
    world("world", "2026-12", f"price: {m[1]}, output", float(m[3]), "dollars per million tokens", "price page/price-claude-api.md")
seen = {}
for r in csv.DictReader((RAW / "epoch-prices.csv").read_text("utf-8-sig").splitlines()):
    key = (r["Benchmark"], r["Threshold model"], r["Release Date"], r["Model Name"])
    if key not in seen and r["USD per 1M Tokens"]:
        seen[key] = 1; world("world", r["Release Date"], f"price: cheapest model at the level of {r['Threshold model']} in {r['Benchmark']}",
            float(r["USD per 1M Tokens"]), "dollars per million tokens", "epoch/inference-prices", r["Model Name"])
write("ai-world.csv", ["country", "name", "period", "measure", "value", "unit", "note", "source"], sorted(rows))
count = {}
for r in rows: count.setdefault((r[3] if not r[3].startswith("price") else "price", r[7].split("/")[0]),
    [set(), set()]); count[r[3] if not r[3].startswith("price") else "price",
    r[7].split("/")[0]][0].add(r[0]); count[r[3] if not r[3].startswith("price") else "price", r[7].split("/")[0]][1].add(r[2])
for (measure, source), (who, when) in sorted(count.items()): print(f"  {measure} ({source}): {len(who)} places, {min(when)} to {max(when)}")
