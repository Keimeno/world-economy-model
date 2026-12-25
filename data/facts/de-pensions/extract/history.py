"""Results of the German general pension insurance, 2000 to 2025: what the scripts for the single reports and regulations do not have.

    python3 -I data/facts/de-pensions/extract/history.py

Writes figures/history.csv, documents/history.csv and names-history.csv. The accounts of 2002 to 2025 already stand under the report that printed them
(figures/rvb-*.csv). This adds 2000 to 2002 as first printed, long series that later papers restated, and one month of own spending.
history.check.mjs checks the whole period across all files.
"""
import csv
import hashlib
import json
import re
import subprocess
from decimal import Decimal as D
from pathlib import Path

HERE = Path(__file__).resolve().parent
FACTS = HERE.parent
ROOT = FACTS.parents[2]
KEPT = ROOT / "data/raw/sources"
YEARS = range(2000, 2026)
DM = D("1.95583")
ENTERED = "2026-12-25"
BTD = "https://dserver.bundestag.de/btd/"
BAS = "https://www.bundesamtsozialesicherung.de/fileadmin/redaktion/Rentenversicherung/"
LAW = "https://www.gesetze-im-internet.de/sgb_6/"
THEN, SINCE = "as published then", "revised since"
TYPED = "accounts of 2000 to 2002 typed from the page text and checked by sums"
CONTRIBUTIONS = {2022: ("2023-01-17", "20230117_Beitragseinnahmen.pdf"), 2023: ("2024-01-16", "20240116Beitragseinnahmen_.pdf"),
                 2024: ("2025-01-17", "20250117Beitragseinnahmen_.pdf"), 2025: ("2026-01-19", "20260119Beitragseinnahmen_.pdf")}
DOCS = {
    "rvb-2003": (f"Pension report 2003 (Rentenversicherungsbericht), Bundestag paper 15/2144; {TYPED}", "2003-12-04", f"{BTD}15/021/1502144.pdf", THEN),
    "btd-21-8020": ("Answer of the government, Bundestag paper 21/8020, table on the pension level by Deutsche Rentenversicherung", "2026-09-14",
                    f"{BTD}21/080/2108020.pdf", SINCE),
    "bas-reserve-2026": ("Reserve since 1992, Bundesamt für Soziale Sicherung, 1 August 2026", "2026-08-01", f"{BAS}Finanzierung/20260715_Nachhaltigkeitsruecklage.pdf", SINCE),
    "bas-subsidies-2026": ("Federal subsidies since 1992, Bundesamt für Soziale Sicherung, 1 August 2026", "2026-08-01", f"{BAS}Finanzierung/20260715_Bundeszuschuesse.pdf", SINCE),
    "bas-rates-2022": ("Contribution rates since 1957, Bundesamt für Soziale Sicherung", "2022-05-30", f"{BAS}20220530Beitragssatz.pdf", SINCE),
    "own-spending-calculated": ("Our own calculation by section 158 (1) SGB VI from the accounts in the pension reports and from bas-subsidies-2026; not printed anywhere", ENTERED,
                                f"{LAW}__158.html", "unknown"),
} | {f"bas-contributions-{y}": (f"Contributions by month {y - 1} and {y}, Bundesamt für Soziale Sicherung", day, f"{BAS}Beitraege/{file}", THEN)
     for y, (day, file) in CONTRIBUTIONS.items()}

# Yearly sums that do not fit their own twelve months, left out: 4,341.9 against 4,570.7, and 258,114.5 against 258,144.5 (which the paper of 2023 prints).
SLIPS = {(2022, "income_unemployed", 2021), (2024, "income_compulsory", 2023)}
NAMES = {
    "net_average_pay_before_break": ("euros a year", 15000, 200000, "net_average_pay on the basis used until the break in the same year (2018: old definition; 2021: before the "
                                     "figure was set anew for the regulation of 2022)"),
    "net_standard_pension_before_break": ("euros a year", 8000, 100000, "net_standard_pension by the old definition in the year of the break (2018)"),
    "level_before_tax_new_basis": ("share", 0.35, 0.65, "level_before_tax of 2021 with the net average pay that was set anew for the regulation of 2022"),
    "gross_standard_pension": ("euros a year", 8000, 100000, "yearly pension with 45 points before contributions, average of the calendar year (Standardrente)"),
}
rows, problems, passed = [], [], []


