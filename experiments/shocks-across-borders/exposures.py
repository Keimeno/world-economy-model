"""Puts the exposures together: exposures.csv (one line per country, may be published)
and data/tariff-law-check.csv (CEPII, not for commercial use, stays here).
Reads data/ (shrink.py, fetch-eurostat.py) and the project's data/model.db (World Bank: GDP in dollars, people).
No outcome is read here. Usage: python3 exposures.py"""
import csv, itertools, json, os, re, sqlite3
from collections import defaultdict
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "data"); R = os.path.join(D, "raw")
db = sqlite3.connect(f"file:{os.path.realpath(os.path.join(H, '../../data/model.db'))}?mode=ro", uri=True)
bank = lambda m, y: dict(db.execute("select place, value from figures where measure=? and year=? and source like 'worldbank/%' and value is not null", (m, y)))
rows = lambda f: list(csv.DictReader(open(os.path.join(D, f), encoding="utf-8")))
now = [r | {"country_iso2": "NA" if r["country_code"] == "516" else r["country_iso2"]} for r in rows("raw/country_codes_V202601.csv")
    if "(..." not in r["country_name"]]
three = {r["country_iso2"]: r["country_iso3"] for r in now} | {"XK": "XKX", "PR": "PRI"}
name = {r["country_iso2"]: r["country_name"] for r in now} | {"XK": "Kosovo", "PR": "Puerto Rico", "TR": "Türkiye", "CI": "Côte d'Ivoire"}
people = {k: v for k, v in bank("population_midyear", 2025).items() if v >= 1e6}

goods, total = defaultdict(float), {}
for r in rows("goods-to-us.csv"): goods[r["place"], int(r["year"])] = float(r["goods_to_us_1000_usd"]) * 1000; total[r["place"],
    int(r["year"])] = float(r["goods_to_world_1000_usd"])
war = defaultdict(float)
for r in rows("goods-to-war.csv"): war[r["place"]] += float(r["goods_1000_usd"]) * 1000
service = {}
for r in rows("services-to-us.csv"):  # 2000: older handbook (nothing else goes back so far); 2007: newer handbook
    if r["balanced"] and (r["edition"], r["year"]) in (("older handbook", "2000"), ("newer handbook", "2007")): service[r["reporter"],
        int(r["year"])] = float(r["balanced"]) * 1e6
duty = {(r["place"], r["year"]): r for r in rows("us-duties.csv")}

# --- energy from Russia, % of all energy used, 2021
t = open(os.path.join(R, "iea-russia.js"), encoding="utf-8", errors="ignore").read(); a = t.index('"Total fossil fuels":[{'); b = t.index("}]", a)
iea = {c: [float(x) for x in v.split(",")] for c, v in re.findall(r'country:"([^"]+)",data:\[([^\]]*)\]', t[a:b + 2])}
alias = {"Czech Republic": "CZ", "Korea": "KR", "Slovak Republic": "SK", "Republic of Turkiye": "TR", "United States": "US", "Switzerland": "CH",
    "France": "FR", "Norway": "NO", "United Kingdom": "GB"}
back = {v: k for k, v in name.items()}
iea = {alias.get(c) or back[c]: v[2021 - 1990] for c, v in iea.items()}
def cube(f):
    d = json.load(open(os.path.join(R, f"eurostat-{f}.json"))); ids = d["id"]
    keys = [sorted(d["dimension"][i]["category"]["index"], key=d["dimension"][i]["category"]["index"].get) for i in ids]
    return {k: d["value"][str(n)] for n, k in enumerate(itertools.product(*keys)) if str(n) in d["value"]}
fix = {"EL": "GR", "UK": "GB"}
# heat in one tonne, gigajoules, net: United Nations, International Recommendations for Energy Statistics, table 4.1
HEAT = {"270111": 26.7, "270112": 28.2, "270119": 25.8, "270120": 20.7, "2702": 11.9, "2703": 9.76, "2704": 28.2, "2709": 42.3, "271000": 43.0,
    "271111": 48.0, "271121": 48.0, "2711": 47.3, "2713": 32.5}
# not counted: 2707, 2708, 2712, 2714, 2715 (tar, wax, bitumen: hardly burnt)
heat = lambda k: HEAT.get(k) or HEAT.get(k[:4])
kind = lambda k: "gas" if k in ("271111", "271121") else "coal" if k[:4] in ("2701", "2702", "2703", "2704") else "oil"
flows = rows("energy-from-russia.csv"); price = defaultdict(lambda: [0.0, 0.0])
for r in flows:
    if r["tonnes"] not in ("", "NA"): price[r["product_hs92"]][0] += float(r["value_1000_usd"]); price[r["product_hs92"]][1] += float(r["tonnes"])
trade = defaultdict(float)  # terajoules
for r in flows:
    k = r["product_hs92"]
    if not heat(k): continue
    v, q = price[k]; tonnes = float(r["tonnes"]) if r["tonnes"] not in ("",
        "NA") else float(r["value_1000_usd"]) * q / v if v else 0  # no weight given: value at the average price
    trade[r["place"], kind(k)] += tonnes * heat(k) / 1000
used = {r["iso_code"]: float(r["primary_energy_consumption"]) * 3600 for r in csv.DictReader(open(f"{R}/owid-energy.csv", encoding="utf-8"))
    if r["year"] == "2021" and r["iso_code"] and r["primary_energy_consumption"]}
