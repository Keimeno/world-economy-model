"""Reads the official tables behind the German benefits and compares them with law.json and benefits.examples.json.
   python3 rules/de/benefits/extract/read-tables.py            compares, and says what does not fit
   python3 rules/de/benefits/extract/read-tables.py --print    prints what it read, as JSON
Sources are fetched once by tools/source.mjs and kept in data/raw/sources. No page is typed here, except where a comment says so."""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BMWSB = "https://www.bmwsb.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/wohnen"
URLS = {
    "housing 2023": "https://dserver.bundestag.de/brd/2022/0483-22.pdf",
    "rents 2024": "https://mhkbd.nrw/system/files/media/document/file/hochstbetrage-2025.pdf",
    "housing 2025": "https://dserver.bundestag.de/brd/2024/0401-24.pdf",
    "housing 2027": "https://dserver.bundestag.de/brd/2026/0738-26.pdf",
    "housing statute": "https://www.gesetze-im-internet.de/wogg/WoGG.pdf",
    "needs": "https://www.gesetze-im-internet.de/sgb_12/anlage.html",
    "housing examples 2023": f"{BMWSB}/wohngeld-2023/rechenbeispiele-2023.pdf?__blob=publicationFile&v=2",
    "housing examples 2025": f"{BMWSB}/wohngeld-2025/rechenbeispiele-2025.pdf?__blob=publicationFile&v=2",
    "supplement orders": "https://www.arbeitsagentur.de/datei/fw-bkgg_ba023130.pdf",
    "tax data 2025": "https://www.bundesfinanzministerium.de/Content/DE/Downloads/Oeffentliche-Finanzen/Datensammlungen-zur-Steuerpolitik/"
                     "datensammlung-zur-steuerpolitik-2025.pdf?__blob=publicationFile&v=11",
    "tax data 2026": "https://www.bundesfinanzministerium.de/Content/DE/Downloads/Broschueren_Bestellservice/"
                     "datensammlung-zur-steuerpolitik-2026.pdf?__blob=publicationFile",
}


def page(source, number):
    run = subprocess.run(["node", str(ROOT / "tools/source.mjs"), "page", URLS[source], str(number)], capture_output=True, text=True)
    if run.returncode or run.stdout.strip() == "no such page":
        sys.exit(f"{source}, page {number}: {run.stderr.strip() or 'no such page'}")
    return run.stdout


def number(text):
    """German spelling: 1 139 or 1.139,00."""
    return float(re.sub(r"[ .]", "", text).replace(",", "."))


def numbers(text):
    return [number(n) for n in re.findall(r"-?\d{1,3}(?:[ .]\d{3})+(?:,\d+)?|-?\d+(?:,\d+)?", text)]


def column_rents(text, column, columns):
    """Rents printed as blocks of seven numbers, for 1 to 5 people and each further one; `columns` blocks stand one after the other."""
    blocks = [[number(n) for n in block.split("\n")] for block in re.findall(r"(?:^\d[\d. ]*$\n){6}^\d[\d. ]*$", text, re.M)]
    blocks = [block for block in blocks if len(block) == 7 and block == sorted(block) and len(set(block)) == 7]
    return blocks[column::columns]


def rents_2025():
    text = page("housing 2025", 7) + page("housing 2025", 8)
    found = [number(value) for _, value in re.findall(r"^(?:[1-5] )?(I|II|III|IV|V|VI|VII) (\d[\d ]*)$", text, re.M)]
    return [found[i:i + 7] for i in range(0, len(found), 7)]


def formula(text):
    """a, b, c, and the least M and Y, for 1 to 12 people."""
    text = text.replace("– ", "-").replace("–", "-")
    six = r"((?:-?\d+(?:,\d+)?(?:E-\d)?(?: |$)){6})"
    row = lambda name: [float(m.replace(",", ".")) for line in re.findall(rf"^(?:{name} )*{name} " + six, text, re.M) for m in line.split()]
    lines = lambda name: map(numbers_of_six, re.findall(rf"^(?:{name} )*{name} ((?:\d[\d ]*\d))$", text, re.M))
    least = lambda name: [n for line in lines(name) if len(line) == 6 for n in line]
    return {"a": row("a"), "b": row("b"), "c": row("c"), "leastRent": least("M"), "leastIncome": least("Y")}


