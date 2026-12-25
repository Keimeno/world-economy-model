"""Reads old editions of the IMF World Economic Outlook from DBnomics (db.nomics.world, public, no key).
Each edition holds the IMF's estimates of the past and its forecasts as published at that time.
Usage: python3 fetch.py            writes data/<edition>_<indicator>.json as {country: {year: value}} and data-world/
The files are not in the repository: the IMF asks for permission before complete files are copied in bulk. This script reads
them once, slowly, for your own use. Source: International Monetary Fund, World Economic Outlook Database, editions April
2008 to April 2025, https://www.imf.org/en/Publications/WEO, through DBnomics."""
import json, os, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "data")
EDITIONS = [f"{y}-{m}" for y in range(2008, 2026) for m in ("04", "10") if f"{y}-{m}" not in ("2011-10", "2025-10")]
INDICATORS = {"NGDP_RPCH": "real growth, %", "PCPIPCH": "inflation, %", "LUR": "unemployment, %",
              "GGXWDG_NGDP": "public debt, % of GDP", "GGXCNL_NGDP": "budget balance, % of GDP",
              "GGSB_NPGDP": "structural budget balance, % of potential GDP"}
def get(edition, indicator, table="WEO"):
    q = urllib.parse.quote(json.dumps({"weo-subject": [indicator]}))
    url = f"https://api.db.nomics.world/v22/series/IMF/{table}:{edition}?dimensions={q}&observations=1&limit=1000"
    docs = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "forecast-backtest/0.1"}), timeout=90))["series"]["docs"]
    name = lambda d: d["dimensions"]["weo-country"] if table == "WEO" else d["series_name"].split(" – ")[0]
    return {name(d): {p: v for p, v in zip(d["period"], d["value"]) if isinstance(v, (int, float))} for d in docs}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for e in EDITIONS:
        for i in INDICATORS:
            f = os.path.join(OUT, f"{e}_{i}.json")
            if os.path.exists(f): continue
            for attempt in range(4):
                try:
                    d = get(e, i); json.dump(d, open(f, "w")); print(e, i, len(d), flush=True); break
                except Exception as err:
                    print("retry", e, i, repr(err)[:90], flush=True); time.sleep(4 * (attempt + 1))
            time.sleep(0.4)
    os.makedirs(OUT + "-world", exist_ok=True)
    for e in EDITIONS:  # growth of the world and of groups of countries
        f = os.path.join(OUT + "-world", f"{e}.json")
        if not os.path.exists(f): json.dump(get(e, "NGDP_RPCH", "WEOAGG"), open(f, "w")); print(e, "world", flush=True); time.sleep(1)
