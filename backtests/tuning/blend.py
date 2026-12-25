"""How much does tuning bring? Forecasts for growth, inflation and unemployment are mixed from three parts: the IMF, last
year's value and the ten-year average. The mix is tuned on the April editions 2008 to 2014 and then used, unchanged, on 2015
to 2022. If tuning finds something real, the tuned mix also wins in the second period.
Usage: python3 blend.py"""
import importlib.util, io, os, contextlib, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); spec = importlib.util.spec_from_file_location("acc", f"{HERE}/../imf-forecasts/accuracy.py"); acc = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()): spec.loader.exec_module(acc)
grid = [(a / 10, b / 10, 1 - a / 10 - b / 10) for a in range(11) for b in range(11 - a)]
miss = lambda rows, w: st.fmean(abs(w[0] * f + w[1] * l + w[2] * m - a) for _, _, f, l, m, a in rows)
print("average miss in points, 36 advanced economies: IMF alone | plain third of each | tuned on the first period (weights IMF, last year, average)")
for i, name in list(acc.NAMES.items())[:3]:
    for h in (1, 2):
        r = [x for x in acc.rows(i, h) if x[0] in acc.ADV]; early, late = [x for x in r if x[1] - h <= 2014], [x for x in r if x[1] - h >= 2015]
        best = min(grid, key=lambda w: miss(early, w)); third = (1 / 3,) * 3; hind = min(grid, key=lambda w: miss(late, w))
        print(f"  {name:13} {h}y ahead   first period {miss(early,(1,0,0)):.2f} | {miss(early,third):.2f} | {miss(early,best):.2f} {tuple(round(x,1) for x in best)}   ->  second period {miss(late,(1,0,0)):.2f} | {miss(late,third):.2f} | {miss(late,best):.2f}   (best possible with hindsight {miss(late,hind):.2f})")
