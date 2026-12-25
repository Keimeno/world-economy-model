"""How far down can job growth be predicted? Europe, 2005-2024, country > large region > region > district.
Data: Eurostat nama_10r_3empers, employed persons by place and six broad sectors (30 countries, about 1,200 districts).
Three questions per level:
  1. How much does job growth vary?                                   (spread)
  2. What is still missed if the country's job growth were known exactly?      (country known)
  3. ... plus the place's own mix of sectors, each growing as in the country?   (country and mix known)
  4. ... plus the place's own past trend of five years, with weights learned on earlier years only
  5. Only the country and the place's own lead or lag of the last year (weight learned on earlier years)
So 2 to 4 are best cases: a real forecast also has to get the country right.
Usage: python3 granularity.py"""
import json, os, math, statistics as st, collections, csv
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, "data"); SEC = ["A", "B-E", "F", "G-J", "K-N", "O-U"]
def load(name):
    d = json.load(open(f"{D}/emp_{name}.json")); ids, size = d["id"], d["size"]
    pos = {k: {v: kk for kk, v in d["dimension"][k]["category"]["index"].items()} for k in ids}
    out = collections.defaultdict(dict)
    for i, v in d["value"].items():
        i, c = int(i), {}
        for k, s in zip(reversed(ids), reversed(size)): c[k] = pos[k][i % s]; i //= s
        out[c["geo"]][int(c["time"])] = v
    return out
tot, sec = load("TOTAL"), {s: load(s) for s in SEC}
def gr(s, t, h):
    a, b = s.get(t), s.get(t + h)
    return 100 * math.log(b / a) / h if a and b and a > 0 and b > 0 else None  # percent a year
places = [g for g in tot if not g.startswith(("EU", "EA")) and "ZZ" not in g and not g.endswith("Z")]
def cases(level, h, countries=None):
    for g in places:
        if len(g) - 2 != level or (countries and g[:2] not in countries): continue
        c = tot.get(g[:2], {})
        for t in range(2005, 2025 - h):
            if h == 1 and t in (2019, 2020): continue               # the pandemic years 2020 and 2021
            a, n, own, cp = gr(tot[g], t, h), gr(c, t, h), gr(tot[g], t - 5, 5), gr(c, t - 5, 5)
            l1, l2 = gr(tot[g], t - 1, 1), gr(c, t - 1, 1)
            if None in (a, n, own, cp, l1, l2) or abs(a) > 40 / h: continue  # over 40%: a border or method change
            last = l1 - l2
            num = den = 0
            for s in SEC:
                w, ns = sec[s].get(g, {}).get(t), gr(sec[s].get(g[:2], {}), t, h)
                if w is None or ns is None: break
                num += w * ns; den += w
            else:
                if den > 0: yield dict(place=g, year=t, actual=a, country=n, mix=num / den, trend=own - cp, last=last)
rms = lambda v: math.sqrt(sum(x * x for x in v) / len(v))
def weights(rows):  # least squares: (actual - country) on (mix - country) and trend
    a11 = a12 = a22 = b1 = b2 = 0.0
    for r in rows:
        x, z, y = r["mix"] - r["country"], r["trend"], r["actual"] - r["country"]
        a11 += x * x; a12 += x * z; a22 += z * z; b1 += x * y; b2 += z * y
    det = a11 * a22 - a12 * a12
    return (b1 * a22 - b2 * a12) / det, (b2 * a11 - b1 * a12) / det
out = []
def report(title, countries=None):
    print("\n" + title)
    print(f'{"":26}{"cases":>8}{"spread":>8}{"country known":>15}{"+ mix":>8}{"+ trend":>9}{"last lead":>11}   share of the differences explained')
    for h in (1, 5):
        for level, name in ((1, "large region (NUTS 1)"), (2, "region (NUTS 2)"), (3, "district (NUTS 3)")):
            r = list(cases(level, h, countries))
            if len(r) < 60: continue
            early, late = [x for x in r if x["year"] + h <= 2014], [x for x in r if x["year"] >= 2014]
            w1, w2 = weights(early)
            m = st.fmean(x["actual"] for x in late); spread = rms([x["actual"] - m for x in late])
            e1 = rms([x["actual"] - x["country"] for x in late]); e2 = rms([x["actual"] - x["mix"] for x in late])
            e3 = rms([x["actual"] - x["country"] - w1 * (x["mix"] - x["country"]) - w2 * x["trend"] for x in late])
            w3 = sum(x["last"] * (x["actual"] - x["country"]) for x in early) / sum(x["last"] ** 2 for x in early)
            e4 = rms([x["actual"] - x["country"] - w3 * x["last"] for x in late])
            s = [100 * (1 - (e / spread) ** 2) for e in (e1, e2, e3, e4)]
            print(f'{h}y {name:23}{len(late):8}{spread:8.2f}{e1:15.2f}{e2:8.2f}{e3:9.2f}{e4:11.2f}   {s[0]:4.0f}% {s[1]:4.0f}% {s[2]:4.0f}% {s[3]:4.0f}%   weights: mix {w1:.2f}, trend {w2:.2f}, last lead {w3:.2f}')
            out.append(dict(area=title.split(":")[0], years=h, level=name, cases=len(late), spread=round(spread, 2), country_known=round(e1, 2), plus_mix=round(e2, 2), plus_trend=round(e3, 2), explained_country=round(s[0]), explained_mix=round(s[1]), explained_all=round(s[2]), explained_last_lead=round(s[3])))
report("All countries: tested on 2014-2024, weights from before")
report("Germany: tested on 2014-2024", {"DE"})
report("France, Italy, Spain, Netherlands, Poland, Austria, Sweden: tested on 2014-2024", {"FR", "IT", "ES", "NL", "PL", "AT", "SE"})
with open(f"{HERE}/granularity.csv", "w", newline="") as f:
    w = csv.DictWriter(f, out[0].keys()); w.writeheader(); w.writerows(out)
# Where are the big misses? Small places.
r = [x for x in cases(3, 1)]
size = lambda x: tot[x["place"]][x["year"]]
r.sort(key=size); k = len(r) // 4
print("\nDistricts by size, one year, what is missed with country and mix known (percent of jobs):")
for i, lab in enumerate(("smallest quarter", "second", "third", "largest quarter")):
    q = r[i * k:(i + 1) * k]; print(f'  {lab:17} median {st.median(size(x) for x in q):6.0f} thousand jobs: typical miss {st.fmean(abs(x["actual"]-x["mix"]) for x in q):.2f}')
