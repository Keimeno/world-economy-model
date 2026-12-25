# Pensions in payment and new pensions, Germany

Used by `cases/de/pensioners.ts`. All read on 2026-12-25. Tables are read by the scripts in `extract/` and checked by their printed sums. `raw/` holds the ministry's Excel files and stays out of the repository
(`.gitignore`); the scripts fetch them again. PDFs are kept by `tools/source.mjs`.

| File | What | Source | Pages | Made by |
| --- | --- | --- | --- | --- |
| `stock-by-age.csv` | number and average monthly amount of pensions on 1 July by sex and age, general pension insurance | stock statistics of the ministry (BMAS), 2012 to 2016 and 2021 to 2025 | below | `extract/stock-by-age.mjs` |
| `time-series.csv` | new pensions, stock and spending by year | "Rentenversicherung in Zeitreihen", October 2019 (DRV-Schriften 22) | column `page` | `extract/time-series.mjs` |
| `pension-values.csv` | pension value of 1 July, West and East, 1992 to 2019, German marks turned into euros | same book | 254 | `extract/pension-values.mjs` |
| `laws.csv` | what bills said they would cost, by part and year | Bundestag papers, address and page in each row | column `page` | typed, see below |

Pages are pages of the PDF, not printed numbers.

## Addresses

- Stock, PDF: `https://www.bmas.de/SharedDocs/Downloads/DE/Publikationen/Rentenbestandsstatistik-<year>.pdf?__blob=publicationFile&v=2`, state of 1 July of the year, printed about half a year later (2012: Bonn 2013).
  Men start on page 27 (2012), 26 (2013), 25 (2014 to 2016) for the West and 137, 136, 135 for the East; women follow on the next two pages, amounts 18 pages later.
- Stock, Excel: `https://www.bmas.de/SharedDocs/Downloads/DE/Rente/`, sheets `Tabelle_3` and `Tabelle_4`. File names are in the script. First 16 signs of the SHA-256 of the files read:
  2021 `88a6a7584df95005`, 2022 `f4bc7da72a065b0e`, 2023 `09a23564041de994`, 2024 `8543926b0ef2bdce`, 2025 `021896f9d945ca17`.
- Book: `https://www.bmas.de/SharedDocs/Downloads/DE/Rente/Kommission-Verlaesslicher-Generationenvertrag/deutsche-rentenversicherung-rentenversicherung-in-zeitreihen.pdf?__blob=publicationFile&v=1`

## Good to know

- **Age in the stock tables is the year minus the year of birth**, not completed years. The small birth year 1945 shows it: it stands at 67 in 2012 and at 80 in 2025.
- Amounts are what is paid out, after the pensioner's own health and care contributions.
- "DE-W" and "DE-E" until 2016, "DE" from 2021 on.
- Numbers of pensions in `time-series.csv` are higher than in `stock-by-age.csv` (old age 2012: 17.7 against 17.1 million). The table by age holds the general pension insurance only; the series seems to include the miners.
  Do not mix the two; the block takes a trend from one of them only. Spending in the series equals that of the general insurance in the pension reports.
- In `time-series.csv` some rows of 2014 and 2015 have the variant "without new mothers' pensions": women who got a first pension only because of the law of 2014 are left out.
- The figures of `laws.csv` for papers 18/909 and 19/4668 were typed from a picture of the page, because the table is not in the text. Read once by Claude Opus 5.6 and compared with the pictures
  in a second, separate reading by the same model on the same day: no difference.
  Costs include the health subsidy and are in money of the time of the bill, except the basic pension supplement (19/18473), which includes later rises.

## Gaps

- Stock by age for 2017 to 2020 exists only as scanned pages and was not read.
- Stock by age before 2012 was not found. The ministry's site answers with an empty file for earlier years, as it does for any year that does not exist.
