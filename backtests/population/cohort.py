"""How far ahead is a population known? A forecast anyone could have made: let every age group grow older and shrink or grow
as the same ages did in the five years before (deaths and migration together). Births as in the last five years.
Data: Eurostat demo_pjan, people by single year of age, 1 January.      Usage: python3 cohort.py"""
import json, os, statistics as st, collections
HERE = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(f"{HERE}/data/demo_pjan.json"))
ids, size = d["id"], d["size"]; pos = {k: {v: kk for kk, v in d["dimension"][k]["category"]["index"].items()} for k in ids}
P = collections.defaultdict(lambda: collections.defaultdict(dict))
for i, v in d["value"].items():
    i, c = int(i), {}
    for k, s in zip(reversed(ids), reversed(size)): c[k] = pos[k][i % s]; i //= s
    a = c["age"]; a = 0 if a == "Y_LT1" else int(a[1:]) if a[1:].isdigit() else None
    if a is not None: P[c["geo"]][int(c["time"])][a] = v
TOP = 84  # 85 and older together
def groups(p): return [p.get(a, 0) for a in range(TOP + 1)]
def ok(g, y): return y in P[g] and all(P[g][y].get(a, 0) > 0 for a in range(0, 85))
def forecast(g, y, h):
    """People aged 0 to 84 in year y+h, from what was known in year y."""
    now, old = groups(P[g][y]), groups(P[g][y - 5]); ratio = [now[a] / old[a - 5] for a in range(5, TOP + 1)]; young = now[:5]
    for _ in range(h // 5): now = young + [now[a - 5] * ratio[a - 5] for a in range(5, TOP + 1)]
    return now
part = {"people aged 65 to 84": (65, 85), "working age 20 to 64": (20, 65), "children under 15": (0, 15)}
geos = [g for g in P if len(g) == 2 and g not in ("DE",)] + ["DE_TOT"]
for h in (5, 10, 20, 25):
    print(f"\n{h} years ahead, all starting years from 1970, {len(geos)} countries")
    for name, (a, b) in part.items():
        e = [100 * (sum(forecast(g, y, h)[a:b]) / sum(groups(P[g][y + h])[a:b]) - 1) for g in geos for y in range(1970, 2026 - h, 5) if ok(g, y) and ok(g, y - 5) and ok(g, y + h)]
        if e: m = sorted(map(abs, e)); print(f"  {name:24} n={len(m):4}  average miss {st.fmean(m):4.1f}%   80% within {m[int(.8*len(m))]:4.1f}%")
g = "DE_TOT" if ok("DE_TOT", 2025) else "DE"
print(f"\nGermany ({g}), millions: forecast for 2025 made in ... against what came")
for y in (1995, 2000, 2005, 2010, 2015):
    if not (ok(g, y) and ok(g, y - 5) and ok(g, 2025)): continue
    f, r = forecast(g, y, 2025 - y), groups(P[g][2025]); s = lambda p, a, b: sum(p[a:b]) / 1e6
    print(f"  {y}: aged 65-84 {s(f,65,85):5.1f} | {s(r,65,85):.1f}    aged 20-64 {s(f,20,65):5.1f} | {s(r,20,65):.1f}    20-64 per person 65-84: {s(f,20,65)/s(f,65,85):.2f} | {s(r,20,65)/s(r,65,85):.2f}")
f = {h: forecast(g, 2025, h) for h in (10, 20, 30)}; r = groups(P[g][2025]); s = lambda p, a, b: sum(p[a:b]) / 1e6
print(f"  now 2025: 20-64 {s(r,20,65):.1f}, 65-84 {s(r,65,85):.1f}, ratio {s(r,20,65)/s(r,65,85):.2f}; same rule for " + "; ".join(f"{2025+h}: 20-64 {s(p,20,65):.1f}, 65-84 {s(p,65,85):.1f}, ratio {s(p,20,65)/s(p,65,85):.2f}" for h, p in f.items()))
