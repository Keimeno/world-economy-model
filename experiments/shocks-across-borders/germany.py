"""germany.csv: what Germany sells to and buys from the United States, China, Taiwan, the Gulf states and Russia, and what official and other studies say
that a break would cost. Trade is worked out here from data/raw; the estimates were read by hand on 26 December 2026, page given. Usage: python3 germany.py"""
import csv, itertools, json, os, re
from collections import defaultdict
import xlsx
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "data", "raw"); rows = []
HEAD = ["kind", "about", "place", "measure", "year", "low", "value", "high", "unit", "who", "published", "page", "note", "source"]
add = lambda *r: rows.append(r)
def cube(f):
    d = json.load(open(os.path.join(R, f"eurostat-{f}.json"))); ids = d["id"]
    keys = [sorted(d["dimension"][i]["category"]["index"], key=d["dimension"][i]["category"]["index"].get) for i in ids]
    return {k: d["value"][str(n)] for n, k in enumerate(itertools.product(*keys)) if str(n) in d["value"]}
GULF = {"AE": "Vereinigte Arabische Emirate", "SA": "Saudi-Arabien", "QA": "Katar", "KW": "Kuwait", "BH": "Bahrain", "OM": "Oman"}
WHO = {"United States": ["Vereinigte Staaten"], "China": ["China"], "Taiwan": ["Taiwan"], "Russia": ["Russische Föderation"],
    "Gulf states": list(GULF.values())}
gdp = {k[-1]: v for k, v in cube("de-gdp").items()}
DEST = ("https://www.destatis.de/DE/Themen/Wirtschaft/Aussenhandel/Publikationen/"
        "Downloads-Aussenhandel/statistischer-bericht-aussenhandel-rangfolgen-5510007.html")
sells, buys = {}, {}; num = lambda x: 0 if x.strip() == "-" else int(x)
book = os.path.join(R, "destatis-ranks.xlsx")
assert next(r["A"] for n, r in xlsx.read(book, "51000-02") if n == 3).strip() == "Jahr 2025"
for n, r in xlsx.read(book, "51000-02"):
    if r.get("A", "").strip().isdigit(): sells[r["B"].strip()] = num(r["C"]); buys[r["D"].strip()] = num(r["E"])
names = {n for v in WHO.values() for n in v}
missing = names - set(sells) | names - set(buys)
if missing: raise SystemExit(f"not found: {missing}; near: {[x for x in sells if x[:4] in {m[:4] for m in missing}]}")
total = {r["A"].strip(): (float(r["B"]), float(r["C"])) for n, r in xlsx.read(book, "51000-b01") if re.match(r"^\d{4}$", r.get("A", "").strip())}["2025"]
for place, parts in WHO.items():
    for what, table, all_ in (("goods sold to", sells, total[0]), ("goods bought from", buys, total[1])):
        v = sum(table[p] for p in parts) / 1000
        note = "six states of the Gulf council: " + ", ".join(GULF) if place == "Gulf states" else "imports by country of origin"
        for m, x, u in ((what, round(v, 1), "million euros"), (what, round(100 * v / gdp["2025"], 3), "% of GDP"), (what, round(100 * v / all_, 2),
            "% of all German " + ("exports" if what.startswith("goods sold") else "imports"))):
            add("trade", "", place, m, 2025, "", x, "", u, "Federal Statistical Office; GDP: Eurostat", "2026", "sheet 51000-02", note, DEST)
# energy: 2024, the newest year for which Eurostat names the origin
used = next(v for k, v in cube("de-balance").items() if k[1] == "GAE" and k[2] == "TOTAL" and k[-1] == "2024")
heat = defaultdict(lambda: defaultdict(float)); origin = {"US": "United States", "CN": "China", "TW": "Taiwan", "RU": "Russia"} | {g: "Gulf states"
    for g in GULF} | {"TOTAL": "all countries", "NSP": "origin not named"}
for f, code, factor in (("gas", "G3000", 0.9), ("oil", "O4000XBIO", 42.3), ("solid", "C0000X0350-0370", 25.8)):
    for k, v in cube(f"de-{f}").items():
        if k[1] == code and k[-1] == "2024" and k[2] in origin and v: heat[origin[k[2]]][f] += v * factor
NRG = "https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gas/default/table"
for place in dict.fromkeys(origin.values()):
    for f, label in (("gas", "natural gas"), ("oil", "oil and oil products"), ("solid", "coal"), ("", "oil, gas and coal together")):
        v = heat[place][f] if f else sum(heat[place].values())
        add("trade", "", place, f"{label} bought from", 2024, "", round(100 * v / used, 2), "", "% of all energy used in Germany",
            "Eurostat nrg_ti_gas, nrg_ti_oil, nrg_ti_sff, nrg_bal_c", "2026", "",
            "gas and oil products that arrive through the Netherlands and Belgium count there, so American and Gulf shares are a "
            "lower bound; imports before exports are taken off", NRG)
