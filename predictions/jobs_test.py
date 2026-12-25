"""Can jobs by occupation in the EU be predicted two years ahead, and did office jobs change course after 2022?
Eurostat labour force survey, ages 15 to 74, 40 occupation groups. The survey changed in 2021, so no step may cross 2020-21.
Usage: python3 jobs_test.py"""
import json, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(f"{HERE}/data/jobs.json"))
NAMES = {"OC41": "general office clerks and typists", "OC42": "customer service clerks", "OC43": "accounts and stock clerks", "OC44": "other office support", "OC24": "business and administration professionals",
         "OC25": "IT professionals", "OC26": "lawyers, writers, social scientists", "OC33": "business associates", "OC35": "IT technicians", "OC53": "care workers", "OC52": "sales workers", "TOTAL": "all jobs"}
OCC = [k for k in J if k.startswith("OC") and len(k) == 4 and not k.startswith("OC0") and k not in ("OC63", "OC95")]
g = lambda s, a, b: (s[str(b)] / s[str(a)]) ** (1 / (b - a)) - 1
def rules(s, all_, t):
    now = s[str(t)]; r = g(s, t - 3, t); tot = g(all_, t - 3, t)
    return {"no change": now, "like all jobs": now * (1 + tot) ** 2, "own last three years": now * (1 + r) ** 2, "half own, half all jobs": now * (1 + (r + tot) / 2) ** 2}
def test(geos, origins, label):
    miss = {}
    for geo in geos:
        for k in OCC:
            s, a = J[k].get(geo, {}), J["TOTAL"].get(geo, {})
            for t in origins:
                if all(str(y) in s and str(y) in a and s[str(y)] > 20 for y in (t - 3, t, t + 2)):
                    for r, v in rules(s, a, t).items(): miss.setdefault(r, []).append(100 * (v / s[str(t + 2)] - 1))
    print(f"\n{label}")
    for r, e in miss.items(): m = sorted(map(abs, e)); print(f"  {r:26} n={len(m):5}  average miss {st.fmean(m):4.1f}% | 80% within {m[int(.8*len(m))]:4.1f}%")
    return miss
C = [c for c in J["TOTAL"] if len(c) == 2]
eu = test(["EU27_2020"], (2014, 2015, 2016, 2017), "EU, two years ahead, forecasts made 2014 to 2017"); test(C, (2014, 2015, 2016, 2017), "Single countries, same years")
print("\nEU, thousand jobs and yearly growth: 2013-19, 2022-25")
for geo in ("EU27_2020", "DE"):
    print(geo)
    for k, n in NAMES.items():
        s = J[k].get(geo, {})
        if all(str(y) in s for y in (2013, 2019, 2022, 2025)): print(f"  {n:42} " + " ".join(f"{s.get(str(y), 0):8.0f}" for y in (2019, 2021, 2022, 2023, 2024, 2025)) + f"   {100*g(s,2013,2019):+5.1f}% {100*g(s,2022,2025):+5.1f}%")
s80 = {r: sorted(map(abs, e))[int(.8 * len(e))] for r, e in eu.items()}
print("\n2027 from 2025, EU, thousand jobs (80% range from the test):")
for k in ("OC41", "OC42", "OC25", "OC24", "OC53", "TOTAL"):
    v = rules(J[k]["EU27_2020"], J["TOTAL"]["EU27_2020"], 2025); best = "half own, half all jobs"
    print(f"  {NAMES[k]:42} 2025 {J[k]['EU27_2020']['2025']:.0f} -> " + ", ".join(f"{r} {x:.0f}" for r, x in v.items()) + f" | {best}: {v[best]*(1-s80[best]/100):.0f} to {v[best]*(1+s80[best]/100):.0f}")
