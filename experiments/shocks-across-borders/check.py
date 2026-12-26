"""Compares the exposures with a second source. No outcome is read. Usage: python3 check.py"""
import csv, os, re, statistics as st
import xlsx
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "data")
rows = lambda f: list(csv.DictReader(open(f, encoding="utf-8")))
exp = {r["place"]: r for r in rows(f"{H}/exposures.csv")}
iso = {m[1]: m[2] for m in re.finditer(r"^(\d{4})\s*\|[^|]*\|\s*([A-Z]{2})\s*$", open(f"{D}/raw/schedule-c.txt", encoding="latin-1").read(), re.M)}
sheet = list(xlsx.sheets(f"{D}/raw/country.xlsx"))[0]; book = [r for _, r in xlsx.read(f"{D}/raw/country.xlsx", sheet)]; head = {v: k for k,
    v in book[0].items()}
us = {(iso.get(r.get(head["CTY_CODE"])), r.get(head["year"])): float(r.get(head["IYR"], 0) or 0) for r in book[1:]}
for y in (2000, 2007, 2024):
    q = sorted((float(r["goods_to_us_1000_usd"]) / 1000 / us[r["place"], str(y)], r["place"]) for r in rows(f"{D}/goods-to-us.csv")
               if r["year"] == str(y) and r["place"] in exp and us.get((r["place"], str(y)), 0) > 100)
    print(f"{y}: goods to the US, CEPII against what US customs counted (over 100 million dollars):",
          f"{len(q)} countries, median {st.median(x for x, _ in q):.2f},",
          f"within a quarter {sum(0.75 <= x <= 1.25 for x, _ in q)}, lowest {[(p, round(x, 2)) for x, p in q[:5]]},",
          f"highest {[(p, round(x, 2)) for x, p in q[-5:]]}")
def alike(pairs):
    rank = lambda v: {i: n for n, i in enumerate(sorted(range(len(v)), key=v.__getitem__))}
    a, b = rank([x for x, _ in pairs]), rank([y for _, y in pairs]); return st.correlation([a[i] for i in range(len(pairs))], [b[i] for i in range(len(pairs))])
t = [(float(r["rise_duties_collected"]), float(r["rise_by_law"])) for r in rows(f"{D}/tariff-law-check.csv") if r["place"] in exp]
print(f"rise of the US tariff, duties collected against the law (CEPII): {len(t)} countries,",
      f"median {st.median(a for a, _ in t):.1f} against {st.median(b for _, b in t):.1f} points, rank correlation {alike(t):.2f}")
for c in ("eurostat", "trade_table"):
    e = [(float(r["iea"]), float(r[c])) for r in rows(f"{D}/energy-check.csv") if r[c]]
    print(f"Russian energy, IEA against {c}: {len(e)} countries, median gap {st.median(abs(a - b) for a, b in e):.1f} points, rank correlation {alike(e):.2f}")
d = rows(f"{D}/us-duties.csv"); y = lambda n, a, b: 100 * sum(int(r[a]) for r in d if r["year"] == n and r["place"]) / sum(int(r[b]) for r in d
    if r["year"] == n and r["place"])
print(f"all countries together: {y('2024', 'duty_year_to_date_usd', 'imports_year_to_date_usd'):.2f}% in 2024,",
      f"{y('2025', 'duty_month_usd', 'imports_month_usd'):.2f}% in August 2025")