gas, oil, solid, bal = cube("gas-2021"), cube("oil-2021"), cube("solid-2021"), cube("balance-2021")
def euro(g):
    """terajoules from Russia by fuel, and imports without a named origin; gas is given in gross heat, 0.9 of it is net"""
    o = lambda p: (oil.get(("A", "O4000XBIO", p, "THS_T", g, "2021")) or 0) * 42.3
    c = lambda p: sum((v or 0) * {"C0110": 26.7, "C0121": 28.2, "C0129": 25.8, "C0210": 18.9, "C0220": 11.9, "C0311": 28.2, "C0320": 20.7,
        "C0330": 20.7}.get(k[1], 0) for k, v in solid.items() if k[2] == p and k[4] == g)
    n = lambda p: (gas.get(("A", "G3000", p, "TJ_GCV", g, "2021")) or 0) * 0.9
    return {"oil": (o("RU"), o("NSP"), o("TOTAL")), "gas": (n("RU"), n("NSP"), n("TOTAL")), "coal": (c("RU"), c("NSP"), c("TOTAL"))}
supply = {fix.get(k[4], k[4]): v for k, v in bal.items() if k[1] == "GAE" and k[2] == "TOTAL" and len(k[4]) == 2 and v}
energy = {}; notes = {}; check = []
for p in sorted(set(people) | set(iea)):
    g = {v: k for k, v in fix.items()}.get(p, p); parts = euro(g); extra = 0; why = ""
    byhand = sum(trade[p, f] for f in ("oil", "gas", "coal"))
    est = 100 * byhand / used[three[p]] if three.get(p) in used else None
    if p in supply:
        for f, (ru, nobody, all_) in parts.items():
            if all_ and nobody / all_ > 0.25:  # more than a quarter has no named origin: fill up from the trade table, at most as much as is unnamed
                more = 0.83 * nobody if (p, f) == ("AT", "gas") else min(nobody, max(0, trade[p, f] - ru))
                extra += more; by = "Austrian Court of Audit" if p == "AT" else "trade table"
                why += f"; {f}: {100 * nobody / all_:.0f}% of imports unnamed, {by} adds {100 * more / supply[p]:.1f}"
        own = 100 * (sum(x[0] for x in parts.values()) + extra) / supply[p]
    if p in iea: energy[p] = iea[p] + (100 * extra / supply[p] if extra else 0); notes[p] = "IEA" + why
    elif p in supply and any(x[2] for x in parts.values()): energy[p] = own; notes[p] = "Eurostat" + why
    elif est is not None and (p, 2021) in total: energy[p] = est; notes[p] = "trade table"
    if p in iea: check.append((p, iea[p], round(own, 2) if p in supply else "", "" if est is None else round(est, 2)))

gdp = {y: bank("gdp_usd", y) for y in (2000, 2007, 2021, 2024)}
rnd = lambda x, n=4: "" if x is None else round(x, n)
def share(v, p, y): return None if v is None or not gdp[y].get(p) else 100 * v / gdp[y][p]
out = []
for p in sorted(people):
    r = {"place": p, "name": name.get(p, p), "people_2025": int(people[p])}
    for y in (2000, 2007, 2024):
        r[f"goods_us_{y}"] = share(goods[p, y] if (p, y) in total else None, p, y)
        if y != 2024:
            r[f"services_us_{y}"] = share(service.get((p, y)), p, y)
            r[f"us_{y}"] = None if None in (r[f"goods_us_{y}"], r[f"services_us_{y}"]) else r[f"goods_us_{y}"] + r[f"services_us_{y}"]
    r["russian_energy_2021"] = energy.get(p); r["russian_energy_source"] = notes.get(p, "")
    r["exports_war_2021"] = share(war[p] if (p, 2021) in total else None, p, 2021)
    a, b = duty.get((p, "2024")), duty.get((p, "2025"))
    r["tariff_2024"] = 100 * int(a["duty_year_to_date_usd"]) / int(a["imports_year_to_date_usd"]) if a and int(a["imports_year_to_date_usd"]) else None
    r["tariff_august_2025"] = 100 * int(b["duty_month_usd"]) / int(b["imports_month_usd"]) if b and int(b["imports_month_usd"]) else None
    r["tariff_rise"] = None if None in (r["tariff_2024"], r["tariff_august_2025"]) else r["tariff_august_2025"] - r["tariff_2024"]
    r["tariff_exposure"] = None if None in (r["tariff_rise"], r["goods_us_2024"]) else r["goods_us_2024"] * r["tariff_rise"] / 100
    out.append(r)
with open(os.path.join(H, "exposures.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, list(out[0]), lineterminator="\n"); w.writeheader(); w.writerows({k: rnd(v) if isinstance(v, float) or v is None else v for k,
        v in r.items()} for r in out)
law = {r["place"]: r for r in rows("us-tariff-law.csv")}
with open(os.path.join(D, "tariff-law-check.csv"), "w", newline="") as f:
    w = csv.writer(f, lineterminator="\n"); w.writerow(["place", "rise_duties_collected", "rise_by_law"])
    w.writerows((r["place"], rnd(r["tariff_rise"]), rnd(float(law[r["place"]]["law_31_august_2025"]) - float(law[r["place"]]["law_1_january_2025"])))
        for r in out if r["place"] in law and r["tariff_rise"] is not None)
with open(os.path.join(D, "energy-check.csv"), "w", newline="") as f: w = csv.writer(f, lineterminator="\n"); w.writerow(["place", "iea", "eurostat",
    "trade_table"]); w.writerows(check)
print(len(out), "countries;", {k: sum(1 for r in out if r[k] not in (None, "")) for k in out[0]})
for k in out[0]:
    miss = [r["place"] for r in out if r[k] in (None, "")]
    if miss: print("  missing", k, " ".join(miss))
