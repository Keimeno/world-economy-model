"""Results of the 16th coordinated population projection for Germany (Destatis, 11 December 2025), variants 1 to 3, as office-2025.csv.

  python3 data/facts/people/fetch-office.py [folder with the raw report]

People on 31 December by age group (table 12421-b03); births, deaths and net migration of the year (12421-01). The assumptions behind them are in
office-2025.assumptions.csv, read by hand."""
import csv, os, sys, tempfile
from fetch import DESTATIS, HERE, fetched
from xlsx import book

REPORT = (f"{DESTATIS}/Bevoelkerungsvorausberechnung/Publikationen/Downloads-Vorausberechnung/"
          "statistischer-bericht-bvb-deutschland-2070-5124202249005.xlsx?__blob=publicationFile&v=3")
VARIANTS = {"1", "2", "3"}
GROUPS = {"Insgesamt": "all", "unter 20": "0-19", "20 - 64": "20-64", "20 - 66": "20-66", "65 und älter": "65+", "67 und älter": "67+", "80 und älter": "80+"}
SEXES = {"m": "men", "w": "women"}


def persons(thousands):
    return round(float(thousands) * 1000)


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
    sheets = book(fetched(REPORT, folder, "destatis-office-2025.xlsx"))
    rows = []
    for _, variant, _, year, age, n in (list(r.values()) for r in sheets["csv-12421-b03"][1:]):
        if variant in VARIANTS and age in GROUPS:
            rows.append((variant, year, "people", GROUPS[age], persons(n)))
    for _, variant, _, year, sex, births, deaths, _, moves in (list(r.values()) for r in sheets["csv-12421-01"][1:]):
        if variant in VARIANTS and sex in SEXES:
            rows += [(variant, year, name, SEXES[sex], persons(n)) for name, n in (("births", births), ("deaths", deaths), ("migration", moves))]
    with open(os.path.join(HERE, "office-2025.csv"), "w", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(("variant", "year", "figure", "of", "persons"))
        out.writerows(rows)
    print(len(rows), "figures")


if __name__ == "__main__":
    main()
