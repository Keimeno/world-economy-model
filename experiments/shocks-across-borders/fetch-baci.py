"""Trade in goods between countries: CEPII, BACI, edition 202601, goods list HS92. The whole file has 2.4 GB, so only the years needed are read out of
the zip on the server. Usage: python3 fetch-baci.py 2000 [2007 2021 2024 | names]   (each year can run on its own)"""
import io, os, sys, urllib.request, zipfile, shutil
URL = "https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS92_V202601.zip"
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "raw"); os.makedirs(RAW, exist_ok=True)
class Remote(io.RawIOBase):
    def __init__(self): self.at = 0; self.size = int(urllib.request.urlopen(urllib.request.Request(URL, method="HEAD"), timeout=60).headers["Content-Length"])
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.at
    def seek(self, n, how=0): self.at = n if how == 0 else self.at + n if how == 1 else self.size + n; return self.at
    def readinto(self, b):
        if self.at >= self.size: return 0
        end = min(self.at + len(b), self.size) - 1
        d = urllib.request.urlopen(urllib.request.Request(URL, headers={"Range": f"bytes={self.at}-{end}"}), timeout=300).read()
        b[:len(d)] = d; self.at += len(d); return len(d)
z = zipfile.ZipFile(io.BufferedReader(Remote(), 8 << 20))
for want in sys.argv[1:]:
    for n in z.namelist():
        if (f"_Y{want}_" in n) or (want == "names" and ("country" in n.lower() or "readme" in n.lower())):
            to = os.path.join(RAW, os.path.basename(n))
            if not os.path.exists(to):
                with z.open(n) as a, open(to + ".part", "wb") as b: shutil.copyfileobj(a, b, 4 << 20)
                os.rename(to + ".part", to)
            print(to, os.path.getsize(to), flush=True)
