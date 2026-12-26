"""Imports legal rates of many countries, one row per change.   python3 tools/rates-world.py

world-interest-rates.csv  central bank rates, daily since 1946 where known      BIS (free with credit to the BIS), deposit rate: ECB
world-taxes.csv           company tax and highest income tax rate, yearly       OECD (CC BY 4.0)
world-minimum-wages.csv   lowest legal pay per hour and per month, yearly       OECD (CC BY 4.0)

Germany is left out: it has its own, more exact lists. Years are when a rate was first seen, not the day of the decision.
"""
import csv, datetime as dt, io, pathlib, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data/raw/rates", ROOT / "timeline/rates"
RAW.mkdir(parents=True, exist_ok=True)
O = "https://sdmx.oecd.org/public/rest/data/"
FILES = {
    "bis-policy-rates.zip": "https://data.bis.org/static/bulk/WS_CBPOL_csv_flat.zip",
    "ecb-deposit-rate.csv": "https://data-api.ecb.europa.eu/service/data/FM/D.U2.EUR.4F.KR.DFR.LEV?format=csvdata",
    "oecd-company-tax.csv": f"{O}OECD.CTP.TPS,DSD_TAX_CIT@DF_CIT,2.0/all?format=csvfile",
    "oecd-income-tax.csv": f"{O}OECD.CTP.TPS,DSD_TAX_PIT@DF_PIT_TOP_EARN_THRESH,1.0/all?format=csvfile",
    "oecd-minimum-wage.csv": f"{O}OECD.ELS.SAE,DSD_EARNINGS@MW_CURP,1.0/all?format=csvfile",
}


def fetch(item):
    if not (RAW / item[0]).exists():
        subprocess.run(["curl", "-sSfL", "-m", "110", "-A", "Mozilla/5.0", "-o", RAW / item[0], item[1]], check=True)


with ThreadPoolExecutor(4) as pool:
    list(pool.map(fetch, FILES.items()))
places = {r["code"]: r for r in csv.DictReader(open(ROOT / "timeline/places/world.csv", encoding="utf8"))}
three = {r["oecd"]: c for c, r in places.items() if r["oecd"]}
num = lambda x: f"{x:.6f}".rstrip("0").rstrip(".")


def changes(series):
    """{(lever, place): {time: value}} -> only the times at which the value is new"""
    for key, points in sorted(series.items()):
        before = None
        for t in sorted(points):
            if points[t] != before:
                yield *key, t, points[t]
            before = points[t]


