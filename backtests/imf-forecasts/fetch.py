"""Reads old editions of the IMF World Economic Outlook from DBnomics (db.nomics.world, public, no key).
Each edition holds the IMF's estimates of the past and its forecasts as published at that time.
Usage: python3 fetch.py            writes data/<edition>_<indicator>.json as {country: {year: value}}"""
import json, os, sys, time, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "data")
EDITIONS = [f"{y}-{m}" for y in range(2008, 2026) for m in ("04", "10") if f"{y}-{m}" not in ("2011-10", "2025-10")]
INDICATORS = {"NGDP_RPCH": "real growth, %", "PCPIPCH": "inflation, %", "LUR": "unemployment, %",
              "GGXWDG_NGDP": "public debt, % of GDP", "GGXCNL_NGDP": "budget balance, % of GDP",
              "GGSB_NPGDP": "structural budget balance, % of potential GDP"}
def get(edition, indicator):
    q = urllib.parse.quote(json.dumps({"weo-subject": [indicator]}))
    url = f"https://api.db.nomics.world/v22/series/IMF/WEO:{edition}?dimensions={q}&observations=1&limit=1000"
    docs = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "forecast-backtest/0.1"}), timeout=90))["series"]["docs"]
    return {d["dimensions"]["weo-country"]: {p: v for p, v in zip(d["period"], d["value"]) if isinstance(v, (int, float))} for d in docs}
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
