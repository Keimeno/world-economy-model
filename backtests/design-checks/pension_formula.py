"""First try of the pension test: does the law's formula give the yearly rise of the German pension value, if it is fed with the real figures?
Here with two inputs only, average pay and the contribution rate, and the rule "never a cut". Left out: the ageing factor, the catching-up
after skipped cuts, the 48% floor, and the difference between East and West. The figures come from the neighbouring Zenarios project.
Usage: python3 pension_formula.py"""
import json, os, statistics as st
d = json.load(open(os.path.expanduser("~/Code/tests/zenarios-web/src/lib/rente-rendite/data.json")))
RATE = {int(k): v for k, v in d["contributionRate"].items()}; VALUE = {int(x["from"][:4]): x["eur"] for x in d["pensionValues"]}
SAVING = {2005: 1.5, 2006: 2, 2007: 2, 2008: 2, 2009: 2.5, 2010: 3, 2011: 3.5}  # share for private saving in the formula, section 255e SGB VI; 4 since 2012
saving = lambda y: {2002: .5, 2003: .5, 2004: 1}.get(y, SAVING.get(y, 4)); value = lambda y: VALUE[max(q for q in VALUE if q <= y)]
for name, pay2025 in (("provisional pay for 2025", d["averageEarnings"]["2025"]), ("final pay for 2025", 49147)):
    PAY = {int(k): v for k, v in d["averageEarnings"].items()}; PAY[2025] = pay2025; level, miss = value(2004), []
    print(f"\n{name} ({pay2025}): year, calculated, came")
    for t in range(2005, 2027):
        f = max(1, PAY[t-1] / PAY[t-2] * (100 - saving(t-1) - RATE[t-1]) / (100 - saving(t-2) - RATE[t-2])); real = value(t) / value(t-1); level *= f; miss.append(abs(100 * (f - real)))
        if pay2025 == 49147 or t == 2026: print(f"  {t}  {100*(f-1):5.2f}%  {100*(real-1):5.2f}%")
    print(f"  average miss {st.fmean(miss):.2f} points a year, level after {len(miss)} years {100*(level/value(2026)-1):+.1f}%")
