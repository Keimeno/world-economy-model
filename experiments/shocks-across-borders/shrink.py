"""Makes the small tables needed out of the big files in data/raw. Each part can run on its own: python3 shrink.py goods|services|duties|tariffs
goods    -> data/goods-to-us.csv, data/goods-to-war.csv, data/energy-from-russia.csv, data/oil-gas-coal-trade.csv   services -> data/services-to-us.csv
duties   -> data/us-duties.csv     tariffs -> data/us-tariff-law.csv"""
import csv, io, os, re, sys, zipfile
from collections import defaultdict
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data"); R = os.path.join(D, "raw")
def write(name, head, rows):
    with open(os.path.join(D, name), "w", newline="") as f: w = csv.writer(f, lineterminator="\n"); w.writerow(head); w.writerows(rows)
    print(name, len(rows), flush=True)
def codes():
    # Namibia's code NA was lost in the file; "Other Asia" is mostly Taiwan
    return {r["country_code"]: ({"516": "NA", "490": "TW"}.get(r["country_code"]) or r["country_iso2"], r["country_iso3"])
        for r in csv.DictReader(open(f"{R}/country_codes_V202601.csv", encoding="utf-8"))}
def goods():
    iso = {k: v[0] for k, v in codes().items()}
    us, war, energy, big = [], [], [], defaultdict(lambda: [0.0, 0.0])
    for year in (2000, 2007, 2021, 2024):
        total, tous, towar = defaultdict(float), defaultdict(float), defaultdict(float)
        with open(f"{R}/BACI_HS92_Y{year}_V202601.csv") as f:
            next(f)
            for line in f:
                t, i, j, k, v, q = line.rstrip("\n").split(","); v = float(v); total[i] += v
                if j in ("842", "840"): tous[i] += v
                if year == 2021:
                    if j in ("643", "804", "112"): towar[i, j] += v
                    if k[:2] == "27" and k[:4] in ("2701", "2702", "2703", "2704", "2707", "2708", "2709", "2710", "2711", "2712", "2713", "2714", "2715"):
                        if i == "643": energy.append((iso.get(j, j), k, v, q.strip()))
                        big[iso.get(j, j), k[:4] if k[:4] != "2711" else k][0] += v
                        big[iso.get(j, j), k[:4] if k[:4] != "2711" else k][1] += float(q) if q.strip() not in ("", "NA") else 0
        us += [(iso.get(i, i), year, round(tous[i], 3), round(total[i], 3)) for i in sorted(total, key=int)]
        war += [(iso.get(i, i), iso.get(j, j), year, round(v, 3)) for (i, j), v in sorted(towar.items())]
        print(year, "read", flush=True)
    write("goods-to-us.csv", ["place", "year", "goods_to_us_1000_usd", "goods_to_world_1000_usd"], us)
    write("goods-to-war.csv", ["place", "to", "year", "goods_1000_usd"], war)
    write("energy-from-russia.csv", ["place", "product_hs92", "value_1000_usd", "tonnes"], energy)
    write("oil-gas-coal-trade.csv", ["place", "product", "imports_1000_usd", "tonnes"], [(a, b, round(v, 3), round(q, 3)) for (a, b),
        (v, q) in sorted(big.items())])
def services():
    out = []
    z = zipfile.ZipFile(f"{R}/batis-old.zip")
    for r in csv.DictReader(io.TextIOWrapper(z.open("OECD-WTO_BATIS_data.csv"), "utf-8", errors="replace")):
        if r["Partner"] in ("840", "842", "US", "USA") and r["Year"] in ("2000", "2007") and r["Item_code"] == "S200" and r["Flow"] == "X":
            out.append(("older handbook", r["Reporter"], r["Year"], r["Reported_value"], r["Final_value"], r["Balanced_value"], r["Final_value_methodology"]))
    print("old read", len(out), flush=True)
    z = zipfile.ZipFile(f"{R}/batis-new.zip"); n = [n for n in z.namelist() if n.endswith("bulk.csv")][0]
    f = io.TextIOWrapper(z.open(n), "utf-8", errors="replace"); head = next(csv.reader([next(f)]))
    for line in f:
        if ',"US",' not in line or '"X","S",' not in line: continue
        r = dict(zip(head, next(csv.reader([line]))))
        if r["Partner"] == "US" and r["type_Reporter"] == "c" and r["Year"] in ("2007", "2021", "2023", "2024"):
            out.append(("newer handbook", r["Reporter"], r["Year"], r["Reported_value"], r["Final_value"], r["Balanced_value"], r["Final_value_methodology"]))
    write("services-to-us.csv", ["edition", "reporter", "year", "reported_million_usd", "final", "balanced", "how"], out)
