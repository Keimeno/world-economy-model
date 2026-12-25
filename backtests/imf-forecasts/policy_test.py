"""Can a policy effect be read from forecasts and outcomes, and does it help next time?
Idea (Blanchard and Leigh, 2013): if a forecaster uses the right effect of budget cuts, planned cuts cannot explain the
forecast's errors. In Europe in 2010-11 they did: the more a country planned to cut, the more its growth fell short.
Step 1 repeats that on the April 2010 edition. Step 2 is the engine's exam: learn the effect only from earlier editions,
correct the next forecast with it, and see whether the correction would have helped.
Usage: python3 policy_test.py"""
import json, os, math, statistics as st, csv
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, "data")
ADV = "AUS AUT BEL CAN CYP CZE DNK EST FIN FRA DEU GRC HKG ISL IRL ISR ITA JPN KOR LVA LTU LUX MLT NLD NZL NOR PRT SGP SVK SVN ESP SWE CHE TWN GBR USA".split()
EUROPE = "AUT BEL BGR CYP CZE DNK EST FIN FRA DEU GRC HUN ISL IRL ITA LVA LTU LUX MLT NLD NOR POL PRT ROU SVK SVN ESP SWE CHE GBR".split()
cache = {}
def ed(e, i):
    f = f"{D}/{e}_{i}.json"
    if (e, i) not in cache: cache[e, i] = json.load(open(f)) if os.path.exists(f) else {}
    return cache[e, i]
def two_years(y, countries):
    """For the April edition of year y: planned tightening over y and y+1 (points of GDP) and the growth miss (outcome minus forecast, points)."""
    out = []
    for c in countries:
        sb, g = ed(f"{y}-04", "GGSB_NPGDP").get(c, {}), ed(f"{y}-04", "NGDP_RPCH").get(c, {})
        a = [ed(f"{t+2}-04", "NGDP_RPCH").get(c, {}).get(str(t)) for t in (y, y + 1)]
        b0, b2, f = sb.get(str(y - 1)), sb.get(str(y + 1)), [g.get(str(y)), g.get(str(y + 1))]
        if None in a or None in f or b0 is None or b2 is None: continue
        comp = lambda v: 100 * ((1 + v[0] / 100) * (1 + v[1] / 100) - 1)
        out.append((c, b2 - b0, comp(a) - comp(f)))
    return out
def fit(r):
    x, y = [k[1] for k in r], [k[2] for k in r]; mx, my, n = st.fmean(x), st.fmean(y), len(r)
    sxx = sum((k - mx) ** 2 for k in x); b = sum((p - mx) * (q - my) for p, q in zip(x, y)) / sxx; a = my - b * mx
    res = [q - a - b * p for p, q in zip(x, y)]; se = math.sqrt(sum(e * e for e in res) / (n - 2) / sxx)
    r2 = 1 - sum(e * e for e in res) / sum((q - my) ** 2 for q in y)
    return dict(n=n, a=a, b=b, se=se, r2=r2)
print("Step 1. Growth missed by how much for each point of GDP of planned tightening? (0 = the forecast had it right)")
rows = []
for y in range(2009, 2023):
    r = two_years(y, EUROPE)
    if len(r) < 12: continue
    f = fit(r); rows.append(dict(edition=f"{y}-04", years=f"{y}-{y+1}", countries=f["n"], effect=round(f["b"], 2), plus_minus=round(1.96 * f["se"], 2), explained=round(f["r2"], 2)))
    print(f'  April {y}, growth {y}-{y+1}: {f["b"]:+.2f} (95% range {f["b"]-1.96*f["se"]:+.2f} to {f["b"]+1.96*f["se"]:+.2f}), explains {100*f["r2"]:.0f}% of the misses, {f["n"]} countries')
with open(f"{HERE}/policy_effect.csv", "w", newline="") as fh:
    w = csv.DictWriter(fh, rows[0].keys()); w.writeheader(); w.writerows(rows)
r = two_years(2010, EUROPE); print("  2010 countries:", ", ".join(f"{c} {x:+.1f}/{y:+.1f}" for c, x, y in sorted(r, key=lambda k: -k[1])))
print("\nStep 2. Correct the next forecast with what was learned so far (only outcomes already known). Average miss over two years, points:")
tot = [[], []]
for y in range(2011, 2023):
    past = [k for q in range(2009, y - 2) for k in two_years(q, EUROPE)]  # the settled outcome of q+1 stands in the April edition of q+3
    now = two_years(y, EUROPE)
    if len(past) < 15 or len(now) < 12: continue
    b = fit(past)["b"]
    raw = [abs(k[2]) for k in now]; cor = [abs(k[2] - b * k[1]) for k in now]
    tot[0] += raw; tot[1] += cor
    print(f"  April {y}: learned effect {b:+.2f} | IMF {st.fmean(raw):.2f} | corrected {st.fmean(cor):.2f} | {'better' if st.fmean(cor) < st.fmean(raw) else 'worse'}")
print(f"  all editions: IMF {st.fmean(tot[0]):.2f} | corrected {st.fmean(tot[1]):.2f}")