def numbers_of_six(line):
    """Six numbers of a row in which a blank also separates thousands: 1 811 2 037."""
    parts, out = line.split(), []
    for part in parts:
        if len(part) == 3 and out and len(out[-1]) == 1:
            out[-1] += part
        else:
            out.append(part)
    return [float(n) for n in out]


def relief(text):
    """Heating relief and climate part for 1 to 5 people, and for each further one."""
    heating = re.findall(r"^(?:[1-5] )?\d+,\d\d \d+ (\d+,\d\d)$", text, re.M)
    climate = re.findall(r"^(?:[1-5] )(\d+,\d\d)$|^(\d,\d\d)“?$|Haushaltsmitglied\n(\d,\d\d)", text, re.M)
    # The table before ends with the part for carbon prices of each further person, which looks the same: only the last six belong here.
    return [number(n) for n in heating], [number(next(filter(None, groups))) for groups in climate][-6:]


def printed_totals():
    """Annex 1 of 2027 also prints highest rent and climate part together: 1 to 5 people and each further one, seven rent levels."""
    text = page("housing 2027", 10) + page("housing 2027", 11)
    parts = [number(n) for n in re.findall(r"^(\d{1,4},[2468]0)(?:“\.)?$", text, re.M)]
    totals = [n for n in parts if n > 50]
    return [totals[i:i + 7] for i in range(0, len(totals), 7)]


def needs():
    text = page("needs", 1)
    return {int(year): [int(n) for n in values.split()] for year, values in re.findall(r"1\. Januar (20\d\d)((?: \d{3}){6})", text)}


def housing_shares():
    text = page("supplement orders", 42)
    rows = re.findall(r"^(\d+) Kind(?:ern)? (\d+) \1 Kind(?:ern)? (\d+)$", text, re.M)
    assert [int(n) for n, _, _ in rows] == list(range(1, 11)), rows
    return [int(s) / 100 for _, s, _ in rows], [int(c) / 100 for _, _, c in rows]


def housing_examples(source, count):
    """Total income, rent and housing benefit of the building ministry's examples. The rest of each example is described in the JSON file."""
    out = []
    for n in range(1, count + 1):
        text = re.sub(r"\s+", " ", page(source, n + (source.endswith("2025"))))
        out.append({"example": n, "amounts": [number(a) for a in re.findall(r"-?\d[\d.]*,\d\d", text)],
                    "benefit": number(re.search(r"Wohngeld(?: \(als Lastenzuschuss\))? (\d[\d.]*,\d\d)", text).group(1))})
    return out


def child_relief(source, first):
    """Table 2.8.2 on two pages: gross pay a year, then for one and two children: child benefit, part that supports, surcharge, extra relief, total."""
    out = {}
    for name, at in (("single parent", first), ("couple with one earner", first + 1)):
        rows = [[int(n.replace(".", "")) for n in line.split()] for line in re.findall(r"^\d+\.000(?: \d+(?:\.\d{3})*){10}$", page(source, at), re.M)]
        for row in rows:
            for part in (row[1:6], row[6:11]):
                assert part[0] + part[2] + part[3] == part[4], (name, row)
        out[name] = rows
    return out


def child_limits(source, number):
    text = page(source, number)
    rows = [[int(n.replace(".", "")) for n in line.split()] for line in re.findall(r"^20\d\d(?: \d+\.\d{3}){4}$", text, re.M)]
    half = len(rows) // 2
    return {str(r[0]): {"single parent": r[1:], "couple with one earner": c[1:]} for r, c in zip(rows[:half], rows[half:])}


def read_all():
    with ThreadPoolExecutor(6) as pool:
        jobs = {
            "rents 2024": pool.submit(lambda: column_rents(page("rents 2024", 1), 0, 2)),
            "rents 2025 beside 2024": pool.submit(lambda: column_rents(page("rents 2024", 1), 1, 2)),
            "rents 2025": pool.submit(rents_2025),
            "formula 2024": pool.submit(lambda: formula(page("housing 2023", 13) + page("housing 2023", 14))),
            "formula 2025": pool.submit(lambda: formula(page("housing 2025", 8) + page("housing 2025", 9))),
            "formula statute": pool.submit(lambda: formula(page("housing statute", 34) + page("housing statute", 35))),
            "relief 2024": pool.submit(lambda: relief(page("housing 2023", 8) + page("housing 2023", 9))),
            "relief statute": pool.submit(lambda: relief(page("housing statute", 10))),
            "rents 2027": pool.submit(lambda: column_rents(page("housing 2027", 10) + page("housing 2027", 11), 0, 1)),
            "totals 2027": pool.submit(printed_totals),
            "needs": pool.submit(needs),
            "housing shares": pool.submit(housing_shares),
            "examples 2023": pool.submit(lambda: housing_examples("housing examples 2023", 10)),
            "examples 2025": pool.submit(lambda: housing_examples("housing examples 2025", 11)),
            "child relief 2025": pool.submit(lambda: child_relief("tax data 2025", 58)),
            "child relief 2026": pool.submit(lambda: child_relief("tax data 2026", 57)),
            "child limits": pool.submit(lambda: child_limits("tax data 2026", 59)),
            "child limits 2025": pool.submit(lambda: child_limits("tax data 2025", 60)),
        }
        return {name: job.result() for name, job in jobs.items()}