# chips: 2024, by origin
chips = defaultdict(float)
iso = {"842": "United States", "156": "China", "490": "Taiwan", "643": "Russia", "784": "Gulf states", "682": "Gulf states", "634": "Gulf states",
    "414": "Gulf states", "48": "Gulf states", "512": "Gulf states"}
cache = os.path.join(H, "data", "germany-chips.json")
if not os.path.exists(cache):
    with open(f"{R}/BACI_HS92_Y2024_V202601.csv") as f:
        for l in f:
            t, i, j, k, v, q = l.split(",")
            if j == "276" and k[:4] in ("8541", "8542"): chips[f"{k[:4]} all"] += float(v); chips[f"{k[:4]} {iso.get(i, 'other')}"] += float(v)
    json.dump(chips, open(cache, "w"))
chips = json.load(open(cache))
for place in WHO:
    for code, label in (("8542", "chips (integrated circuits)"), ("8541", "diodes, transistors, solar cells")):
        add("trade", "", place, f"{label} bought from", 2024, "", round(100 * chips.get(f"{code} {place}", 0) / chips[f"{code} all"], 2), "",
            f"% of German imports of these goods ({chips[f'{code} all'] / 1e6:.1f} billion dollars)", "CEPII, BACI 202601",
            "2026-01-22", f"HS {code}", "value, by origin; Taiwan stands in the source as 'Other Asia, not elsewhere specified'",
                "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37")
# --- estimates, read by hand
E = lambda about, place, measure, year, low, value, high, unit, who, published, page, note, source: add("estimate", about, place, measure, year, low, value,
    high, unit, who, published, page, note, source)
K170 = "https://www.ifw-kiel.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/e5e08d26-9dee-46a4-bfdd-cb72960ea6de-KPB170_EN.pdf"
E("no trade with China", "Germany", "real spending of the country (GNE)", "first months", "", -5, "", "%", "Kiel Institute (Policy Brief 170)", "2024-01",
    "1, 5", "sudden and complete; no business-cycle effects in the model; low elasticities -5.8 (p. 9)", K170)
E("no trade with China", "Germany", "real spending of the country (GNE)", "first year", -4, "", -3, "%", "Kiel Institute (Policy Brief 170)", "2024-01",
    "5, 12", "p. 5 says 4, p. 12 says 3 to 4", K170)
E("no trade with China", "Germany", "real spending of the country (GNE)", "for good", "", -1.5, "", "%", "Kiel Institute (Policy Brief 170)", "2024-01",
    "1, 5", "", K170)
E("no trade with China", "Germany", "real spending of the country (GNE)", "first months", "", -6.5, "", "%", "Kiel Institute (Policy Brief 170)", "2024-01",
    "15", "the same with 30% added for falling demand", K170)
OP = "https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op365~362d801aee.en.pdf"
E("West and East stop trading", "European Union", "real GDP", "against steady state", -9.5, "", -2.4, "%",
    "authors from central banks of the Eurosystem (ECB Occasional Paper 365), not the view of the ECB", "2024", "40",
        "small loss: only strategic goods; big loss: all goods; the eastern bloc is more than China", OP)
BC = "https://bundesbank.de/resource/blob/920354/f55ae8e38e3bb5c4cb8c5e0f426552cd/472B63F073F071307366337C94F8C870/2024-01-china-data.pdf"
E("economic crisis in China", "Germany", "real GDP against the path without crisis", "first year", "", -0.7, "", "%",
    "Bundesbank (Monthly Report January 2024)", "2024-01", "15", "trade goes on; 'noticeable but manageable', worse is possible", BC)
E("economic crisis in China", "Germany", "real GDP against the path without crisis", "second year", "", -1, "", "%",
    "Bundesbank (Monthly Report January 2024)", "2024-01", "15", "text: 'just under 1%'", BC)
BL = "https://www.insurancejournal.com/news/international/2026/02/12/857770.htm"
E("war over Taiwan", "European Union", "GDP", "first year", "", -10.9, "", "%", "Bloomberg Economics (private, not official)", "2026-02-12", "web page",
    "war between the US and China; read in a reprint", BL)
E("war over Taiwan", "World", "GDP", "first year", "", -9.6, "", "%", "Bloomberg Economics (private, not official)", "2026-02-12", "web page",
    "war between the US and China; read in a reprint", BL)
E("blockade of Taiwan", "World", "GDP", "first year", "", -5.3, "", "%", "Bloomberg Economics (private, not official)", "2026-02-12", "web page",
    "lasts a year; no figure for the EU in the text", BL)
EC = "https://www.ecb.europa.eu/pub/pdf/other/ecb.projections202606_eurosystemstaff~a495110f8d.en.pdf"
BB = "https://publikationen.bundesbank.de/content/999218"
base = {2026: (0.8, 3.0), 2027: (1.2, 2.3), 2028: (1.5, 2.0)}
for name, case in (("adverse case, oil up to 122 dollars", {2026: (0.7, 3.3), 2027: (0.9, 3.0), 2028: (1.5, 2.3)}), ("severe case, oil up to 166 dollars",
    {2026: (0.5, 4.0), 2027: (0.4, 5.3), 2028: (1.6, 3.0)})):
    for y, (g, p) in case.items():
        E("Strait of Hormuz and war in the Middle East", "Euro area", "growth of real GDP", y, "", round(g - base[y][0], 1), "",
            "points against the baseline", "Eurosystem staff (projections June 2026)", "2026-06-11", "35, table 6",
                f"{name}; the baseline of {base[y][0]} already holds part of the war", EC)
        E("Strait of Hormuz and war in the Middle East", "Euro area", "rise of consumer prices", y, "", round(p - base[y][1], 1), "",
            "points against the baseline", "Eurosystem staff (projections June 2026)", "2026-06-11", "35, table 6", f"{name}; baseline {base[y][1]}", EC)
