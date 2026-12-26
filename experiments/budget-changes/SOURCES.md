# Sources of the experiment on budget changes

All read on 26 December 2026. No outcome was tested, averaged or plotted. Order: `python3 fetch.py`, `python3 read-cases.py`, `node outcomes.ts` (from this
folder; reading the PDFs needs a Mac).

## The list of budget changes

The list was made by Adler, Allen, Ganelli and Leigh (2024), *An Updated Action-based Dataset of Fiscal Consolidation*, IMF working paper 24/210, doi
10.5089/9798400289811.001. **Our script could not open it.** The IMF's site and its eLibrary both answered with status 403 (refused). We did not try to get
around that. One author's page ([cianallen.org/research](https://www.cianallen.org/research)) links a data file, `wp24210.zip`, on the same IMF site, so it
was not asked for either. A person can open both in a browser. These copies and forerunners stand in for it:

| What | Source | Table | Years | Cases | Licence |
| --- | --- | --- | --- | --- | --- |
| 17 rich countries, the 2024 list itself | Replication package of a study on the wage share, [Zenodo 25228811](https://zenodo.org/records/25228811), file `Replication_Data.xlsx` | sheet `data`: `imf_total`, `imf_tax`, `imf_spending`; its notes say: Table A1 of Adler et al. | 1978 to 2019 | 241 | package CC BY 4.0, but the series "remain subject to the terms of use of their providers", so IMF terms |
| 14 countries in Latin America and the Caribbean, sizes | Banque de France [working paper 764](https://www.banque-france.fr/system/files/2023-03/wp764.pdf), made from David and Leigh (2018), IMF working paper 18/94 | Table B.1: announced, and "credibility" (done minus announced). We add the two and get what was done | 1989 to 2016 | 76 used | none stated |
| The same 14 countries, which cases count | Carrière-Swallow, David and Leigh, [conference paper of 2019](https://lagv2019.sciencesconf.org/243932/document), the makers of the 2018 list | headings of appendix II; Table 1 as a check | 1989 to 2016 | 76 | none stated |

The list stays in `data/cases.csv`, out of git. `fetch.py` holds the checksums of the three files.

**Checks**

- Finland 2015: 1.0, of which 0.35 taxes and 0.65 spending, as expected.
- Taxes plus spending give the total in all 317 cases (at most 0.011 off).
- Rich countries: 241 cases up to 2019. The paper counts 242 up to 2020.
- Latin America: 76 cases, as the authors say. Their Table 1 is a picture; read by script, it has the same 76 cases, and no total is more than 0.05 from ours.
- 317 of the 324 cases are here. Seven are missing: one in the rich countries (by subtraction in 2020) and six in Latin America (by subtraction 2017 to 2020,
  unless the 2024 list also changed older years; we cannot see that).

**Cases per country**

| Rich | | Latin America and the Caribbean | |
| --- | --- | --- | --- |
| Australia | 10 | Argentina | 2 |
| Austria | 11 | Bolivia | 3 |
| Belgium | 16 | Brazil | 1 |
| Canada | 19 | Chile | 8 |
| Denmark | 8 | Colombia | 6 |
| Finland | 12 | Costa Rica | 9 |
| France | 16 | Dominican Republic | 5 |
| Germany | 19 | Ecuador | 3 |
| Ireland | 13 | Guatemala | 6 |
| Italy | 17 | Jamaica | 8 |
| Japan | 15 | Mexico | 3 |
| Netherlands | 16 | Paraguay | 8 |
| Portugal | 12 | Peru | 5 |
| Spain | 16 | Uruguay | 9 |
| Sweden | 7 | | |
| United Kingdom | 16 | | |
| United States | 18 | | |
| **Together** | **241** | **Together** | **76** |

**Known weak points of the list**

- 18 cases (9 in each group) have a minus sign: an earlier tax rise ran out, or taxes were cut for the long run. They are part of the original list.
- One case has no figure in the French table. The script reads it from the authors' own sentence (a tax cut, partly made up for by an earlier package).
- In three cases the French table gives only the net amount where the authors name both a tax and a spending side. Total and larger side are the same.
- By our split 54 Latin American cases are mostly taxes, 19 mostly spending and 3 equal. The authors write 55, 18 and 3. One case differs, and we do not know
  which.
- The table names 15 more country-years. They are announcements that were not carried out, cancelled out or came after 2016, and are not in the authors' 76,
  so they are left out.

**Looked at and not used:** the paper of the Inter-American Development Bank (IDB-WP-1668; the site refused, status 403); the Bocconi database of adjustment
plans (16 countries to 2014, other definitions, not needed); Zenodo 25310589 (closed).

## Growth

World Bank, World Development Indicators, `NY.GDP.MKTP.KD.ZG`, growth of real GDP in % against the year before. Copy of 25 December 2026 in `data/model.db`
(checksum in [data/copies.csv](../../data/copies.csv)). Licence CC BY 4.0. Today's figures, revised since. 31 economies, 1968 to 2023, no year missing.

| File | What | Rows |
| --- | --- | --- |
| `parts.csv` | country, group, part | 31 |
| `outcomes.csv` | growth, learning and choosing countries | 1,344 |
| `locked-outcomes.csv` | growth, locked countries. Do not open; only the scoring script reads it, once | 392 |
