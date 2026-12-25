"""Can the simple population rule be repaired by letting people live longer? Survival after 60 keeps improving as in the last two five-year steps,
in half or full strength. The strength was chosen on the same data, so this shows that the fault is known, not that it is solved.
Usage: python3 longevity.py"""
import math, os, statistics as st
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../population/cohort.py"); g0 = {"__file__": R}; exec(open(R).read().split("part = {")[0], g0)
P, groups, ok, forecast = g0["P"], g0["groups"], g0["ok"], g0["forecast"]
def trend(g, y, h, strength):
    """Same rule, but survival after 60 keeps improving as it did between the last two five-year steps."""
    a0, a1, a2 = groups(P[g][y]), groups(P[g][y - 5]), groups(P[g][y - 10]); r1 = [a0[a] / a1[a - 5] for a in range(5, 85)]; r0 = [a1[a] / a2[a - 5] for a in range(5, 85)]
    imp = math.exp(st.fmean(math.log(r1[a - 5] / r0[a - 5]) for a in range(65, 85))); imp = max(0.98, min(1.05, imp)); now, young = a0, a0[:5]
    for k in range(1, h // 5 + 1): now = young + [now[a - 5] * min(1.0 if a >= 60 else 9, r1[a - 5] * (imp ** (strength * k) if a >= 60 else 1)) for a in range(5, 85)]
    return now
geos = [g for g in P if len(g) == 2 and g != "DE"] + ["DE_TOT"]
for h in (10, 20, 25):
    use = [(g, y) for g in geos for y in range(1970, 2026 - h, 5) if all(ok(g, q) for q in (y, y - 5, y - 10, y + h))]
    miss = lambda f: [100 * (sum(f(g, y)[65:85]) / sum(groups(P[g][y + h])[65:85]) - 1) for g, y in use]
    a = miss(lambda g, y: forecast(g, y, h)); print(f"{h} years ahead, n={len(use)}, people aged 65 to 84: old rule {st.fmean(map(abs, a)):.1f}% (leans {st.fmean(a):+.1f}%)", "  ".join(f"longer lives, strength {s}: {st.fmean(map(abs, b)):.1f}% (leans {st.fmean(b):+.1f}%)" for s in (0.5, 1) for b in [miss(lambda g, y, s=s: trend(g, y, h, s))]))
print("Germany, people aged 20 to 64, millions:", "  ".join(f"{y}: {sum(groups(P['DE_TOT'][y])[20:65])/1e6:.2f}" for y in (2009, 2010, 2011, 2012, 2013, 2020, 2021, 2022, 2023, 2024, 2025) if y in P["DE_TOT"]))
ages = [a for a in P["DE_TOT"][2025] if a > 84]; print("ages above 84 in the data:", (min(ages), max(ages)) if ages else "none", "| Germany 2025 aged 85 to 99:", round(sum(P["DE_TOT"][2025][a] for a in ages) / 1e6, 2), "million")
