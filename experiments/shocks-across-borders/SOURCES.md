# Sources

All read on 26 December 2026. Raw files lie in `data/` (not in git). To build everything again:

```bash
bash fetch-files.sh census; bash fetch-files.sh batis; bash fetch-files.sh cepii; bash fetch-files.sh iea; bash fetch-files.sh owid; bash fetch-files.sh destatis
python3 fetch-baci.py names 2000 2007 2021 2024; python3 fetch-eurostat.py energy; python3 fetch-eurostat.py germany
python3 -I shrink.py goods; python3 -I shrink.py services; python3 -I shrink.py duties; python3 -I shrink.py tariffs
python3 exposures.py; python3 expected.py; python3 check.py; python3 germany.py; node outcomes.ts
```

`expected.py` needs the old editions of the IMF. They are looked for in `../../../economy-sim/backtests/imf-forecasts/data`; another folder can be named with
`IMF=...`.

| Used for | Source, table | Edition | Licence |
| --- | --- | --- | --- |
| goods to the US 2000, 2007, 2024; goods to Russia, Ukraine, Belarus 2021; fuels from Russia 2021; Germany's chips 2024 | CEPII, BACI, goods list HS92 | 202601, 22 January 2026 | Etalab 2.0 (open, with credit): Gaulier and Zignago (2010) |
| services to the US 2000 | OECD and WTO, BaTIS, older handbook (BPM5), total S200, balanced value | November 2017 | see below |
| services to the US 2007 | OECD and WTO, BaTIS, newer handbook (BPM6), total S, balanced value | November 2026 | see below |
| US duties 2024 and August 2025 | US Census Bureau, Merchandise Trade Imports, IMDB2412 and IMDB2508, file IMP_CTY | revised files of March 2026 | US government, free to use |
| check of the tariffs | CEPII, US Import Tariffs 2025-2026 (Guimbard 2026) | 7 September 2026 | CC BY-NC 4.0: stays in `data/` |
| check of the goods | US Census Bureau, imports by country, country.xlsx | December 2026 | US government, free to use |
| Russian share of energy, 43 countries | International Energy Agency, National Reliance on Russian Fossil Fuel Imports, figures behind the first chart | 27 July 2023 | CC BY 4.0 |
| Russian share of energy, 7 more countries; unnamed origins; Germany's energy | Eurostat, nrg_ti_gas, nrg_ti_oil, nrg_ti_sff, nrg_bal_c | October and December 2026 | free with credit |
| gas from Russia in Austria | Austrian Court of Audit, Erdgas - Versorgungssicherheit, BUND 2025/1, page 33: 83% in 2021 | 2025 | one figure quoted |
| all energy used, other countries | Our World in Data, energy data (Energy Institute, US Energy Information Administration) | file of 26 December 2026 | CC BY 4.0 |
| heat in one tonne of fuel | United Nations, International Recommendations for Energy Statistics, table 4.1 | 2017 | figures quoted |
| growth, consumer prices, GDP in dollars, people | World Bank, NY.GDP.MKTP.KD.ZG, FP.CPI.TOTL.ZG, NY.GDP.MKTP.CD, SP.POP.TOTL (`data/copies.csv`, copy of 25 December 2026) | 16 December 2026 | CC BY 4.0 |
| growth and prices expected | IMF, World Economic Outlook, April 2008, April 2021, April 2024, through DBnomics | as named | not passed on: stays in `data/` |
| Germany's trade 2025 | Federal Statistical Office, Außenhandelsrangfolge, sheet 51000-02, by country of origin | report of July 2026 | free with credit |
| Germany's GDP | Eurostat, nama_10_gdp | 23 December 2026 | free with credit |
| what a break would cost | the studies named in `germany.csv`, with page | as named | figures quoted |

- **BaTIS:** neither the page of the WTO nor the file names a licence, and the page with the OECD's terms refused our request. Published here are only shares
  of GDP worked out from it.
- **Not used:** UN Comtrade may not be passed on without permission. BACI is made from it and may be. The Census Bureau's interface wants a key; the same
  figures lie in its open files. The IPCC's page refused; the United Nations print the same heat values. Global Trade Alert has no open table by country that
  we found. The page of the Center for Global Development refused.

## Files

| File | What |
| --- | --- |
| `countries.csv` | 156 countries, their part (learn, choose, locked) and for which shocks they are complete (1 or 0) |
| `exposures.csv` | 160 countries of one million people or more; % of GDP, % of energy, tariffs in % and points |
| `expected-2001.csv` | average growth 1991 to 2000 and the number of years |
| `data/expected.csv` | growth and prices the IMF expected (not in git) |
| `outcomes.csv` | growth and prices of the learning and choosing countries |
| `locked-outcomes.csv` | the same for locked countries: for the scoring script alone |
| `germany.csv` | Germany's trade with five partners, and 44 figures from studies |

## How good the exposures are (`python3 check.py`)

- **Goods to the US:** the middle country has 100%, 104% and 100% (2000, 2007, 2024) of what US customs counted; 98 of 104, 99 of 112 and 107 of 117 countries
  lie within a quarter. Far off: Slovenia 2024 (18%, reason not checked), Azerbaijan 2007 (19%), Belarus 2007 (38%), Bolivia 2000 (twice as much).
- **US tariffs:** duties collected rose by 6.9 points in the middle country, the tariff by law by 10.5. The order of countries is similar, not the same (rank
  correlation 0.65).
- **Russian energy:** our own figure from trade data differs from the agency's by 1.9 points in the middle of 43 countries (rank correlation 0.79). It fails
  where pipeline gas is kept secret: Germany 11% instead of 31%.
