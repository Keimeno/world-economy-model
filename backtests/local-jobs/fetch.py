"""Reads employed persons by place and sector from Eurostat (nama_10r_3empers, public, no key) into data/.
Usage: python3 fetch.py"""
import os, subprocess, urllib.parse
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data"); os.makedirs(OUT, exist_ok=True)
for sector in ("TOTAL", "A", "B-E", "F", "G-J", "K-N", "O-U"):
    q = urllib.parse.urlencode({"format": "JSON", "lang": "EN", "wstatus": "EMP", "nace_r2": sector})
    url = f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10r_3empers?{q}"
    subprocess.run(["curl", "-sf", "-m", "180", url, "-o", f"{OUT}/emp_{sector}.json"], check=True); print(sector)
