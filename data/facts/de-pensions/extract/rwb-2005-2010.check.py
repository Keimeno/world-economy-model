"""Recalculates every printed factor and pension value of 2005 to 2010 from the printed inputs and compares them to the last printed digit.

python3 -I data/facts/de-pensions/extract/rwb-2005-2010.check.py      reads only figures/rwb-2005-2010.csv; ends with 1 if anything is off

Rounding as in the papers: people to whole thousands, pay to whole euros, factors to four places, pension values to cents (section 121 SGB VI).
"""
import csv
import pathlib
import sys
from decimal import ROUND_HALF_UP, Decimal as D

FILE = pathlib.Path(__file__).resolve().parent.parent / "figures" / "rwb-2005-2010.csv"
ROWS = list(csv.DictReader(FILE.open(encoding="utf-8")))
VALUE = {(r["doc"], r["figure"], r["place"], r["about"], r["variant"]): r["value"] for r in ROWS}
WEST, EAST, ALL = "DE-W", "DE-E", "DE"
YEARS = (2005, 2007, 2008, 2009, 2010)  # 2006 had no regulation and is checked on its own
results, used = [], set()


def get(doc, figure, place, about, variant="actual"):
    key = (doc, figure, place, str(about), variant)
    used.add(key)
    return D(VALUE[key])


def rounded(x, places):
    return x.quantize(D(1).scaleb(-places), ROUND_HALF_UP)


def compare(doc, figure, place, about, ours, variant="actual"):
    """`ours` has to be the printed number, digit by digit."""
    printed = get(doc, figure, place, about, variant)
    results.append((ours == printed, f"{doc}: {figure} {place} {about}{'' if variant == 'actual' else ' ' + variant}: printed {printed}, calculated {ours}"))
    return printed


def people(doc, t):
    """Pensions divided by the standard pension, contributions divided by the contribution on average pay; volumes are in million euros, people in thousands."""
    tables = {"equivalent_pensioners": ("pension_volume", "standard_pension_year"), "equivalent_contributors": ("contribution_volume", "average_contribution")}
    heads = {}
    for figure, (volume, unit) in tables.items():
        parts = [compare(doc, figure, p, t, rounded(get(doc, volume, p, t) * 1000 / get(doc, unit, p, t), 0)) for p in (WEST, EAST)]
        heads[figure] = compare(doc, figure, ALL, t, sum(parts))
    return compare(doc, "pensioners_per_contributor", ALL, t, rounded(heads["equivalent_pensioners"] / heads["equivalent_contributors"], 4))


def rate_factor(share, rate, a, b):
    return (1 - share[b] - rate[b]) / (1 - share[a] - rate[a])


def pay_before(doc, place, y):
    """Pay two years before. In 2005 without the correction by insured pay, in 2008 to 2010 on the figure of the last regulation."""
    if y == 2005:
        return get(doc, "pay_before_last_now", place, 2003)
    then, third = get(doc, "pay_before_last_then", place, y - 2), get(doc, "pay_third_last_then", place, y - 3)
    base = get(doc, "pay_before_last_now", place, 2005) if y == 2007 else then
    insured = get(doc, "insured_pay_before_last", place, y - 2) / get(doc, "insured_pay_third_last", place, y - 3)
    return compare(doc, "pay_before_last_adjusted", place, y - 2, rounded(base * (then / third) / insured, 0))


