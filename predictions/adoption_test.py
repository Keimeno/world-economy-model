"""Which simple rule predicts how fast firms take up AI? Tested on what is already known, then used for the next year.
Rules for next year's share of firms:  same = no change; points = last year's gain again; curve = last year's step on an S-curve again.
Test 1: about 30 countries, 2023 and 2024 known, 2025 predicted.   Test 2: 2024 and 2025 known, 2026 predicted, for the
countries whose 2026 figure is in Eurostat's news item of December 2026 (the full table is not out yet).
Usage: python3 adoption_test.py"""
import json, math, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); U = json.load(open(f"{HERE}/data/use.json"))
lg = lambda p: math.log(p / (100 - p)); inv = lambda x: 100 / (1 + math.exp(-x))
RULES = {"same": lambda a, b: b, "points": lambda a, b: b + (b - a), "curve": lambda a, b: inv(2 * lg(b) - lg(a)),
         "middle of points and curve": lambda a, b: (b + (b - a) + inv(2 * lg(b) - lg(a))) / 2}
NAMES = {"EU27_2020": "EU", "DE": "Germany"}
ai = U["firms: AI"]
def score(cases, title):
    print(f"\n{title} ({len(cases)} places)")
    for r, f in RULES.items():
        e = [f(a, b) - c for _, a, b, c in cases]; m = sorted(map(abs, e))
        print(f"  {r:28} average miss {st.fmean(m):5.1f} points | 80% within {m[min(len(m)-1, int(.8*len(m)))]:5.1f} | leans {st.fmean(e):+5.1f}")
t1 = [(g, s["2023"], s["2024"], s["2025"]) for g, s in ai.items() if all(y in s for y in ("2023", "2024", "2025")) and len(g) == 2]
score(t1, "Test 1: 2025 from 2023 and 2024")
# 2026, from the news item (see research/ai-jobs/ai-use-eu-firms.md); Austria and Czechia are given there as the gain in points
P26 = {"EU27_2020": 32.5, "DK": 58.8, "NL": 58.8, "FI": 55.1, "BE": 50.3, "DE": 37.0, "PL": 17.5, "HU": 17.5, "BG": 17.2, "RO": 12.0, "AT": ai["AT"]["2025"] + 18.2, "CZ": ai["CZ"]["2025"] + 17.8}
t2 = [(g, ai[g]["2024"], ai[g]["2025"], v) for g, v in P26.items()]
score(t2, "Test 2: 2026 from 2024 and 2025 (news item: fastest and slowest countries, so harder than average)")
print("  EU alone: " + ", ".join(f"{r} {f(13.48, 19.95):.1f}" for r, f in RULES.items()) + " | came 32.5")
# Speed of the S-curve step: does it stay, speed up or slow down?
steps = [(g, lg(b) - lg(a), lg(c) - lg(b)) for g, a, b, c in t1]
print(f"\nStep on the S-curve per year, middle country: 2023-24 {st.median(s for _, s, _ in steps):.2f}, 2024-25 {st.median(s for _, _, s in steps):.2f}, 2025-26 {st.median(lg(c)-lg(b) for _, a, b, c in t2):.2f} (12 places); EU {lg(13.48)-lg(8.06):.2f}, {lg(19.95)-lg(13.48):.2f}, {lg(32.5)-lg(19.95):.2f}")
# Earlier technologies: steps after passing 30% of firms, per year
print("\nEarlier technologies in the EU, step per year on the same scale:")
for k, s in U.items():
    if k.startswith("firms") and "AI" not in k and "EU27_2020" in s:
        y = sorted(s["EU27_2020"]); v = [(int(a), int(b), (lg(s["EU27_2020"][b]) - lg(s["EU27_2020"][a])) / (int(b) - int(a))) for a, b in zip(y, y[1:])]
        print(f"  {k:32} fastest {max(x for *_, x in v):.2f}, typical {st.median(x for *_, x in v):.2f}")
