"""What was expected before each shock. Usage: python3 expected.py
data/expected.csv       growth of real GDP and rise of consumer prices from the IMF's April editions of 2008, 2021 and 2024 (read once through DBnomics by
                        backtests/imf-forecasts/fetch.py; not published, because the IMF asks for permission before whole tables are passed on)
expected-2001.csv       average growth of the ten years 1991 to 2000 (World Bank, data/model.db); at least eight of the ten years have to be there"""
import csv, json, os, shutil, sqlite3
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "data"); OLD = os.path.join(D, "imf"); os.makedirs(OLD, exist_ok=True)
FROM = os.environ.get("IMF", os.path.join(H, "../../../economy-sim/backtests/imf-forecasts/data"))
now = [r for r in csv.DictReader(open(f"{D}/raw/country_codes_V202601.csv", encoding="utf-8")) if "(..." not in r["country_name"]]
two = {r["country_iso3"]: "NA" if r["country_code"] == "516" else r["country_iso2"] for r in now} | {"UVK": "XK", "WBG": "PS", "PRI": "PR"}
people = {r["place"] for r in csv.DictReader(open(f"{H}/exposures.csv", encoding="utf-8"))}
out = []
for edition, years in (("2008-04", ("2008", "2009")), ("2021-04", ("2022", "2023")), ("2024-04", ("2025",))):
    for code, measure in (("NGDP_RPCH", "gdp_growth"), ("PCPIPCH", "inflation")):
        if measure == "inflation" and edition != "2021-04": continue
        f = f"{edition}_{code}.json"
        if not os.path.exists(f"{OLD}/{f}"): shutil.copy(f"{FROM}/{f}", OLD)
        for c, v in json.load(open(f"{OLD}/{f}")).items():
            for y in years:
                if two.get(c) in people and v.get(y) is not None: out.append((two[c], y, measure, v[y], f"IMF {edition}"))
with open(f"{D}/expected.csv", "w", newline="") as f: w = csv.writer(f, lineterminator="\n"); w.writerow(["place", "year", "measure", "expected",
    "edition"]); w.writerows(sorted(out))
db = sqlite3.connect(f"file:{os.path.realpath(os.path.join(H, '../../data/model.db'))}?mode=ro", uri=True); past = []
for p in sorted(people):
    v = [x for (x,) in db.execute("select value from figures where place=? and measure='gdp_growth' "
                                    "and source like 'worldbank/%' and year between 1991 and 2000 and value is not null", (p,))]
    if len(v) >= 8: past.append((p, round(sum(v) / len(v), 4), len(v)))
with open(f"{H}/expected-2001.csv", "w", newline="") as f: w = csv.writer(f, lineterminator="\n"); w.writerow(["place", "average_growth_1991_2000",
    "years"]); w.writerows(past)
for y, m in sorted({(r[1], r[2]) for r in out}): print(y, m, "missing:", " ".join(sorted(people - {r[0] for r in out if r[1:3] == (y, m)})))
print("ten-year average missing:", " ".join(sorted(people - {r[0] for r in past})))
