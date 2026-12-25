"""Can a one-line model reproduce what the Dutch planning bureau's full model says about ten party programmes?
Source: CPB, Keuzes in Kaart 2027-2030 (October 2025), tables 1.4.2, 1.4.3, 1.4.6 and 1.4.8. Percent a year, 2027-2030.
Each party is predicted by a line fitted on the other nine (leave one out), so nobody is scored on their own figures.
Usage: python3 one_line_model.py"""
import statistics as st, math
PARTIES = ["GL-PvdA", "VVD", "NSC", "D66", "BBB", "CDA", "SGP", "CU", "Volt", "JA21"]
BASE = dict(gdp=1.3, spending=1.7, consumption=1.1, investment=2.2, inflation=2.2, jobs=0.3, unemployment=4.4, houses=2.7, poorest=0.6, richest=0.8, median=0.6)
T = dict(
    gdp=[1.6, 1.3, 1.4, 1.6, 1.4, 1.3, 1.3, 1.3, 1.1, 1.2],
    spending=[2.6, 1.2, 2.0, 2.3, 1.9, 1.5, 1.2, 1.7, 1.4, 0.5],
    consumption=[1.1, 1.3, 1.1, 1.1, 1.1, 1.0, 1.3, 0.9, 0.9, 1.7],
    investment=[2.7, 2.6, 2.6, 2.9, 2.2, 2.4, 2.4, 2.6, 1.6, 2.1],
    inflation=[2.4, 2.1, 2.4, 2.4, 2.2, 2.3, 2.3, 2.4, 2.8, 2.1],
    jobs=[0.4, 0.3, 0.2, 0.6, 0.3, 0.3, 0.3, 0.3, 0.4, 0.2],
    unemployment=[3.2, 4.7, 4.0, 3.8, 4.2, 4.6, 4.2, 3.8, 3.4, 4.4],
    houses=[2.3, 2.7, 2.7, 1.4, 2.8, 1.7, 2.7, 0.5, -2.1, 3.6],
    median=[2.3, 0.8, 1.2, 1.1, 0.6, 0.6, 0.6, 1.6, 1.6, 1.1],
    poorest=[3.5, 0.6, 1.4, 0.9, 0.6, 0.6, 0.8, 1.4, 1.9, 2.7],
    richest=[0.5, 0.8, 0.9, 0.8, 0.8, 0.9, 0.6, 1.4, 1.3, 1.3])
def fit(x, y):
    mx, my = st.fmean(x), st.fmean(y); b = sum((p - mx) * (q - my) for p, q in zip(x, y)) / sum((p - mx) ** 2 for p in x)
    return my - b * mx, b
def r(x, y):
    mx, my = st.fmean(x), st.fmean(y)
    return sum((p - mx) * (q - my) for p, q in zip(x, y)) / math.sqrt(sum((p - mx) ** 2 for p in x) * sum((q - my) ** 2 for q in y))
print("How far apart are the ten programmes? (baseline, lowest, highest)")
for k, v in T.items(): print(f"  {k:13} {BASE[k]:5.1f}   {min(v):5.1f} to {max(v):4.1f}")
print("\nGrowth predicted from one number, the change in public spending:")
miss, none = [], []
for i, p in enumerate(PARTIES):
    x = [v for j, v in enumerate(T["spending"]) if j != i]; y = [v for j, v in enumerate(T["gdp"]) if j != i]
    a, b = fit(x, y); g = a + b * T["spending"][i]; miss.append(abs(g - T["gdp"][i])); none.append(abs(BASE["gdp"] - T["gdp"][i]))
    print(f"  {p:8} CPB {T['gdp'][i]:.1f}   one line {g:.2f}")
print(f"  average miss {st.fmean(miss):.2f} points; saying 'no effect' misses by {st.fmean(none):.2f}; correlation {r(T['spending'], T['gdp']):.2f}")
a, b = fit(T["spending"], T["gdp"]); print(f"  one point more public spending growth goes with {b:.2f} points more growth")