remarks = []
for y in YEARS:
    doc, a, b, now, before = f"rwb-{y}", y - 2, y - 1, f"{y}-07-01", f"{y - 1}-07-01"
    ratio = {t: people(doc, t) for t in (a, b)}
    share, rate = ({t: get(doc, figure, ALL, t) for t in (a, b)} for figure in ("saving_share", "contribution_rate"))
    raw_ageing = (1 - ratio[b] / ratio[a]) * get(doc, "ageing_weight", ALL, now) + 1
    ageing = compare(doc, "ageing_factor", ALL, now, rounded(raw_ageing, 4))
    rates = compare(doc, "rate_factor", ALL, now, rounded(rate_factor(share, rate, a, b), 4))
    rise_west = None
    for place in (WEST, EAST):
        old, earlier = get(doc, "pension_value", place, before), pay_before(doc, place, y)
        pay = compare(doc, "pay_factor", place, now, rounded(get(doc, "pay_last", place, b) / earlier, 4))
        formula = compare(doc, "pension_value_formula", place, now, rounded(old * pay * rates * ageing, 2))
        exact = rounded(old * get(doc, "pay_last", place, b) / earlier * rate_factor(share, rate, a, b) * raw_ageing, 2)
        if exact != formula:
            remarks.append(f"{doc} {place}: {exact} instead of the printed {formula} if the three factors are not rounded to four places first")
        if (doc, "pension_increase_formula", place, now, "actual") in VALUE:
            compare(doc, "pension_increase_formula", place, now, rounded(formula / old - 1, 4))
        # The guarantees: no cut in 2005 (pay itself did not fall) and in 2010; the East rises at least like the West.
        least = old if place == WEST else rounded(old * (1 + rise_west), 2)
        value = compare(doc, "pension_value", place, now, max(formula, least))
        rise = rounded(value / old - 1, 4)
        if place == EAST and formula < least and rise != rise_west:  # section 255a (2) hands the western percentage on; the paper prints that one
            remarks.append(f"{doc} {place}: the printed rise of {rise_west} is the western one; {old} to {value} euros is {rise}")
            rise = rise_west
        compare(doc, "pension_increase", place, now, rise)
        rise_west = rise if place == WEST else rise_west
        if y >= 2007:
            step = rounded(formula / old, 4) if formula < old else D(1)
            if (doc, "adjustment_factor", place, now, "actual") in VALUE:
                compare(doc, "adjustment_factor", place, now, step)
            compare(doc, "catch_up_factor", place, now, rounded(get(doc, "catch_up_factor", place, before) * step, 4))

# 2006, no regulation: the values stay, and the catch-up factor holds the skipped cuts of 2005 and 2006.
skipped = {}
for place in (WEST, EAST):
    for y in (2005, 2006):
        skipped[place, y] = 1 + get("rwb-2006-report", "pension_increase_formula", place, f"{y}-07-01")
    compare("rwb-2006-report", "pension_increase_formula", place, "2005-07-01",
            rounded(get("rwb-2005", "pension_value_formula", place, "2005-07-01") / get("rwb-2005", "pension_value", place, "2004-07-01") - 1, 4))
    compare("rwb-2006-catch-up", "catch_up_factor", place, "2006-07-01", rounded(skipped[place, 2005] * skipped[place, 2006], 4))
    old, rise = get("rwb-2006", "pension_value", place, "2005-07-01"), get("rwb-2006", "pension_increase", place, "2006-07-01")
    compare("rwb-2006", "pension_value", place, "2006-07-01", old * (1 + rise))
share = {t: get("rwb-2008", "saving_share", ALL, t) for t in (2004, 2005)}
rate = {2004: get("rwb-2005", "contribution_rate", ALL, 2004), 2005: get("rwb-2007", "contribution_rate", ALL, 2005)}
damping = rounded(rate_factor(share, rate, 2004, 2005), 4) * get("rwb-2006-report", "ageing_factor", ALL, "2006-07-01")
compare("rwb-2006-council", "pension_increase_formula", WEST, "2006-07-01", rounded(get("rwb-2006-council", "pay_factor", WEST, "2006-07-01") * damping - 1, 4))

