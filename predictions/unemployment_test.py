"""How far does unemployment move in two years, and do young people fall behind? Rule: no change. Eurostat une_rt_a, yearly.
Usage: python3 unemployment_test.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = f"{HERE}/data"
def read(g, a):
    d = json.load(open(f"{D}/une_{g}_{a}.json")); t = {i: y for y, i in d["dimension"]["time"]["category"]["index"].items()}
    return {int(t[int(i)]): v for i, v in d["value"].items()}
def spread(s, h, lo=2000): m = sorted(abs(s[y + h] - s[y]) for y in s if y >= lo and y + h in s); return len(m), m[int(.8 * len(m))], m[-1]
for g in ("EU27_2020", "DE"):
    al, yo, ad = (read(g, a) for a in ("Y15-74", "Y15-24", "Y25-74")); ratio = {y: yo[y] / ad[y] for y in yo if y in ad}
    last = max(al); print(f"{g}: unemployment {({y: al[y] for y in sorted(al)[-6:]})}\n   young (15-24) {({y: yo[y] for y in sorted(yo)[-6:]})}\n   young against 25-74, ratio {({y: round(ratio[y], 2) for y in sorted(ratio)[-8:]})}, lowest and highest since {min(ratio)} {min(ratio.values()):.2f} {max(ratio.values()):.2f}")
    n, s, w = spread(al, 2); print(f"   two years on from {last}: {al[last]:.1f} -> {al[last]:.1f}, 80% within {s:.1f} points (n={n}, largest move {w:.1f})")
    n, s, w = spread(ratio, 2); print(f"   ratio two years on: {ratio[last]:.2f}, 80% within {s:.2f} (largest move {w:.2f})")