def write(name, series, units, source, url):
    n = 0
    with open(OUT / name, "w", newline="", encoding="utf8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow("lever,place,decided,starts,ends,value,unit,source,url".split(","))
        for lever, place, t, v in changes(series):
            w.writerow([lever, place, "", t, "", v, units[lever], source, url])
            n += 1
    print(f"{name}: {n} changes, {len({k[1] for k in series})} countries")


def calm(points):
    """Years in which a rate moved more than 24 times are market rates: keep the last value of each month there."""
    out, by_year = {}, {}
    before = None
    for t in sorted(points):
        by_year.setdefault(t[:4], []).append(t)
    for year, days in by_year.items():
        moves = sum(1 for a, b in zip(days, days[1:]) if points[a] != points[b])
        keep = days if moves <= 24 else [d for d, n in zip(days, days[1:] + [""]) if d[:7] != n[:7]]
        out.update({d: points[d] for d in keep})
    return out


places["DE"] = {}  # Germany's own rate until 1998 is in no other list
rate, lost = {}, set()
with zipfile.ZipFile(RAW / "bis-policy-rates.zip") as z, z.open(z.namelist()[0]) as f:
    for r in csv.reader(io.TextIOWrapper(f, encoding="utf8")):
        if r[3][:2] != "D:" or r[6] in ("", "NaN"):
            continue
        code = r[4][:2]
        if code == "XM":
            code = "EURO"
        if code in places:
            rate.setdefault(("policy_rate", code), {})[r[5]] = num(float(r[6]) / 100)
        elif code != "DE":
            lost.add(r[4])
for r in csv.DictReader(open(RAW / "ecb-deposit-rate.csv", encoding="utf8")):
    if r["OBS_VALUE"]:
        rate.setdefault(("central_bank_deposit_rate", "EURO"), {})[r["TIME_PERIOD"]] = num(float(r["OBS_VALUE"]) / 100)
SOURCE = {"policy_rate": ("BIS, central bank policy rates, daily", "https://data.bis.org/topics/CBPOL"), "central_bank_deposit_rate": ("ECB data portal, deposit facility, daily", "https://data.ecb.europa.eu/data/datasets/FM/FM.D.U2.EUR.4F.KR.DFR.LEV")}
# Every row ends where the next begins, and the last one where the series stops: after that a euro country has the rate of the euro area.
newest, n = max(max(p) for p in rate.values()), 0
with open(OUT / "world-interest-rates.csv", "w", newline="", encoding="utf8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow("lever,place,decided,starts,ends,value,unit,source,url".split(","))
    for (lever, place), points in sorted(rate.items()):
        points = calm(points)
        rows = list(changes({(lever, place): points}))
        stop = max(rate[lever, place])
        for (_, _, t, v), nxt in zip(rows, rows[1:] + [None]):
            ends = (dt.date.fromisoformat(nxt[2]) - dt.timedelta(1)).isoformat() if nxt else ("" if stop > newest[:4] else stop)
            w.writerow([lever, place, "", t, ends, v, "share", *SOURCE[lever]])
            n += 1
print(f"world-interest-rates.csv: {n} changes, {len(rate)} countries")

tax = {}
for r in csv.DictReader(open(RAW / "oecd-company-tax.csv", encoding="utf-8-sig")):
    lever = {("CIT", "ST"): "corporate_tax_rate", ("CIT_C", "ST"): "corporate_tax_rate_all_levels"}.get((r["MEASURE"], r["TARGETING"]))
    if lever and r["REF_AREA"] in three and r["OBS_VALUE"]:
        tax.setdefault((lever, three[r["REF_AREA"]]), {})[r["TIME_PERIOD"]] = num(float(r["OBS_VALUE"]) / 100)
for r in csv.DictReader(open(RAW / "oecd-income-tax.csv", encoding="utf-8-sig")):
    if r["MEASURE"] == "TS_PIT" and r["REF_AREA"] in three and r["OBS_VALUE"]:
        if not 0 < float(r["OBS_VALUE"]) <= 100:  # France 2013 (122.8%: a tax on employers counted on top), Latvia 2025 (0)
            print("left out, not plausible:", r["REF_AREA"], r["TIME_PERIOD"], r["OBS_VALUE"])
            continue
        tax.setdefault(("top_income_tax_rate_all_levels", three[r["REF_AREA"]]), {})[r["TIME_PERIOD"]] = num(round(float(r["OBS_VALUE"]), 2) / 100)
write("world-taxes.csv", tax, dict.fromkeys(["corporate_tax_rate", "corporate_tax_rate_all_levels", "top_income_tax_rate_all_levels"], "share"), "OECD, Tax database", "https://data-explorer.oecd.org/?fs[0]=Topic%2C1%7CTaxation%23TAX%23")

wage = {}
for r in csv.DictReader(open(RAW / "oecd-minimum-wage.csv", encoding="utf-8-sig")):
    lever = {"H": "minimum_wage", "M": "minimum_wage_month"}.get(r["PAY_PERIOD"])
    if lever and r["REF_AREA"] in three and r["REF_AREA"] != "USA" and r["OBS_VALUE"]:  # the United States have exact days in US-work.csv; yearly averages would hide them
        v = num(round(float(r["OBS_VALUE"]) * 10 ** int(r["UNIT_MULT"] or 0), 2))
        wage.setdefault((lever, three[r["REF_AREA"]]), {})[r["TIME_PERIOD"]] = v if r["UNIT_MEASURE"] == "EUR" else f"{v} {r['UNIT_MEASURE']}"
write("world-minimum-wages.csv", wage, {"minimum_wage": "euros an hour", "minimum_wage_month": "euros a month"}, "OECD, statutory minimum wages at current prices, yearly", "https://data-explorer.oecd.org/?fs[0]=Topic%2C1%7CEmployment%23JOB%23")
print("no place for:", ", ".join(sorted(lost)) or "none")