def law_values(law, name):
    return {step["from"][:4]: step["value"] for step in law["figures"][name]["steps"]}


def differences(read):
    """Every table that was read against the value stored for its year, and the examples against theirs."""
    law = json.loads((HERE.parent / "law.json").read_text())
    stored = json.loads((HERE.parent / "benefits.examples.json").read_text())
    pairs = []
    for year, source in (("2024", "rents 2024"), ("2025", "rents 2025"), ("2025", "rents 2025 beside 2024"), ("2027", "rents 2027")):
        pairs += [(source, read[source][:5], law_values(law, "rentCeilings")[year]),
                  (f"{source}, further people", read[source][5], law_values(law, "rentCeilingEachMore")[year])]
    for year, source in (("2024", "formula 2024"), ("2025", "formula 2025"), ("2025", "formula statute")):
        for name, figure in (("a", "housingA"), ("b", "housingB"), ("c", "housingC"), ("leastRent", "leastRent"), ("leastIncome", "leastIncome")):
            values = law_values(law, figure)
            pairs.append((f"{source}, {name}", read[source][name], values[year]))
    for source, (heating, climate) in (("relief 2024", read["relief 2024"]), ("relief statute", read["relief statute"])):
        pairs += [(f"{source}, heating", heating, [*law_values(law, "heatingRelief")["2024"], law_values(law, "heatingReliefEachMore")["2024"]]),
                  (f"{source}, climate", climate, [*law_values(law, "climatePart")["2024"], law_values(law, "climatePartEachMore")["2024"]])]
    pairs += [(f"needs {year}", read["needs"][int(year)], law_values(law, "standardNeeds")[year]) for year in ("2024", "2025", "2026")]
    pairs.append(("needs 2023", read["needs"][2023], stored["standardNeeds2023"]["value"]))
    pairs += [("housing part, single", read["housing shares"][0], law_values(law, "supplementHousingSingle")["2024"]),
              ("housing part, couple", read["housing shares"][1], law_values(law, "supplementHousingCouple")["2024"])]
    for row in stored["housingBenefit"]["rows"]:
        printed = next(e for e in read["examples 2023" if row["doc"] == "BMWSB 2023" else "examples 2025"] if e["example"] == row["example"])
        ours = [abs(v) for person in row["people"] for v in person.values() if not isinstance(v, bool)] + [row["countedIncome"], row["payment"]]
        pairs.append((f"{row['doc']}, example {row['example']}", sorted(v for v in ours if v not in {abs(a) for a in printed["amounts"]}), []))
        pairs.append((f"{row['doc']}, example {row['example']}, payment", printed["benefit"], row["payment"]))
    pairs.append(("totals 2027", read["totals 2027"], stored["highestRentWithClimatePart2027"]["rows"]))
    pairs += [(f"child relief {year}, {name}", rows, stored[f"childTaxRelief{year}"][name])
              for year in ("2025", "2026") for name, rows in read[f"child relief {year}"].items()]
    pairs += [(f"child limits {year}", read["child limits"][year], stored["allowancesPayFrom"][year]) for year in ("2024", "2025", "2026")]
    pairs += [(f"child limits {year} in the edition of 2025", read["child limits 2025"][year], stored["allowancesPayFrom"][year]) for year in ("2024", "2025")]
    return len(pairs), [f"{what}: read {found}, stored {kept}" for what, found, kept in pairs if found != kept]


if __name__ == "__main__":
    read = read_all()
    if "--print" in sys.argv:
        print(json.dumps(read, indent=1, ensure_ascii=False))
    else:
        count, wrong = differences(read)
        print(f"{count} tables and examples compared, {len(wrong)} differ", *wrong, sep="\n")
        sys.exit(1 if wrong else 0)