# 2008 without the law of that year: saving share of 2007 at 2.5%, BGBl. I 2004 p. 1798.
old_share, rate = {2006: D("0.020"), 2007: D("0.025")}, {t: get("rwb-2008", "contribution_rate", ALL, t) for t in (2006, 2007)}
old, pay = get("rwb-2008", "pension_value", WEST, "2007-07-01"), get("rwb-2008", "pay_factor", WEST, "2008-07-01")
value = rounded(old * pay * rounded(rate_factor(old_share, rate, 2006, 2007), 4) * get("rwb-2008", "ageing_factor", ALL, "2008-07-01"), 2)
compare("rwb-2008", "pension_value", WEST, "2008-07-01", value, "old-law")
compare("rwb-2008", "pension_increase", WEST, "2008-07-01", rounded(value / old - 1, 4), "old-law")

# Reading errors: the standard pension is 45 points at the values of both halves of the year; the western contribution belongs to an average pay in whole euros.
VALUES = {(p, y): D(VALUE[f"rwb-{y}", "pension_value", p, f"{y}-07-01", "actual"]) for p in (WEST, EAST) for y in range(2005, 2011)}
VALUES |= {(p, 2004): get("rwb-2005", "pension_value", p, "2004-07-01") for p in (WEST, EAST)}
for r in ROWS:
    t = int(r["about"][:4])
    if r["figure"] == "standard_pension_year" and t >= 2005:
        compare(r["doc"], r["figure"], r["place"], t, 45 * 6 * (VALUES[r["place"], t - 1] + VALUES[r["place"], t]))
    if r["figure"] == "average_contribution" and r["place"] == WEST:
        rate = get(r["doc"], "contribution_rate", ALL, t)
        compare(r["doc"], r["figure"], WEST, t, rounded(rounded(D(r["value"]) / rate, 0) * rate, 2))

    if r["figure"] == "rise_cost_first_year":  # July to December is half a year; printed in millions, in 2007 in ten millions
        half = get(r["doc"], "rise_cost_full_year", r["place"], t + 1) / 2
        results.append((abs(D(r["value"]) - half) <= 1, f"{r['doc']}: cost of the first year {r['value']} is not half of a full year, {half}"))
        used.add((r["doc"], r["figure"], r["place"], r["about"], r["variant"]))

# From 2008 on the law takes the figures of the regulation before, so the same quantity of the same year must not change from paper to paper.
# Only pay in 2004 may: rwb-2007 uses the data of early 2007 and no longer counts people in one-euro jobs.
SAME = {name: "pay" for name in ("pay_last", "pay_before_last_now", "pay_before_last_then", "pay_third_last_then")}
SAME |= {"insured_pay_before_last": "insured pay", "insured_pay_third_last": "insured pay"}
places = {}
for (doc, figure, place, about, variant), v in VALUE.items():
    if variant == "actual" and not figure.startswith("pension_increase_formula"):
        places.setdefault((SAME.get(figure, figure), place, about), []).append((doc, D(v)))
twice = {k: v for k, v in places.items() if len({doc for doc, _ in v}) > 1}
changed = {k: v for k, v in twice.items() if len({x for _, x in v}) > 1}
for (figure, place, about), v in changed.items():
    results.append((figure == "pay" and about == "2004", f"{figure} {place} {about} differs between papers: " + ", ".join(f"{x} in {doc}" for doc, x in v)))

good, bad = [t for ok, t in results if ok], [t for ok, t in results if not ok]
print(f"{len(good)} of {len(results)} printed results come out to the last digit; {len(used)} of {len(ROWS)} rows used")
for remark in remarks:
    print("remark:", remark)
print(f"{len(twice)} figures stand in more than one paper, {len(changed)} of them differ")
for (figure, place, about), v in changed.items():
    print(f"  {figure} {place} {about}: " + ", ".join(f"{x} in {doc}" for doc, x in v))
print("2006, pay factor that a cut of 0.65% (East 0.30%) would need, not printed anywhere:", *(rounded(skipped[p, 2006] / damping, 4) for p in (WEST, EAST)))
print("not used by any check:", ", ".join(sorted({f"{k[1]} ({k[0]})" for k in VALUE if k not in used})) or "none")
for t in bad:
    print("OFF ", t)
sys.exit(1 if bad else 0)
