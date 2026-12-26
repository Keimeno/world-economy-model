"""Fetches the three files that hold the list of budget changes, slowly, into data/ (stays out of git, see SOURCES.md).
Usage: python3 fetch.py      then: python3 read-cases.py, node outcomes.ts
The IMF's own site refuses scripts (status 403), so its paper and data file are not asked for here."""
import hashlib, os, subprocess, time, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "data")
FILES = {
    "zenodo-25228811.xlsx": ("https://zenodo.org/api/records/25228811/files/Replication_Data.xlsx/content",
        "3006c7058045899b99bce5f6981a572e079d80da118be8c1678868eb598f9150"),
    "banque-de-france-wp764.pdf": ("https://www.banque-france.fr/system/files/2023-03/wp764.pdf",
        "a0f4641679d1b371a8ee6833d2332c203b5e54c1b1fec4ed057f30b79b226b11"),
    "carriere-swallow-david-leigh-2019.pdf": ("https://lagv2019.sciencesconf.org/243932/document",
        "4495bfc6f25b9beb8fec0cc4fa074b304dc42a2ba3813f4b3d115ed57664ccc7"),
}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, (url, expected) in FILES.items():
        path = os.path.join(OUT, name)
        if not os.path.exists(path):
            request = urllib.request.Request(url, headers={"User-Agent": "economy-model-data-reader"})
            body = urllib.request.urlopen(request, timeout=120).read()
            open(path, "wb").write(body); time.sleep(2)
        found = hashlib.sha256(open(path, "rb").read()).hexdigest()
        print(name, os.path.getsize(path), "bytes", "same as on 26 December 2026" if found == expected else f"CHANGED: {found}")
        if name.endswith(".pdf"):
            text = subprocess.run(["swift", os.path.join(HERE, "pdf-text.swift"), path], capture_output=True, text=True, check=True).stdout
            open(path[:-4] + ".txt", "w").write(text)
    paper = os.path.join(OUT, "carriere-swallow-david-leigh-2019")
    table = subprocess.run(["swift", os.path.join(HERE, "pdf-text.swift"), paper + ".pdf", "17"], capture_output=True, text=True, check=True).stdout
    open(paper + "-table-1.txt", "w").write(table)
