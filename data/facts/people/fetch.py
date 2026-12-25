"""People, deaths and births by sex and single age for every country Eurostat has, one file per place.

  python3 data/facts/people/fetch.py                  all places
  python3 data/facts/people/fetch.py DE AT            only these
  python3 data/facts/people/fetch.py --keep <folder>  keeps the raw answers there and reads them again next time

Germany's newest year by age comes from the reports of the Federal Statistical Office (Destatis), as long as Eurostat does not have it.
Eurostat overwrites old figures, so every file says when it was read, which edition of each table it holds, and "revised since".
What the files mean, and what is missing, is in README.md next to this script."""
import concurrent.futures, datetime, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True  # tools/ belongs to somebody else: leave no cache there
sys.path.insert(0, os.path.join(HERE, "../../../tools/places"))
from xlsx import book  # noqa: E402

API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
PLACES = ("AD AL AM AT AZ BA BE BG BY CH CY CZ DE DK EE EL ES FI FR FX GE HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM TR UA "
          "UK XK").split()
# Plain DE is only the West before 1991. DE_TOT is today's area, with the same figures from 1991 on.
WIDER_BEFORE = {"DE": ("DE_TOT", 1991)}
MIGRATION_BY_AGE = {"DE"}
SEXES = {"M": "men", "F": "women"}
TABLES = {
    "demo_pjan": "&sex=M&sex=F",
    "demo_magec": "&sex=M&sex=F",
    "demo_gind": "&indic_de=JAN&indic_de=LBIRTH&indic_de=DEATH&indic_de=CNMIGRAT",
    "migr_imm8": "&agedef=REACH&sex=M&sex=F",
    "migr_emi2": "&agedef=REACH&sex=M&sex=F",
}
DESTATIS = "https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung"
# Reports on the year 2025: people on 31 December by age and sex (table 12411-04), deaths by age and sex (12613-02).
REPORT_YEAR = 2025
REPORTS = {
    "population": f"{DESTATIS}/Bevoelkerungsstand/Publikationen/Downloads-Bevoelkerungsstand/"
                  "statistischer-bericht-bevoelkerungsfortschreibung-zensus-2022-jaehrlich-5124108257005.xlsx?__blob=publicationFile&v=5",
    "deaths": f"{DESTATIS}/Sterbefaelle-Lebenserwartung/Publikationen/Downloads-Sterbefaelle/"
              "statistischer-bericht-sterbefaelle-5126105257005.xlsx?__blob=publicationFile&v=2",
}


def fetched(url, folder, name):
    """Path of the answer. curl, because Python's own reader does not accept the certificate on this Mac."""
    path = os.path.join(folder, name)
    if not os.path.exists(path):
        subprocess.run(["curl", "-sSL", "--fail", "--retry", "3", "--max-time", "120", "-o", path + ".part", url], check=True)
        os.replace(path + ".part", path)
    return path


def ask(table, code, folder):
    """One table for one place."""
    with open(fetched(f"{API}/{table}?format=JSON&lang=EN&geo={code}{TABLES[table]}", folder, f"{table}.{code}.json")) as f:
        return json.load(f)


def in_report(folder, name, sheet):
    """Rows of one sheet without its head, each a list of texts."""
    return [list(row.values()) for row in book(fetched(REPORTS[name], folder, f"destatis-{name}.xlsx"))[sheet][1:]]


def german_reports(folder):
    """{"population": {"men": {2026: [...]}, ...}, "deaths": {"men": {2025: [...]}, ...}}, ages 0 to 99 and 100 and older."""
    people, deaths = in_report(folder, "population", "csv-12411-04"), in_report(folder, "deaths", "csv-12613-02")
    out = {"population": {}, "deaths": {}}
    for sex, in_people, in_deaths in (("men", "maennlich", "Männlich"), ("women", "weiblich", "Weiblich")):
        by = {age: int(n) for _, _, year, age, s, n in people if s == in_people and year == str(REPORT_YEAR)}
        row = [by[str(age)] for age in range(100)] + [by["100_uae"]]
        assert sum(row) == by["insgesamt"], f"people, {sex}: ages do not add up"
        out["population"][sex] = {REPORT_YEAR + 1: row}
        # In order of age, then unknown and total. Small cells are changed a little for privacy, so the sum may be a few deaths off.
        *ages, unknown, total = [int(n.replace("-", "0")) for _, _, s, state, _, n in deaths if s == in_deaths and state == "Insgesamt"]
        assert len(ages) == 111 and unknown == 0 and abs(sum(ages) - total) < 10, f"deaths, {sex}: ages do not add up"
        out["deaths"][sex] = {REPORT_YEAR: ages[:100] + [sum(ages[100:])]}
    return out


def cells(answer):
    """Every figure as ({"age": "Y34", "time": 1990, ...}, value, flag). The answer numbers its cells through all columns, the last one fastest."""
    names, sizes = answer["id"], answer["size"]
    codes = [{at: code for code, at in answer["dimension"][n]["category"]["index"].items()} for n in names]
    for key, value in answer["value"].items():
        at, where = int(key), {}
        for name, size, code in zip(reversed(names), reversed(sizes), reversed(codes)):
            where[name] = code[at % size]
            at //= size
        where["time"] = int(where["time"])
        yield where, value, answer.get("status", {}).get(key, "")


