"""Fetches the raw tables of the wave "ai" into data/ai/ (not in git). Prints only names, sizes and checksums, never a figure.
    python3 ai-fetch.py            only what is missing
    python3 ai-fetch.py --fresh    everything again
One request at a time per service, with pauses. Services run side by side. No keys, no logins, no names in requests."""
import csv, datetime, hashlib, json, pathlib, subprocess, sys, threading, time, urllib.request

HERE = pathlib.Path(__file__).parent
RAW = HERE / "data" / "ai"
FRESH = "--fresh" in sys.argv
AGENT = {"User-Agent": "economy-model-data-script/1.0", "Accept-Language": "en"}
EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/"
OECD = "https://sdmx.oecd.org/public/rest/data/OECD.STI.DEP,"
CENSUS = "https://www2.census.gov/programs-surveys/acs/summary_file/"

def tsv(table, key, start=None):
    return f"{EUROSTAT}{table}/{key}?format=TSV&compressed=true" + (f"&startPeriod={start}" if start else "")

SECTIONS = "TOTAL+A+B+C+D+E+F+G+H+I+J+K+L+M+N+O+P+Q+R+S+T"
DETAIL = "C10-C12+C13-C15+C16-C18+C19+C20+C21+C22_C23+C24_C25+C26+C27+C28+C29_C30+C31-C33+G45+G46+G47+J58-J60+J61+J62_J63+M69-M71+M72+M73-M75+N79"
OCCUPATIONS = "TOTAL+OC2+OC3+OC4+OC24+OC25+OC35+OC41+OC42"
ADVERTS = "TOTAL+OC241+OC242+OC243+OC251+OC252+OC351+OC352+OC413+OC422"

JOBS = {
    "eurostat": [
        # use of AI by firms with ten or more people
        ("use-nace2.tsv.gz", tsv("isoc_eb_ain2", "A.GE10..E_AI_TANY.PC_ENT.")),
        ("use-nace21.tsv.gz", tsv("isoc_e_aitn", "A.GE10..ANY.PC_ENT.")),
        # outcomes: people, hours and pay by industry
        ("jobs.tsv.gz", tsv("nama_10_a64_e", f"A.THS_PER+THS_HW.{SECTIONS}+{DETAIL}.EMP_DC+SAL_DC.", 2010)),
        ("pay.tsv.gz", tsv("nama_10_a64", f"A.CP_MNAC.{SECTIONS}+{DETAIL}.D1.", 2010)),
        # description
        ("occupations.tsv.gz", tsv("lfsa_egai2d", f"A.{OCCUPATIONS}.Y_GE15+Y15-64.T.THS_PER.")),
        ("occupations-by-age.tsv.gz", tsv("lfsa_egaisedm", "A.TOTAL.TOTAL+OC2+OC3+OC4.TOTAL.Y15-24+Y15-29+Y15-74.T.THS_PER.")),
        ("occupations-quarter.tsv.gz", tsv("lfsq_egais", "Q.THS_PER.T.Y15-24+Y15-39+Y_GE15.EMP.TOTAL+OC2+OC3+OC4.", "2015-Q1")),
        ("it-specialists-by-age.tsv.gz", tsv("isoc_sks_itspa", "A.THS_PER..", 2010)),
        ("adverts.tsv.gz", tsv("jvs_a_isco3_r1", f"A.{ADVERTS}...")),
        # use of generative AI by people
        ("people-use.tsv.gz", tsv("isoc_ai_iaiu", "A.IND_TOTAL..PC_IND.")),
    ],
    "oecd": [
        ("oecd-firms.csv", OECD + "DSD_ICT_B@DF_BUSINESSES,1.1/..G14_B...?format=csvfilewithlabels"),
        ("oecd-people.csv", OECD + "DSD_ICT_HH_IND@DF_IND,1.2/..D1X_I.......?format=csvfilewithlabels"),
    ],
    "worldbank": [
        ("wb-countries.json", "https://api.worldbank.org/v2/country?format=json&per_page=400"),
        ("wb-electricity.json", "https://api.worldbank.org/v2/country/all/indicator/EG.ELC.ACCS.ZS?format=json&per_page=20000&date=2015:2026"),
    ],
    "github": [
        ("microsoft-diffusion.csv", "https://raw.githubusercontent.com/microsoft/ai-diffusion-report/main/data/AI_Diffusion_Q22026_Update.csv"),
        ("microsoft-licence.txt", "https://raw.githubusercontent.com/microsoft/ai-diffusion-report/main/LICENSE.md"),
    ],
    "census": [("btos.xlsx", "https://www.census.gov/hfp/btos/downloads/National.xlsx")]
      + [(f"acs-{y}.dat", f"{CENSUS}{y}/table-based-SF/data/1YRData/acsdt1y{y}-b24114.dat") for y in (2021, 2022, 2023, 2024, 2025)]
      + [(f"acs-labels-{y}.txt", f"{CENSUS}{y}/table-based-SF/documentation/ACS{y}1YR_Table_Shells.txt") for y in (2021, 2022, 2023, 2024, 2025)]
      + [(f"acs-labels-{y}.txt", f"{CENSUS}{y}/documentation/user_tools/ACS_1yr_Seq_Table_Number_Lookup.txt") for y in range(2015, 2020)],
    "epoch": [("epoch-prices.csv", "https://epoch.ai/data/charts/llm-inference-price-trends/lowest_price_models_data.csv")],
    "prices": [
        ("price-openai-go.html", "https://openai.com/index/introducing-chatgpt-go/"),
        ("price-chatgpt.html", "https://chatgpt.com/pricing"),
        ("price-claude.html", "https://claude.com/pricing"),
        ("price-claude-api.md", "https://platform.claude.com/docs/en/about-claude/pricing.md"),
        ("price-india.html", "https://techcrunch.com/2025/08/18/openai-launches-a-sub-5-chatgpt-plan-in-india/"),
        ("price-indonesia.html", "https://techcrunch.com/2025/09/22/after-india-openai-launches-its-affordable-chatgpt-go-plan-in-indonesia/"),
    ],
}
# Bureau of Labor Statistics: its website refuses scripts, its public data service does not. Ten years a call. Titles checked at fred.stlouisfed.org.
BLS = ["LEU0254477100", "LEU0254477200", "LEU0254476900", "LEU0254477300", "LNU02032203", "LNU02032207", "LNU02000000", "CES6054150001", "CES5051800001",
    "CES0000000001"]