print("\nNext: 2027, by rule")
for g in ("EU27_2020", "DE", "NL", "PL"):
    a, b = ai[g]["2025"], P26[g]; print(f"  {NAMES.get(g, g):8} 2025 {a:.1f}, 2026 {b:.1f} -> " + ", ".join(f"{r} {f(a, b):.1f}" for r, f in RULES.items()))
gp = U["people: generative AI"]; w = U["people: generative AI at work"]
print("\nPeople using generative AI, 2025 -> 2026 -> by rule 2027")
for g in ("EU27_2020", "DE"):
    a, b = gp[g]["2025"], gp[g]["2026"]; print(f"  {NAMES[g]:8} {a:.1f} -> {b:.1f} -> points {RULES['points'](a,b):.1f}, curve {RULES['curve'](a,b):.1f} | at work {w[g]['2025']:.1f} -> {w[g]['2026']:.1f} -> points {RULES['points'](w[g]['2025'],w[g]['2026']):.1f}, curve {RULES['curve'](w[g]['2025'],w[g]['2026']):.1f}")
print("  countries, gain 2025-26 in points:", f"middle {st.median(s['2026']-s['2025'] for g, s in gp.items() if len(g)==2 and '2026' in s and '2025' in s):.1f}", "lowest and highest", sorted(round(s['2026']-s['2025'],1) for g, s in gp.items() if len(g)==2 and '2026' in s and '2025' in s)[::len(gp)-6 or 1][:3])

# A fourth rule, "leaders": places at today's level one year ago show what comes next (their average step on the S-curve,
# weighted by how close their level was).
def leaders(level, pairs, width=0.35):
    w = [(math.exp(-((lg(a) - lg(level)) / width) ** 2 / 2), lg(b) - lg(a)) for a, b in pairs]
    return inv(lg(level) + sum(x * s for x, s in w) / sum(x for x, _ in w)), sum(x for x, _ in w)
print("\nLeaders rule, 2025 from the steps of 2023-24:")
pairs = [(a, b) for _, a, b, _ in t1]; top = max(a for a, _ in pairs)
e = [leaders(b, pairs)[0] - c for _, a, b, c in t1 if b <= top * 1.25]; m = sorted(map(abs, e))
print(f"  {len(e)} places inside the range of the leaders: average miss {st.fmean(m):.1f}, 80% within {m[int(.8*len(m))]:.1f}, leans {st.fmean(e):+.1f}")
pairs25 = [(b, c) for _, a, b, c in t1]
e = [leaders(b, pairs25)[0] - c for g, a, b, c in t2 if b <= 24]; m = sorted(map(abs, e))
print(f"  2026 from the steps of 2024-25, {len(e)} places: average miss {st.fmean(m):.1f}, leans {st.fmean(e):+.1f}; EU {leaders(19.95, pairs25)[0]:.1f}, came 32.5")
p26 = [(b, c) for _, a, b, c in t2]
print("  firms 2027: " + ", ".join(f"{NAMES.get(g, g)} {leaders(P26[g], p26)[0]:.1f}" for g in ("EU27_2020", "DE")))
for nm, s in (("people", gp), ("people at work", w)):
    pr = [(v["2025"], v["2026"]) for g, v in s.items() if len(g) == 2 and "2025" in v and "2026" in v]
    print(f"  {nm} 2027: " + ", ".join(f"{NAMES[g]} {leaders(s[g]['2026'], pr)[0]:.1f} (support {leaders(s[g]['2026'], pr)[1]:.1f} places)" for g in ("EU27_2020", "DE")))
    near = sorted((round(a, 1), round(b, 1), g) for g, v in s.items() if len(g) == 2 and "2025" in v and "2026" in v for a, b in [(v["2025"], v["2026"])] if abs(a - s["EU27_2020"]["2026"]) < 6)
    print("     places at the EU's level a year earlier:", near)
