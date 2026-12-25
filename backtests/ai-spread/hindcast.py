"""Could the spread of AI until now have been predicted? Standing at an earlier date, with only the figures of that date.
Share of firms with 10 or more staff using AI (Eurostat). 2026 for the 12 places in the news item of December 2026.
Usage: python3 hindcast.py"""
import json, math, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); ai = json.load(open(f"{HERE}/../../predictions/data/use.json"))["firms: AI"]
lg = lambda p: math.log(p / (100 - p)); inv = lambda x: 100 / (1 + math.exp(-x))
P26 = {"EU27_2020": 32.5, "DK": 58.8, "NL": 58.8, "FI": 55.1, "BE": 50.3, "DE": 37.0, "PL": 17.5, "HU": 17.5, "BG": 17.2, "RO": 12.0, "AT": ai["AT"]["2025"] + 18.2, "CZ": ai["CZ"]["2025"] + 17.8}
points = lambda a, b, gap, h: b + (b - a) / gap * h; curve = lambda a, b, gap, h: inv(lg(b) + (lg(b) - lg(a)) / gap * h)
def test(title, y0, y1, h, truth):
    gap = int(y1) - int(y0); print(f"\n{title}")
    for r, f in (("no change", lambda a, b, g, h: b), ("same gain every year", points), ("same step on the S-curve", curve)):
        e = [f(s[y0], s[y1], gap, h) - truth[g] for g, s in ai.items() if y0 in s and y1 in s and g in truth]; eu = ai["EU27_2020"]
        print(f"  {r:26} EU {f(eu[y0], eu[y1], gap, h):5.1f}% | came {truth['EU27_2020']:.1f}%   {len(e):3} places: average miss {st.fmean(map(abs, e)):4.1f} points, leans {st.fmean(e):+5.1f}")
now = lambda y: {g: s[y] for g, s in ai.items() if y in s}
test("Standing at the end of 2023 (figures of 2021 and 2023), looking at 2025", "2021", "2023", 2, now("2025"))
test("Standing at the end of 2023, looking at 2026", "2021", "2023", 3, P26)
test("Standing at the end of 2024 (figures of 2023 and 2024), looking at 2025", "2023", "2024", 1, now("2025"))
test("Standing at the end of 2024, looking at 2026", "2023", "2024", 2, P26)
test("Standing at the end of 2025 (figures of 2024 and 2025), looking at 2026", "2024", "2025", 1, P26)