def add(doc, figure, about, value, page, note="", place="DE"):
    rows.append({"doc": doc, "figure": figure, "place": place, "variant": "actual", "about": str(about), "value": f"{D(value):f}", "page": page, "note": note})


def check(what, left, right, off=0):
    """off is how far rounding may move it."""
    (passed if abs(D(left) - D(right)) <= D(str(off)) else problems).append(f"{what}: {left} against {right}")


def text(url, page=1):
    kept = KEPT / f"{hashlib.sha256(url.encode()).hexdigest()[:16]}.json"
    if not kept.exists():
        subprocess.run(["node", str(ROOT / "tools/source.mjs"), "page", url, "1"], check=True, capture_output=True, timeout=50)
    return next(p["text"] for p in json.loads(kept.read_text("utf8"))["pages"] if p["page"] == page)


def number(cell):
    return D(cell.replace(".", "").replace(",", "."))


def year_lines(doc, page=1):
    """Lines that start with a year, as {year: [cells]}. A year printed twice keeps both lines."""
    out = {}
    for line in text(DOCS[doc][2], page).splitlines():
        cells = line.split()
        if cells and re.fullmatch(r"(19|20)\d\d", cells[0]):
            out.setdefault(int(cells[0]), []).append(cells[1:])
    return out


def accounts_2000():
    """The insurances of workers and of salaried employees were two until 2005; the general pension insurance is their sum, as later reports print it."""
    url = DOCS["rvb-2003"][2]
    with open(HERE / "history.typed-2000.csv", encoding="utf8") as f:
        table = {r["item"]: r for r in csv.DictReader(f)}
    both = {}
    for item, r in table.items():
        on_page = re.sub(r"\s+", " ", text(url, int(r["page"]))).replace(".", "")
        for branch in ("workers", "employees", "all"):
            triple = " ".join(r[f"{branch}_{n}"] for n in (1, 2, 3)).strip()
            if triple and triple != "0 0 0" and item != "balance":
                check(f"rvb-2003 {item} {branch}: the three numbers stand on the page", triple in on_page, True)
        for n, year in enumerate((2000, 2001, 2002), 1):
            both[item, year] = D(r[f"workers_{n}"]) + D(r[f"employees_{n}"])
    for year in (2000, 2001, 2002):
        for side in ("income", "spending"):
            for branch in ("workers", "employees"):
                parts = [D(r[f"{branch}_{year - 1999}"]) for item, r in table.items() if item.startswith(side) and item != f"{side}_total"]
                check(f"rvb-2003 {side} {year}, {branch}: items against total", sum(parts), table[f"{side}_total"][f"{branch}_{year - 1999}"], 4)
        check(f"rvb-2003 {year}: income minus spending", both["income_total", year] - both["spending_total", year], both["balance", year], 2)
    for (item, year), value in both.items():
        add("rvb-2003", item, year, value, int(table[item]["page"]), "sum of the insurances of workers and of employees (Übersicht A 13)")
    return both


def early_values():
    """Pension value West. Until 2001 it was set in DM."""
    page = re.sub(r"\s+", " ", text(DOCS["rvb-2003"][2], 126))
    for year, printed in ((2000, "48,58"), (2001, "49,51"), (2002, "25,86")):
        check(f"rvb-2003: pension value {year} stands on page 126", bool(re.search(rf"(?<![\d,.]){printed}(?!\d)", page)), True)
        in_dm = year < 2002
        value = (number(printed) / DM).quantize(D("0.01")) if in_dm else number(printed)
        add("rvb-2003", "pension_value", f"{year}-07-01", value, 126, f"printed {printed.replace(',', '.')} DM, divided by 1.95583" if in_dm else "", "DE-W")


