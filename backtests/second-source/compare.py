"""Are the inputs of our backtests right? Compares them with the World Bank's figures of today, and repeats the main results with the
World Bank as "what came". Needs the IMF files (imf-forecasts/fetch.py). World Bank data (CC BY 4.0) is read once into data/.
Usage: python3 compare.py"""
import json, os, statistics as st, subprocess, collections
HERE = os.path.dirname(os.path.abspath(__file__)); R, W = os.path.dirname(HERE), HERE + "/data"; os.makedirs(W, exist_ok=True)
for i in ("NY.GDP.MKTP.KD.ZG", "FP.CPI.TOTL.ZG", "SP.POP.0014.TO", "SP.POP.1564.TO"):
    if not os.path.exists(f"{W}/{i}.json"): subprocess.run(["curl", "-sf", "-m", "55", f"https://api.worldbank.org/v2/country/all/indicator/{i}?format=json&date=1990:2025&per_page=20000", "-o", f"{W}/{i}.json"], check=True)
f = R + "/imf-forecasts/accuracy.py"; g = {"__file__": f}; exec(open(f).read().split("groups = {")[0], g)
ADV, ed, settled = g["ADV"], g["ed"], g["actual"]
def wb(i): return {(x["countryiso3code"], int(x["date"])): x["value"] for x in json.load(open(f"{W}/{i}.json"))[1] if x["value"] is not None and x["countryiso3code"]}
G, C = wb("NY.GDP.MKTP.KD.ZG"), wb("FP.CPI.TOTL.ZG")
def compare(name, pairs):
    d = sorted(((abs(b - a), c, t, a, b) for c, t, a, b in pairs), reverse=True); e = [x[0] for x in d]
    print(f"{name}: n={len(e)}  average gap {st.fmean(e):.2f}  middle {st.median(e):.2f}  over 0.5: {100*sum(x>.5 for x in e)/len(e):.0f}%  over 1: {100*sum(x>1 for x in e)/len(e):.0f}%   largest: " + ", ".join(f"{c} {t} {a:.1f}/{b:.1f}" for _, c, t, a, b in d[:6]))
for name, i, B in (("growth, IMF settled (t+2) / World Bank today", "NGDP_RPCH", G), ("inflation, IMF settled / World Bank today", "PCPIPCH", C)):
    compare(name, [(c, t, settled(i, c, t), B[c, t]) for c in ADV for t in range(2008, 2024) if (c, t) in B and settled(i, c, t) is not None])
first = lambda i, c, t: ed(f"{t+1}-04", i).get(c, {}).get(str(t))
compare("growth, first published (t+1) / World Bank today", [(c, t, first("NGDP_RPCH", c, t), G[c, t]) for c in ADV for t in range(2008, 2024) if (c, t) in G and first("NGDP_RPCH", c, t) is not None])
print("Germany growth first / settled / today:", "  ".join(f"{t}: {first('NGDP_RPCH','DEU',t):.1f}/{settled('NGDP_RPCH','DEU',t):.1f}/{G['DEU',t]:.1f}" for t in range(2018, 2024)))
print("\nDoes the conclusion hold with the other source as 'what came'?  average miss of IMF | last year | ten-year average | better than best rule")
for name, i, B in (("growth", "NGDP_RPCH", G), ("inflation", "PCPIPCH", C)):
    for h in (0, 1, 2, 5):
        out = []
        for lab, fn in (("IMF settled", settled), ("World Bank", lambda i, c, t, B=B: B.get((c, t)))):
            g["actual"] = lambda i, c, t, fn=fn, B=B: fn(i, c, t) if (c, t) in B and settled(i, c, t) is not None else None
            r = [x for x in g["rows"](i, h) if x[0] in ADV]; l = g["line"](r); out.append(f"{lab} n={l['n']} {l['imf']:.2f} | {l['last']:.2f} | {l['average']:.2f} | {100*(1-l['imf']/min(l['last'], l['average'])):+.0f}%")
        print(f"  {name:9} {h}y ahead   " + "      ".join(out))
g["actual"] = settled
for lab, fn in (("IMF settled", settled), ("World Bank", lambda i, c, t: G.get((c, t)))):
    hit = n = 0
    for t in range(2009, 2024):
        for c, s in ed(f"{t-1}-04", "NGDP_RPCH").items():
            if c in ADV and s.get(str(t)) is not None and fn("NGDP_RPCH", c, t) is not None and (c, t) in G and fn("NGDP_RPCH", c, t) < 0: n += 1; hit += s[str(t)] < 0
    print(f"  recessions seen the April before, {lab}: {hit} of {n}")
# population
src = open(R + "/population/cohort.py").read().split("TOP = 84")[0]; p = {"__file__": R + "/population/cohort.py"}; exec(src, p); P = p["P"]
iso = {x["country"]["id"]: x["countryiso3code"] for x in json.load(open(f"{W}/SP.POP.0014.TO.json"))[1]}; iso["EL"], iso["UK"] = "GRC", "GBR"
print()
for name, i, a, b in (("children 0 to 14", "SP.POP.0014.TO", 0, 15), ("people 15 to 64", "SP.POP.1564.TO", 15, 65)):
    B, pairs = wb(i), []
    for geo, ys in P.items():
        c = iso.get("DE" if geo == "DE_TOT" else geo)
        if not c or (geo == "DE" and "DE_TOT" in P): continue
        for y in range(1990, 2025):
            if all(all(k in ys.get(q, {}) for k in range(a, b)) for q in (y, y + 1)) and (c, y) in B:
                e = sum(ys[y][k] + ys[y + 1][k] for k in range(a, b)) / 2
                if e > 0: pairs.append((abs(100 * (B[c, y] / e - 1)), c, y, e / 1e6, B[c, y] / 1e6))
    pairs.sort(reverse=True); e = [x[0] for x in pairs]
    print(f"{name}, Eurostat / World Bank: n={len(e)} from {len({x[1] for x in pairs})} countries  average gap {st.fmean(e):.2f}%  middle {st.median(e):.2f}%  over 2%: {100*sum(x>2 for x in e)/len(e):.0f}%  over 5%: {100*sum(x>5 for x in e)/len(e):.1f}%   largest: " + ", ".join(f"{c} {y} {x:.2f}/{z:.2f}M" for _, c, y, x, z in pairs[:5]))
    by = collections.defaultdict(list); [by[x[1]].append(x[0]) for x in pairs]; print("   countries furthest apart: " + ", ".join(f"{c} {st.fmean(v):.1f}%" for c, v in sorted(by.items(), key=lambda q: -st.fmean(q[1]))[:8]) + f"   Germany {st.fmean(by['DEU']):.2f}%")
