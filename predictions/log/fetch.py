"""Reads the official series the log asks about and writes them to data/series-<today>.csv.   python3 predictions/log/fetch.py

Sources: Eurostat prc_hicp_minr (consumer prices) and une_rt_m (unemployment, seasonally adjusted), EU Weekly Oil Bulletin (diesel with
taxes). A file is never overwritten: offices revise, and the file shows what was known on its day. Credit: Eurostat, European Commission.
"""
import csv, datetime as dt, gzip, io, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "tools/places"))
from xlsx import book

PLACES = ["AT", "DE", "ES", "FR", "IT", "NL", "PL"]
E = "https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/"
URLS = {
    "prices": f"{E}prc_hicp_minr/M.I25.TOTAL.{'+'.join(PLACES)}?format=TSV&compressed=true",
    "unemployment": f"{E}une_rt_m/M.SA.TOTAL.PC_ACT.T.{'+'.join(PLACES)}?format=TSV&compressed=true",
    "oil": "https://energy.ec.europa.eu/document/download/906e60ca-8b6a-44e7-8589-652854d2fd3f_en?filename=Weekly_Oil_Bulletin_Prices_History_maticni_4web.xlsx",
}
today = dt.date.today().isoformat()
raw = HERE.parents[1] / "data/raw/log" / today
out = HERE / f"data/series-{today}.csv"
if out.exists():
    sys.exit(f"{out.name} is there already")
raw.mkdir(parents=True, exist_ok=True)


def get(item):
    name, url = item
    if not (raw / name).exists():
        subprocess.run(["curl", "-sSfL", "-m", "120", "-A", "Mozilla/5.0", "-o", raw / name, url], check=True)


with ThreadPoolExecutor(3) as pool:
    list(pool.map(get, URLS.items()))

rows = []
for name, series in (("prices", "price_index"), ("unemployment", "unemployment")):
    head, *lines = gzip.open(raw / name, "rt").read().rstrip("\n").split("\n")
    months = [m.strip() for m in head.split("\t")[1:]]
    for line in lines:
        key, *cells = line.split("\t")
        for month, cell in zip(months, cells):
            value, *flag = cell.split()
            if value != ":":
                rows.append([series, key.split(",")[-1], month, value, flag[0] if flag else ""])
sheet = book(raw / "oil")["Prices with taxes"]
for col, head in sheet[0].items():
    place = head.split("_")[0]
    if head.endswith("_price_with_tax_diesel") and place in PLACES:
        for r in sheet[3:]:
            if r.get("A", "").isdigit() and col in r:
                rows.append(["diesel", place, (dt.date(1899, 12, 30) + dt.timedelta(int(r["A"]))).isoformat(), f"{float(r[col]):.2f}", ""])
rows.sort()
with open(out, "w", newline="") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["series", "place", "time", "value", "flag"])
    w.writerows(rows)
last = {}
for s, p, t, v, _ in rows:
    last[s, p] = (t, v)
print(f"{len(rows)} values, {out.stat().st_size // 1024} KB")
for k, v in sorted(last.items()):
    print(*k, *v)