for y, g, p, n in ((2026, -0.3, 1, "prices: 'just under 1 percentage point'"), (2027, -1.2, 2.5, ""), (2028, -0.5, 2, "")):
    E("Strait of Hormuz and war in the Middle East", "Germany", "growth of real GDP", y, "", g, "", "points against the baseline",
        "Bundesbank (forecast June 2026, severe risk scenario)", "2026-06", "web page, box",
            "together about 2 points by the end of 2028; the baseline already holds part of the war", BB)
    E("Strait of Hormuz and war in the Middle East", "Germany", "rise of consumer prices", y, "", p, "", "points against the baseline",
        "Bundesbank (forecast June 2026, severe risk scenario)", "2026-06", "web page, box", n, BB)
SV = "https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/fg2026/FG2026_Chapter_1.pdf"
for y, g, p in ((2026, round(0.2 - 0.5, 1), round(3.5 - 3.0, 1)), (2027, round(0.5 - 0.8, 1), round(3.2 - 2.8, 1))):
    E("oil at 120 dollars until October 2026", "Germany", "growth of real GDP", y, "", g, "", "points against the baseline",
        "German Council of Economic Experts (Spring Report 2026)", "2026-05", "1 and 52, box 7", "", SV)
    E("oil at 120 dollars until October 2026", "Germany", "rise of consumer prices", y, "", p, "", "points against the baseline",
        "German Council of Economic Experts (Spring Report 2026)", "2026-05", "1 and 52, box 7", "", SV)
K206 = "https://hdl.handle.net/10419/339604"
E("Strait of Hormuz closed", "European Union", "real income", "short run", -0.76, -0.40, -0.36, "%", "Kiel Institute (Policy Brief 206)", "2026-03",
    "8, table 1", "trade model; range covers 90% of its runs; no uncertainty, no monetary policy", K206)
E("Strait of Hormuz closed", "European Union", "real income", "long run", -0.21, -0.12, -0.11, "%", "Kiel Institute (Policy Brief 206)", "2026-03",
    "8, table 1", "", K206)
RS = "https://www.ecb.europa.eu/press/projections/html/ecb.projections202403_ecbstaff~f2f2d34d5a.en.html"
for y, x in ((2024, -1.3), (2025, -0.8)):
    E("Red Sea closed for longer", "Euro area", "growth of exports", y, "", x, "", "points against the baseline", "ECB staff (projections March 2024)",
        "2024-03", "web page, box 3", "no figure for GDP is given", RS)
    E("Red Sea closed for longer", "Euro area", "rise of consumer prices", y, "", 0.25, "", "points against the baseline",
        "ECB staff (projections March 2024)", "2024-03", "web page, box 3", "text: 'around 0.25'", RS)
WEO = "https://www.imf.org/-/media/files/publications/weo/2026/october/english/text.pdf"
E("end of the AI boom, shares fall 20%", "United States", "real GDP against the baseline", 2028, "", -1.8, "", "%",
    "IMF (World Economic Outlook October 2026)", "2026-10", "28 and 30, box 1.2", "no number for the euro area or Germany in the text", WEO)
E("end of the AI boom, shares fall 20%", "World", "real GDP against the baseline", 2028, "", -1.1, "", "%", "IMF (World Economic Outlook October 2026)",
    "2026-10", "28 and 30, box 1.2", "", WEO)
BT = "https://publikationen.bundesbank.de/content/958718"
for y, x in ((2025, -0.5), (2026, -0.9), (2027, -0.2)):
    E("US tariffs of April 2025 in full, falling markets", "Germany", "growth of real GDP", y, "", x, "", "points against the baseline",
        "Bundesbank (forecast June 2025, risk scenario)", "2025-06", "web page, box",
            "together a little over 1.5 points; nearest official figure to a deep US downturn, since US output falls 'quite considerably' in it", BT)
E("US tariffs as in force", "Germany", "real GDP", "end of 2027", -0.4, "", -0.2, "%", "IMF staff (country report Germany 2026/1)", "2026",
    "markdown edition, no pages", "", "https://www.imf.org/-/media/files/publications/cr/2026/english/1deuea2026001.pdf")
with open(os.path.join(H, "germany.csv"), "w", newline="", encoding="utf-8") as f: w = csv.writer(f, lineterminator="\n"); w.writerow(HEAD); w.writerows(rows)
print(len(rows), "rows,", sum(r[0] == "trade" for r in rows), "trade")