def duties():
    """US Census Bureau, file IMP_CTY.TXT: 71-85 dutiable, 86-100 calculated duty of the month; the same for the year to date from 311 on."""
    iso = {m[1]: m[2] for m in re.finditer(r"^(\d{4})\s*\|[^|]*\|\s*([A-Z]{2})\s*$", open(f"{R}/schedule-c.txt", encoding="latin-1").read(), re.M)}
    out = []
    for name in ("IMDB2412.ZIP", "IMDB2508.ZIP"):
        z = zipfile.ZipFile(f"{R}/{name}"); n = [n for n in z.namelist() if n.lower() == "imp_cty.txt"][0]
        for l in z.read(n).decode("latin-1").splitlines():
            if len(l) < 370: continue
            num = lambda a, b: int(l[a - 1:b].strip() or 0)
            out.append((iso.get(l[:4], ""), l[:4], l[4:34].strip(), l[34:38], l[38:40], num(56, 70), num(86, 100), num(326, 340), num(356, 370)))
    write("us-duties.csv", ["place", "census_code", "name", "year", "month", "imports_month_usd", "duty_month_usd", "imports_year_to_date_usd",
        "duty_year_to_date_usd"], out)
def tariffs():
    """CEPII, tariffs by law on every product (HS6) and country; averaged with what the US bought from the country in 2024 (Census, IMP_DETL.TXT)."""
    iso = {m[1]: m[2] for m in re.finditer(r"^(\d{4})\s*\|[^|]*\|\s*([A-Z]{2})\s*$", open(f"{R}/schedule-c.txt", encoding="latin-1").read(), re.M)}
    bought = defaultdict(int)
    with zipfile.ZipFile(f"{R}/IMDB2412.ZIP").open("IMP_DETL.txt") as f:
        for l in f:
            v = int(l[403:418] or 0)  # imports of the year to date
            if v: bought[iso.get(l[10:14].decode(), ""), l[:6].decode()] += v
    print("bought", len(bought), sum(bought.values()), flush=True)
    three = {v[1]: v[0] for v in codes().values()}
    rate = defaultdict(list)
    z = zipfile.ZipFile(f"{R}/cepii-tariffs.zip")
    f = io.TextIOWrapper(z.open("usa_tariffs_20260907.csv"), "latin-1"); next(f)
    for line in f:
        row = line.rstrip("\n").split(",")
        day = row[-3]
        if day > "20250831": continue
        rate[row[3], row[-2]].append((day, float(row[-1])))
    start, end, known, total = defaultdict(float), defaultdict(float), defaultdict(int), defaultdict(int)
    for (c, k), v in bought.items(): total[c] += v
    for (c3, k), days in rate.items():
        c = three.get(c3); v = bought.get((c, k), 0)
        if v: days.sort(); start[c] += v * days[0][1]; end[c] += v * days[-1][1]; known[c] += v
    write("us-tariff-law.csv", ["place", "law_1_january_2025", "law_31_august_2025", "share_of_2024_imports_matched"],
          [(c, round(100 * start[c] / known[c], 4), round(100 * end[c] / known[c], 4), round(known[c] / total[c], 4)) for c in sorted(known)])
{"goods": goods, "services": services, "duties": duties, "tariffs": tariffs}[sys.argv[1]]()