def by_age(answer):
    """{"men": {1990: [age 0, age 1, ..., the open group]}}. Years without single ages are left out."""
    seen = {}
    for where, value, _ in cells(answer):
        if where["sex"] in SEXES:
            seen.setdefault((SEXES[where["sex"]], where["time"]), {})[where["age"]] = value
    out = {"men": {}, "women": {}}
    for (sex, year), ages in sorted(seen.items()):
        row = [ages.get("Y_LT1")]
        while f"Y{len(row)}" in ages:
            row.append(ages[f"Y{len(row)}"])
        if len(row) > 60 and None not in row:
            out[sex][year] = row + [ages.get("Y_OPEN") or ages.get("Y_GE100") or 0]
    return {sex: {year: row for year, row in rows.items() if year in out["men"] and year in out["women"]} for sex, rows in out.items()}


def totals(answer, name):
    return {where["time"]: value for where, value, _ in cells(answer) if where["indic_de"] == name}


def breaks(answer):
    """First years of a new way of counting (flag b), mostly after a census."""
    return sorted({where["time"] for where, _, flag in cells(answer) if "b" in flag})


def joined(place, get):
    """The figures of a place, with those of the wider area before the year in which the code changed its meaning."""
    new = get(place)
    if place not in WIDER_BEFORE:
        return new
    code, year = WIDER_BEFORE[place]
    return splice(get(code), new, year)


def splice(old, new, year):
    if isinstance(new, list):
        return [y for y in old if y < year] + [y for y in new if y > year]
    if "men" in new:
        return {sex: splice(old[sex], new[sex], year) for sex in new}
    return {**{y: v for y, v in old.items() if y < year}, **{y: v for y, v in new.items() if y >= year}}


def read_place(place, folder):
    answers = {table: ask(table, place, folder) for table in TABLES if not table.startswith("migr") or place in MIGRATION_BY_AGE}
    figures = lambda table, read: joined(place, lambda code: read(ask(table, code, folder)))
    file = {
        "place": place,
        "name": answers["demo_pjan"]["dimension"]["geo"]["category"]["label"][place],
        "source": "Eurostat, https://ec.europa.eu/eurostat/databrowser/view/<table>",
        "tables": {table: answer["updated"][:10] for table, answer in answers.items()},
        "read": datetime.date.today().isoformat(),
        "mark": "revised since",
        "breaks": figures("demo_pjan", breaks),
        "population": figures("demo_pjan", by_age),
        "deaths": figures("demo_magec", by_age),
        "births": figures("demo_gind", lambda a: totals(a, "LBIRTH")),
        "totals": {name: figures("demo_gind", lambda a, code=code: totals(a, code)) for name, code in
                   {"population": "JAN", "deaths": "DEATH", "netMigration": "CNMIGRAT"}.items()},
    }
    if place in WIDER_BEFORE:
        file["area"] = f"{WIDER_BEFORE[place][0]} before {WIDER_BEFORE[place][1]}, {place} from then on"
    if place == "DE":
        add_reports(file, german_reports(folder))
    if place in MIGRATION_BY_AGE:
        file["immigration"], file["emigration"] = figures("migr_imm8", by_age), figures("migr_emi2", by_age)
    return file


def add_reports(file, reports):
    """Fills the years Eurostat does not have yet, and says which."""
    file["reports"] = {}
    for name, rows in reports.items():
        year = next(iter(rows["men"]))
        if year in file[name]["men"]:
            continue
        for sex in rows:
            # First in the file, so that not a single published line changes.
            file[name][sex] = {year: rows[sex][year], **file[name][sex]}
        file["reports"][f"{name} {year}"] = REPORTS[name]


def write(file):
    """JSON with one line per year, so that a change of one year is a change of one line."""
    def text(value, depth):
        if not isinstance(value, dict):
            return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        if not any(isinstance(v, (dict, list)) for v in value.values()):
            return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
        pad = " " * depth
        return "{\n" + ",\n".join(f"{pad} {json.dumps(str(k))}: {text(v, depth + 1)}" for k, v in value.items()) + f"\n{pad}}}"
    with open(os.path.join(HERE, f"{file['place']}.json"), "w") as f:
        f.write(text(file, 0) + "\n")


def main():
    args = sys.argv[1:]
    folder = args.pop(args.index("--keep") + 1) if "--keep" in args else tempfile.mkdtemp()
    os.makedirs(folder, exist_ok=True)
    places = [a for a in args if a != "--keep"] or PLACES
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for file in pool.map(lambda p: read_place(p, folder), places):
            years = {name: file[name]["men"] for name in ("population", "deaths")}
            if not years["population"]:
                print(f"{file['place']}: no people by single age, left out")
                continue
            write(file)
            print(file["place"], ", ".join(f"{name} {min(y)} to {max(y)}, {len(y)} years" if y else f"no {name}" for name, y in years.items()), "breaks", file["breaks"])


if __name__ == "__main__":
    main()
