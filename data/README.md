# Official figures

Offices correct old numbers and overwrite them. So we keep every version we have seen.

| Where | What | In git |
| --- | --- | --- |
| `sources/<office>/<table>.json` | one short description per table: link, licence, which columns become which measures | yes |
| `copies.csv` | every copy with date and checksum | yes |
| `raw/` | the copies themselves, never changed | no |
| `model.db` | the newest copies in one database, can be built again at any time | no |

```bash
node tools/data.mjs fetch      # new copy only if the content changed
node tools/data.mjs build
node tools/data.mjs check      # do births, deaths and migration add up, do districts sum to the country
node tools/data.mjs show DE-16054 population
```

## What is in it for the world

About 4.9 million figures from 52 tables, read into one database in 13 seconds.

| Source | What | Where |
| --- | --- | --- |
| World Bank, 30 tables | people, births, deaths, migration, output, prices, jobs, trade, debt, taxes, inequality, poverty, internet, military | 217 countries, 1960 to 2025 |
| Eurostat, 15 tables | the tables listed for Germany below | 36 countries, districts from 2000 |
| OECD, 4 tables | output and people | regions of 20 countries outside Eurostat, from 2000 |
| US Census Bureau and Bureau of Economic Analysis, 3 tables | people, births, deaths, migration, output | 3,144 counties, from 2001 and 2010 |

`node tools/data.mjs check` compares parts with the whole for every country. In 99.9% of the cases people by age in the districts sum to the country.

- **Jumps:** `node tools/data.mjs jumps` lists years in which a country's population leaves its usual path. Some are real (China 1961, Rwanda 1994, Ukraine 2022), others only correct the count: the census of
  2011 took 1.6 million people out of Germany's figures, those of Saudi Arabia several million. A model must not learn from the second kind. Japan 1970 (growth of 0.4% in the middle of a boom) looks like two
  joined series, too, and is not confirmed yet.
- **Different days:** `population` is counted on 1 January, `population_midyear` in the middle of the year. Never mix them.
- **Connecticut** has new counties since 2022; the figures under the new codes are left out. Regions that changed since 2021 (Netherlands, Portugal, Latvia) lack some older years.

## What is in it for Germany

| Table | Finest place | Years | Measures | Eurostat |
| --- | --- | --- | --- | --- |
| Economic output by district | district | 2000 to 2023 | `gdp`, `gdp_per_person` | `nama_10r_3gdp` |
| Jobs by industry and district | district | 2000 to 2024 | `jobs` | `nama_10r_3empers` |
| People by age group and sex, down to districts | district | 2014 to 2025 | `people_by_age` | `demo_r_pjangrp3` |
| Population change by district: births, deaths, migration | district | 2000 to 2025 | `population`, `births`, `deaths`, `net_migration`, `population_change` | `demo_r_gind3` |
| Value added by industry and district | district | 2000 to 2023 | `value_added` | `nama_10r_3gva` |
| Household income by state | state | 2012 to 2023 | `income_per_person` | `nama_10r_2hhinc` |
| Life expectancy by state | state | 2002 to 2024 | `life_expectancy_at_birth` | `demo_r_mlifexp` |
| People by single year of age, by state since 1990 | state | 1990 to 2025 | `people_by_year_of_age` | `demo_r_d2jan` |
| Unemployment rate by state, from surveys | state | 1999 to 2025 | `unemployment_rate` | `lfst_r_lfu3rt` |
| Births per woman by country | country | 2000 to 2024 | `births_per_woman` | `demo_find` |
| Consumer prices by country | country | 1996 to 2025 | `consumer_prices` | `prc_hicp_aind` |
| Economic output by country | country | 1991 to 2025 | `gdp`, `gdp_volume` | `nama_10_gdp` |
| Employment rate by country | country | 2009 to 2025 | `employment_rate` | `lfsi_emp_a` |
| Population change by country since 1960 | country | 1960 to 2026 | `population`, `births`, `deaths`, `net_migration`, `population_change` | `demo_gind` |
| Public debt and deficit by country | country | 1995 to 2025 | `public_debt`, `public_balance` | `gov_10dd_edpt1` |

Eurostat has no unemployment by district and nothing by district before 2000. The federal institute BBSR offers both in one file with fixed borders since 1995
(INKAR, 434 MB, not fetched yet).

## Rules

- **West and East:** before 1991 Eurostat's plain code for Germany counts only the West. We take the series that includes the East, and never the other one.
- **A new table** is one new file in `sources/`. **A new office** also needs a reader in `tools/data.mjs`.
- **Borders:** a district that was given a new code keeps its place, and the years before are marked `old`. A dissolved district whose figures are already inside its successor is
  marked `inside ...` and must not be added up.
- **Known gaps:** Eurostat has no figures before the reform for the districts merged in Saxony-Anhalt (2007), Saxony (2008), Aachen (2009), Mecklenburg-Vorpommern (2011) and
  Göttingen (2016). Its state totals for births, deaths and migration miss the national total by up to 122 people in some years from 2003 to 2006.
- **Backup:** the copies exist only on one Mac. They need a second place before regular fetching starts.