def reserve():
    lines = year_lines("bas-reserve-2026")
    for year in YEARS:
        amount, months, _ = lines[year][0]
        add("bas-reserve-2026", "reserve", year, number(amount), 1)
        add("bas-reserve-2026", "reserve_months", year, number(months), 1)
    return {y: (number(lines[y][0][0]), number(lines[y][0][1])) for y in YEARS}


def subsidies():
    lines, general = year_lines("bas-subsidies-2026"), {}
    for year in YEARS:
        cells = [number(c) for c in lines[year][0] if not c.startswith("-")]
        west, east, both, additional, *special, total, miners, everything = cells
        check(f"subsidies {year}: West and East", west + east, both, 1)
        check(f"subsidies {year}: parts against total", both + additional, total, 1)
        check(f"subsidies {year}: with miners", total + miners, everything, 1)
        general[year] = both
        extra = f"a further column (section 287c) prints {special[0]}, which the printed total does not contain" if special else ""
        add("bas-subsidies-2026", "income_federal_general", year, both, 1)
        add("bas-subsidies-2026", "income_federal_additional_raised", year, additional, 1)
        add("bas-subsidies-2026", "income_federal", year, total, 1, extra)
    return general


def rates():
    begins = {}
    for day, year, rate in re.findall(r"^(1\. \w+) (\d{4}) (\d\d,\d\d) ", text(DOCS["bas-rates-2022"][2]), re.M):
        begins[int(year)] = number(rate) / 100
        if int(year) >= 2000:
            check(f"rate {year} begins on 1 January", day == "1. Januar", True)
    for year in range(2000, 2023):
        since = max(y for y in begins if y <= year)
        add("bas-rates-2022", "contribution_rate", year, begins[since].quantize(D("0.001")), 1, "" if since == year else f"in force since 1 January {since}")


def contributions():
    """Monthly figures of January, before the accounts were closed. Their total differs a little from the pension report of the autumn."""
    items = ("income_contributions", "income_compulsory", "income_unemployed")
    for year in CONTRIBUTIONS:
        doc = f"bas-contributions-{year}"
        first, summed = text(DOCS[doc][2]).split("kumuliert:")
        months = [[number(c) for c in line.split()[1:]] for line in first.splitlines() if re.fullmatch(r"[A-ZÄa-zä]+( [\d.]+,\d){6}", line.strip())]
        december = [number(c) for c in re.search(r"Dezember((?: [\d.]+,\d){6})", summed)[1].split()]
        check(f"{doc}: twelve months", len(months), 12)
        for n, item in enumerate(items):
            for k in (0, 1):
                about, value = year - 1 + k, december[2 * n + k]
                if (year, item, about) in SLIPS:
                    continue
                check(f"{doc} {item} {about}: months against the year", sum(m[2 * n + k] for m in months), value, 1)
                if k == 1 or (year, item) == (2022, "income_compulsory"):  # its total of 2021 is older than the one in the report of 2022
                    what = {"income_compulsory": "Pflichtbeiträge i.e.S.", "income_unemployed": "Beiträge der BA"}.get(item, "all contributions")
                    add(doc, item, about, value, 1, f"{what}, monthly figures added up in January, before the accounts were closed")


