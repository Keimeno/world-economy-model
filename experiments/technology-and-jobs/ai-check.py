"""Reads the people at work of the learning and choosing countries again through Eurostat's other service and compares them with ai-outcomes.csv.
    python3 ai-check.py
Prints how many figures agree, no figure. Locked countries are not asked for."""
import csv, json, pathlib, subprocess

HERE = pathlib.Path(__file__).parent
SECTIONS = "C D E F G H I J L M N".split()
YEARS = ("2014", "2019", "2021", "2025")
ours = {(r["country"], r["industry"], r["year"]): r["people"] for r in csv.DictReader(open(HERE / "ai-outcomes.csv"))}
countries = sorted({c for c, _, _ in ours})
query = "&".join([f"geo={'EL' if c == 'GR' else c}" for c in countries] + [f"nace_r2={i}" for i in SECTIONS] + [f"time={y}" for y in YEARS])
url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_a64_e?freq=A&unit=THS_PER&na_item=EMP_DC&{query}"
answer = json.loads(subprocess.run(["curl", "-sSf", url], capture_output=True, check=True).stdout)
codes = [{n: c for c, n in answer["dimension"][i]["category"]["index"].items()} for i in answer["id"]]
same = different = 0
for position, value in answer["value"].items():
    rest, labels = int(position), {}
    for name, size, code in reversed(list(zip(answer["id"], answer["size"], codes))):
        labels[name] = code[rest % size]; rest //= size
    country = {"EL": "GR"}.get(labels["geo"], labels["geo"])
    text = ours.get((country, labels["nace_r2"], labels["time"]))
    if text and abs(float(text) - value) <= 1e-6 * abs(value): same += 1
    else: different += 1
print(f"{same} figures agree, {different} do not (table of {answer['updated']})")
