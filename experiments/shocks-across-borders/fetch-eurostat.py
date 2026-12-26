"""Eurostat tables, read once and kept in data/raw (delete a file to read it again). Usage: python3 fetch-eurostat.py energy | germany
energy: imports of gas, oil and solid fuels from Russia, from an origin not named, and in all, and energy balances, 2021, every country Eurostat has.
germany: Germany's trade in goods with single partners (Comext), all goods and energy and chips, 2024 and 2025; energy balance; GDP."""
import json, os, subprocess, sys, time, urllib.parse
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "raw"); os.makedirs(RAW, exist_ok=True)
B = "https://ec.europa.eu/eurostat/api/"
MAIN, COMEXT = B + "dissemination/statistics/1.0/data/", B + "comext/dissemination/statistics/1.0/data/"
def get(name, base, table, **q):
    f = os.path.join(RAW, f"eurostat-{name}.json")
    if not os.path.exists(f):
        url = base + table + "?" + urllib.parse.urlencode({"format": "JSON", "lang": "EN", **q}, doseq=True)
        d = subprocess.run(["curl", "-sSfL", "-m", "180", "--retry", "2", url], check=True,
            capture_output=True).stdout  # curl: it checks the certificate with the system's list
        json.loads(d); open(f, "wb").write(d); time.sleep(2)
    d = json.load(open(f)); print(name, d.get("updated"), len(d["value"]), flush=True)
if sys.argv[1] == "energy":
    who = ["RU", "NSP", "TOTAL"]
    get("gas-2021", MAIN, "nrg_ti_gas", time=2021, partner=who, siec="G3000", unit="TJ_GCV")
    get("oil-2021", MAIN, "nrg_ti_oil", time=2021, partner=who, siec=["O4000XBIO", "O4100_TOT", "O4600XBIO"], unit="THS_T")
    get("solid-2021", MAIN, "nrg_ti_sff", time=2021, partner=who, unit="THS_T")
    get("balance-2021", MAIN, "nrg_bal_c", time=2021, nrg_bal=["GAE", "NRGSUP", "IMP", "EXP"], siec=["TOTAL", "G3000", "O4000XBIO", "C0000X0350-0370"],
        unit="TJ")
else:
    partners = ["US", "CN", "TW", "RU", "SA", "AE", "QA", "KW", "BH", "OM", "IQ", "IR", "NO", "NL", "BE", "WORLD", "EXT_EU27_2020", "INT_EU27_2020"]
    goods = ["TOTAL", "27", "2701", "2709", "2710", "2711", "8541", "8542"]
    for flow in ("1", "2"):
        for g in goods:
            get(f"de-trade-{flow}-{g}", COMEXT, "ds-045409", freq="A", reporter="DE", partner=partners, product=g, flow=flow,
                indicators=["VALUE_IN_EUROS", "QUANTITY_IN_100KG"], time=[2021, 2024, 2025])
    get("de-gdp", MAIN, "nama_10_gdp", geo="DE", na_item="B1GQ", unit="CP_MEUR", time=[2021, 2024, 2025])
    get("de-balance", MAIN, "nrg_bal_c", geo="DE", nrg_bal=["GAE", "NRGSUP", "IMP", "EXP", "PPRD"], siec=["TOTAL", "G3000", "O4000XBIO", "C0000X0350-0370"],
        unit="TJ",
        time=[2021, 2023, 2024, 2025])
    get("de-gas", MAIN, "nrg_ti_gas", geo="DE", siec=["G3000", "G3200"], unit="TJ_GCV", time=[2021, 2023, 2024, 2025])
    get("de-oil", MAIN, "nrg_ti_oil", geo="DE", siec=["O4000XBIO", "O4100_TOT", "O4600XBIO"], unit="THS_T", time=[2021, 2023, 2024, 2025])
    get("de-solid", MAIN, "nrg_ti_sff", geo="DE", siec=["C0000X0350-0370"], unit="THS_T", time=[2021, 2023, 2024, 2025])