def levels():
    doc = "btd-21-8020"
    lines = year_lines(doc, 6)
    for year, more in year_lines(doc, 7).items():
        lines.setdefault(year, []).extend(more)
    law = re.sub(r"\s+", "", text(f"{LAW}anlage_1.html"))
    for year in YEARS:
        prints = []
        for cells in lines[year]:
            if year >= 2018 and cells[0] == "4":  # mark of a footnote
                cells = cells[1:]
            cells[3] = re.sub(r"^(\d\d\.\d{3})2$", r"\1", cells[3])  # 50.493 with footnote 2
            net_pay, net_pension, level, pay, pension, gross = map(number, cells)
            check(f"{doc} {year}: level is pension by pay", net_pension / net_pay, level / 100, 0.0006)
            check(f"{doc} {year}: gross level", pension / pay, gross / 100, 0.0006)
            prints.append((net_pay, net_pension, level / 100, pay, pension))
        check(f"{doc} {year}: number of lines", len(prints), 2 if year in (2018, 2021) else 1)
        net_pay, net_pension, level, pay, pension = prints[-1]
        if year >= 2002:
            check(f"average pay {year} against annex 1 of the law", str(pay) in law, True)
        add(doc, "average_pay", year, pay, 6, "provisional" if year == 2025 else "")
        add(doc, "gross_standard_pension", year, pension, 6)
        add(doc, "net_average_pay", year, net_pay, 6, "new basis" if len(prints) == 2 else "")
        add(doc, "net_standard_pension", year, net_pension, 6, "new basis" if year == 2018 else "")
        if len(prints) == 2:
            add(doc, "net_average_pay_before_break", year, prints[0][0], 6)
        if year == 2018:
            add(doc, "net_standard_pension_before_break", year, prints[0][1], 6)
        if year == 2021:
            add(doc, "level_before_tax_new_basis", year, level, 6)
            level = prints[0][2]
        add(doc, "level_before_tax", year, level, 6, "old and new basis give the same" if year == 2018 else "basis before the break, as in the pension reports" if year == 2021 else "")


def last_printed():
    """Accounts from the files of the single reports: the last report that printed a year."""
    out = {}
    for file in sorted((FACTS / "figures").glob("rvb-*.csv")):
        with open(file, encoding="utf8") as f:
            for r in csv.DictReader(f):
                if r["variant"] == "actual" and r["place"] == "DE":
                    held = out.get((r["figure"], int(r["about"][:4])))
                    if not held or held[0] < r["doc"]:
                        out[r["figure"], int(r["about"][:4])] = (r["doc"], D(r["value"]))
    return out


def own_spending(both, general, reserves):
    """Section 158 (1): all spending less the general subsidy, refunds and equalization payments received; the additional subsidy is not taken off."""
    printed = last_printed()
    for year in YEARS:
        def get(item):
            return printed[item, year][1] if (item, year) in printed else both.get((item, year), D(0))
        spent = get("spending_total") - get("spending_branch_transfer")
        off = general[year] + get("income_other_refunds") + get("income_from_miners")
        month = ((spent - off) / 12).quantize(D(1))
        amount, months = reserves[year]
        check(f"own spending {year}: reserve in months", (amount / month).quantize(D("0.001")), months, 0.0125)
        source = printed["spending_total", year][0] if ("spending_total", year) in printed else "rvb-2003"
        add("own-spending-calculated", "month_own_spending", year, month, 1, f"calculated: accounts of {source}; gives a reserve of {amount / month:.3f} months, printed {months}")


def write():
    units = {}
    for file in FACTS.glob("names*.csv"):
        if file.name != "names-history.csv":
            with open(file, encoding="utf8") as f:
                units |= {r["figure"]: r["unit"] for r in csv.DictReader(f)}
    clash = set(units) & set(NAMES)
    if clash:
        problems.append(f"names that stand elsewhere: {clash}")
    units |= {k: v[0] for k, v in NAMES.items()}

    def save(file, head, lines):
        with open(FACTS / file, "w", encoding="utf8", newline="") as f:
            out = csv.writer(f, lineterminator="\n")
            out.writerows([head, *lines])
    save("names-history.csv", ["figure", "unit", "min", "max", "about"], [[k, *v] for k, v in NAMES.items()])
    save("documents/history.csv", ["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"],
         [[k, title, day, ENTERED, url, mark, "Claude Opus 5.6 (script)", ""] for k, (title, day, url, mark) in DOCS.items()])
    save("figures/history.csv", ["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"],
         [[r["doc"], r["figure"], r["place"], r["variant"], r["about"], r["value"], units[r["figure"]], r["page"], r["note"]] for r in rows])


if __name__ == "__main__":
    accounts = accounts_2000()
    early_values()
    reserves = reserve()
    general_subsidy = subsidies()
    rates()
    contributions()
    levels()
    own_spending(accounts, general_subsidy, reserves)
    write()
    print(f"{len(rows)} figures, {len(passed)} checks passed, {len(problems)} not")
    print("\n".join(problems))