def get(url, data=None):
    if url.startswith(EUROSTAT):  # Python's own list of certificate offices misses Eurostat's; curl uses the system's list and checks it too
        done = subprocess.run(["curl", "-sSf", "-m", "600", "-H", "Accept-Language: en", url], capture_output=True)
        if done.returncode: raise RuntimeError(done.stderr.decode().strip())
        return done.stdout
    head = dict(AGENT, **({"Content-Type": "application/json"} if data else {}))
    with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=head), timeout=600) as answer:
        return answer.read()

def save(name, body):
    (RAW / name).write_bytes(body)
    print(f"{name:32} {len(body):>10} bytes")

def run(jobs):
    for name, url in jobs:
        if (RAW / name).exists() and not FRESH: continue
        try: save(name, get(url))
        except Exception as error: print(f"{name:32} FAILED {error}")
        time.sleep(2)

def bls():
    for first in (2015, 2025):
        name = f"bls-{first}.json"
        if (RAW / name).exists() and not FRESH: continue
        body = json.dumps({"seriesid": BLS, "startyear": str(first), "endyear": str(first + 9)}).encode()
        save(name, get("https://api.bls.gov/publicAPI/v1/timeseries/data/", body)); time.sleep(2)

def acs_old():
    """Tables of 2018 and 2019 (the table on single occupations does not exist before 2018).
    Until 2019 a table sits inside numbered sequence files. The label file says in which."""
    for year in range(2015, 2020):
        labels = RAW / f"acs-labels-{year}.txt"
        while not labels.exists(): time.sleep(2)
        rows = [r for r in csv.reader(labels.read_text("latin-1").splitlines()) if len(r) > 7 and r[1] == "B24114"]
        for part in sorted({r[2] for r in rows}):
            name = f"acs-{year}-{part}.zip"
            if (RAW / name).exists() and not FRESH: continue
            save(name, get(f"{CENSUS}{year}/data/1_year_seq_by_state/UnitedStates/{year}1us{part}000.zip")); time.sleep(2)

def claude():
    """1.9 GB are read line by line, only the lines on whole countries are kept."""
    name = "claude-use.csv"
    if (RAW / name).exists() and not FRESH: return
    url = "https://huggingface.co/datasets/Anthropic/EconomicIndex/resolve/main/v1.0/claude_ai.csv"
    kept, lines = [], 0
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=600) as answer:
        for line in answer:
            lines += 1
            if lines == 1 or (b",country,overall," in line and (b",usage_pct," in line or b",usage_per_capita_index," in line)): kept.append(line)
    save(name, b"".join(kept)); print(f"claude-use.csv: {lines} lines read, {len(kept) - 1} kept")

RAW.mkdir(parents=True, exist_ok=True)
threads = [threading.Thread(target=run, args=(jobs,)) for jobs in JOBS.values()] + [threading.Thread(target=f) for f in (bls, acs_old, claude)]
for t in threads: t.start()
for t in threads: t.join()
with open(HERE / "ai-copies.csv", "w", newline="") as out:
    w = csv.writer(out, lineterminator="\n"); w.writerow(["file", "fetched", "bytes", "sha256"])
    for f in sorted(p for p in RAW.iterdir() if p.is_file()):
        w.writerow([f.name, datetime.date.fromtimestamp(f.stat().st_mtime), f.stat().st_size, hashlib.sha256(f.read_bytes()).hexdigest()])
