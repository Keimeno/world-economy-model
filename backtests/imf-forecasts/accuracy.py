"""How close did the IMF come, 2008-2023, and did it beat two simple rules?
Forecasts: April editions 2008-2023. Outcome for year t: the April edition two years later (t+2), when the figure has settled.
Simple rules, using only what the same edition showed about the past:
  last  = same as last year        average = mean of the ten years before
Usage: python3 accuracy.py"""
import json, os, statistics as st, csv
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, "data")
ADV = "AUS AUT BEL CAN CYP CZE DNK EST FIN FRA DEU GRC HKG ISL IRL ISR ITA JPN KOR LVA LTU LUX MLT NLD NZL NOR PRT SGP SVK SVN ESP SWE CHE TWN GBR USA".split()
G7 = "USA JPN DEU GBR FRA ITA CAN".split()
NAMES = {"NGDP_RPCH": "growth", "PCPIPCH": "inflation", "LUR": "unemployment", "GGXWDG_NGDP": "public debt", "GGXCNL_NGDP": "budget balance"}
cache = {}
def ed(e, i):
    if (e, i) not in cache: cache[e, i] = json.load(open(f"{D}/{e}_{i}.json"))
    return cache[e, i]
def actual(i, c, t):
    e = f"{t+2}-04"
    return ed(e, i).get(c, {}).get(str(t)) if t + 2 <= 2025 else None
def rows(i, h, skip=()):
    """(country, year, forecast, last, average, outcome) for a horizon in years; 0 = the current year."""
    out = []
    for y in range(2008, 2024):
        t = y + h
        if t > 2023 or t in skip: continue
        for c, s in ed(f"{y}-04", i).items():
            f, a = s.get(str(t)), actual(i, c, t)
            past = [s.get(str(k)) for k in range(y - 10, y)]
            if f is None or a is None or None in past: continue
            out.append((c, t, f, past[-1], st.fmean(past), a))
    return out
pct = lambda x, q: sorted(x)[min(len(x) - 1, int(q * len(x)))]
def line(r):
    e = [[abs(x[k] - x[5]) for x in r] for k in (2, 3, 4)]
    return dict(n=len(r), imf=st.fmean(e[0]), last=st.fmean(e[1]), average=st.fmean(e[2]), imf_median=st.median(e[0]), last_median=st.median(e[1]), average_median=st.median(e[2]), imf80=pct(e[0], .8), bias=st.fmean(x[2] - x[5] for x in r))
groups = {"advanced economies": lambda c: c in ADV, "G7": lambda c: c in G7, "Germany": lambda c: c == "DEU", "all other countries": lambda c: c not in ADV}
table = []
for i, name in NAMES.items():
    for h in range(0, 6):
        for g, ok in groups.items():
            for skip, tag in (((), "all years"), ((2020, 2021), "without 2020-21")):
                r = [x for x in rows(i, h, skip) if ok(x[0])]
                if len(r) >= 8: table.append(dict(indicator=name, group=g, years_ahead=h, years=tag, **{k: round(v, 2) if isinstance(v, float) else v for k, v in line(r).items()}))
with open(f"{HERE}/accuracy.csv", "w", newline="") as f:
    w = csv.DictWriter(f, table[0].keys()); w.writeheader(); w.writerows(table)
def show(g, tag):
    print(f"\n{g}, {tag}: average miss of IMF | same as last year | ten-year average || 80% of IMF misses are within")
    for name in NAMES.values():
        for h in (0, 1, 2, 5):
            for x in table:
                if (x["indicator"], x["group"], x["years_ahead"], x["years"]) == (name, g, h, tag):
                    best = min(x["last"], x["average"])
                    print(f'  {name:15} {h}y ahead  n={x["n"]:5}  {x["imf"]:6.2f} | {x["last"]:6.2f} | {x["average"]:6.2f} || {x["imf80"]:6.2f}   better than best rule by {100*(1-x["imf"]/best):4.0f}%   bias {x["bias"]:+.2f}')
show("advanced economies", "all years"); show("advanced economies", "without 2020-21"); show("all other countries", "all years"); show("Germany", "all years"); show("G7", "all years")

# Recessions: years in which output fell. Was that the forecast?
print("\nRecessions (output fell), 2009-2023")
for g, ok in (("advanced", lambda c: c in ADV), ("all countries", lambda c: True)):
    for skip, tag in (((), "all years"), ((2020,), "without 2020"), ((2009, 2020), "without 2009 and 2020")):
        res = {}
        for lab, edition, back in (("April of the year before", "04", 1), ("October of the year before", "10", 1), ("April of the year itself", "04", 0), ("October of the year itself", "10", 0)):
            hit = n = false = calls = 0
            for t in range(2009, 2024):
                if t in skip: continue
                e = f"{t-back}-{edition}"
                if e == "2011-10" or not os.path.exists(f"{D}/{e}_NGDP_RPCH.json"): continue
                for c, s in ed(e, "NGDP_RPCH").items():
                    if not ok(c): continue
                    f, a = s.get(str(t)), actual("NGDP_RPCH", c, t)
                    if f is None or a is None: continue
                    if a < 0: n += 1; hit += f < 0
                    if f < 0: calls += 1; false += a >= 0
            res[lab] = f"{hit}/{n}" + (f" (false alarms {false}/{calls})" if calls else "")
        print(f"  {g}, {tag}: " + "; ".join(f"{k}: {v}" for k, v in res.items()))

# Five-year totals: how wrong is the size of the economy after five years?
print("\nSize of the economy after five years (percent), April editions 2008-2019")
for g, ok in groups.items():
    e_i, e_a, e_l = [], [], []
    for y in range(2008, 2020):
        for c, s in ed(f"{y}-04", "NGDP_RPCH").items():
            if not ok(c): continue
            yrs = range(y, y + 5)
            f = [s.get(str(t)) for t in yrs]; a = [actual("NGDP_RPCH", c, t) for t in yrs]; past = [s.get(str(k)) for k in range(y - 10, y)]
            if None in f or None in a or None in past: continue
            total = lambda v: 100 * (__import__("math").prod(1 + x / 100 for x in v) - 1)
            e_i.append(total(f) - total(a)); e_a.append(total([st.fmean(past)] * 5) - total(a)); e_l.append(total([past[-1]] * 5) - total(a))
    m = lambda x: st.fmean(map(abs, x))
    print(f"  {g:22} n={len(e_i):4}  IMF off by {m(e_i):5.1f} (too high by {st.fmean(e_i):+.1f} on average) | ten-year average off by {m(e_a):5.1f} | last year off by {m(e_l):5.1f} | 80% of IMF misses within {pct([abs(x) for x in e_i], .8):.1f}")
# Direction: does growth speed up or slow down next year?
for g, ok in groups.items():
    r = [x for x in rows("NGDP_RPCH", 1) if ok(x[0])]
    good = sum((x[2] > x[3]) == (x[5] > x[3]) for x in r); rule = sum((x[4] > x[3]) == (x[5] > x[3]) for x in r)
    print(f"  faster or slower than the last known year, one year ahead, {g}: IMF {100*good/len(r):.0f}% right, ten-year average {100*rule/len(r):.0f}% right (n={len(r)})")
