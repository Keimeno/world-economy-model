"""The same check for the world and for groups of countries: are bigger units easier? Usage: python3 world.py"""
import json, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, "data-world")
load = lambda e: json.load(open(f"{D}/{e}.json"))
names = sorted(load("2019-04")); print("groups:", "; ".join(names))
def get(d, *want):
    for k in d:
        if k.lower() in want: return d[k]
    return {}
for label, want in (("World", ("world",)), ("Advanced economies", ("advanced economies",)), ("Euro area", ("euro area",)), ("Emerging and developing", ("emerging market and developing economies", "emerging and developing economies"))):
    for h in (0, 1, 2, 5):
        e, a, l = [], [], []
        for y in range(2008, 2024):
            t = y + h
            if t > 2023: continue
            s, o = get(load(f"{y}-04"), *want), get(load(f"{t+2}-04"), *want)
            f, act, past = s.get(str(t)), o.get(str(t)), [s.get(str(k)) for k in range(y - 10, y)]
            if f is None or act is None or None in past: continue
            e.append(abs(f - act)); a.append(abs(st.fmean(past) - act)); l.append(abs(past[-1] - act))
        if e: print(f"{label:24} {h}y ahead n={len(e):3}  IMF {st.fmean(e):.2f} | ten-year average {st.fmean(a):.2f} | last year {st.fmean(l):.2f}")
