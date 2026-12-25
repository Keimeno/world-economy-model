"""Reads the official series behind the predictions from Eurostat (public, no key) into data/ as {series: {place: {year: value}}}.
Usage: python3 fetch.py"""
import json, os, subprocess, urllib.parse, collections
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "data"); os.makedirs(OUT, exist_ok=True)
B = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
ALL = "C10-S951_X_K"
FIRMS = {  # share of firms with 10 or more staff
    "firms: AI": ("isoc_eb_ain2", dict(indic_is="E_AI_TANY", unit="PC_ENT")),
    "firms: AI writing or reading text": ("isoc_eb_ain2", dict(indic_is="E_AI_TNLG", unit="PC_ENT")),
    "firms: cloud services": ("isoc_cicce_usen2", dict(indic_is="E_CC", unit="PC_ENT")),
    "firms: cloud accounting": ("isoc_cicce_usen2", dict(indic_is="E_CC_PFACC", unit="PC_ENT")),
    "firms: cloud customer data": ("isoc_cicce_usen2", dict(indic_is="E_CC_PCRM", unit="PC_ENT")),
    "firms: social media": ("isoc_cismtn2", dict(indic_is="E_SM1_ANY", unit="PC_ENT")),
    "firms: business software (ERP)": ("isoc_eb_iipn2", dict(indic_is="E_ERP1", unit="PC_ENT")),
    "firms: website": ("isoc_ciwebn2", dict(indic_is="E_WEB", unit="PC_ENT")),
    "firms: selling online": ("isoc_ec_eseln2", dict(indic_is="E_ESELL", unit="PC_ENT")),
}
PEOPLE = {"people: generative AI": ("isoc_ai_iaiu", dict(indic_is="I_IUAI", unit="PC_IND", ind_type="IND_TOTAL")),
          "people: generative AI at work": ("isoc_ai_iaiu", dict(indic_is="I_IUAIWP", unit="PC_IND", ind_type="IND_TOTAL"))}
def read(url):
    # curl, because Python's own certificate list on this Mac does not know Eurostat's issuer; the check stays on.
    d = json.loads(subprocess.run(["curl", "-sf", "-m", "90", url], capture_output=True, check=True).stdout)
    if "value" not in d: raise ValueError(str(d)[:120])
    ids, size = d["id"], d["size"]; pos = {k: {v: kk for kk, v in d["dimension"][k]["category"]["index"].items()} for k in ids}
    for i, v in d["value"].items():
        i, c = int(i), {}
        for k, s in zip(reversed(ids), reversed(size)): c[k] = pos[k][i % s]; i //= s
        yield c, v
def series(item):
    name, (table, f) = item
    if name.startswith("firms"): f = {**f, "nace_r2": ALL, "size_emp": "GE10"}
    out = collections.defaultdict(dict)
    try:
        for c, v in read(f"{B}{table}?{urllib.parse.urlencode({'format': 'JSON', 'lang': 'EN', **f})}"): out[c["geo"]][c["time"]] = v
    except Exception as e: return name, {"error": f"{table}: {repr(e)[:100]}"}
    return name, out
def jobs():
    out = collections.defaultdict(lambda: collections.defaultdict(dict))
    for c, v in read(f"{B}lfsa_egai2d?format=JSON&lang=EN&sex=T&age=Y15-74"): out[c["isco08"]][c["geo"]][c["time"]] = v
    return out
if __name__ == "__main__":
    with ThreadPoolExecutor(6) as ex:
        j = ex.submit(jobs); got = dict(ex.map(series, {**FIRMS, **PEOPLE}.items()))
        json.dump(got, open(f"{OUT}/use.json", "w")); json.dump(j.result(), open(f"{OUT}/jobs.json", "w"))
    for k, v in got.items(): print(k, v.get("error") or f'{len(v)} places, years {sorted({y for g in v.values() for y in g})}, EU {v.get("EU27_2020")}')
