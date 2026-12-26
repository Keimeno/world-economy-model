#!/usr/bin/env python3
"""Loads the raw tables for the wave "robots" into data/robots. Prints file names and sizes only, never a figure.
  python3 -I experiments/technology-and-jobs/robots-fetch.py
UN Comtrade: the public part (no key), one year per request. ILO: people at work by industry, yearly.
The OECD refuses this kind of script (error 1010, 26 December 2026), so its national accounts are not used."""
import json, pathlib, time, urllib.error, urllib.request

OUT = pathlib.Path(__file__).resolve().parent / "data" / "robots"
OUT.mkdir(parents=True, exist_ok=True)
UN = "https://comtradeapi.un.org/public/v1"
ILO = "https://rplumber.ilo.org/data/indicator/?id={}&sex=SEX_T&classif1=ECO_AGGREGATE_TOTAL+ECO_AGGREGATE_MAN&timefrom=1990&timeto=2019&format=.csv"


def load(name, url, pause=4, check=None):
    path = OUT / name
    if path.exists() and path.stat().st_size:
        return
    request = urllib.request.Request(url, headers={"User-Agent": "python-urllib"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=180) as answer:
                body = answer.read()
            break
        except urllib.error.HTTPError as problem:
            if problem.code != 429 or attempt == 3:
                print(name, "refused", problem.code, url)
                return
            time.sleep(60)
    if check:
        check(name, body)
    path.write_bytes(body)
    print(name, len(body), "bytes")
    time.sleep(pause)


def complete(name, body):
    """The public part gives at most 500 rows. A full answer would mean that rows are missing."""
    answer = json.loads(body)
    if answer.get("error") or answer["count"] >= 500 or answer["count"] != len(answer["data"]):
        raise SystemExit(f"{name}: {answer.get('error')} {answer['count']} rows, not usable")


load("reporters.json", "https://comtradeapi.un.org/files/v1/app/reference/Reporters.json")
for year in range(1996, 2020):
    question = f"period={year}&partnerCode=0&partner2Code=0&cmdCode=847950&flowCode=M,X&customsCode=C00&motCode=0"
    load(f"trade-{year}.json", f"{UN}/preview/C/A/HS?{question}", check=complete)
    load(f"available-{year}.json", f"{UN}/getDA/C/A/HS?period={year}")
# People at work in factories (MAN) and in all industries (TOTAL): the ILO's yearly estimates (2EMP), and the years that countries really reported (TEMP).
for table in ("EMP_2EMP_SEX_ECO_NB_A", "EMP_TEMP_SEX_ECO_NB_A"):
    load(f"ilo-{table}.csv", ILO.format(table))
