---
id: synthetic-gb-small-areas
title: An artificial population of Britain matches official income estimates in 97% of the neighbourhoods checked
topic: agent-and-household-models
questions: [scale, data, accuracy]
level: [district, person]
places: [GB]
kind: dataset
result: Built from one survey and census tables for areas of about 1,200 adults, its average incomes lie inside the statistics office's margin in 696 of 715 neighbourhoods.
meaning: Local results down to neighbourhoods of about 8,000 people are defensible for income and work when local tables on age, education, work and housing go into the weights; for rare groups or smaller areas we should show none.
trust: B
trust_why: Peer-reviewed data paper with open code and a check against outside figures; the checks cover four city regions and the outside figures are themselves estimates.
read: part
source: Wu, Heppenstall, Meier, Purshouse and Lomax, A synthetic population dataset for estimating small area health and socio-economic outcomes in Great Britain, Scientific Data 9 (2022)
year: 2022
url: https://www.nature.com/articles/s41597-022-01124-9
checked: 2026-12-25
tags: [synthetic-population, small-area, income, health, census, survey]
coverage: England, Wales and Scotland, all census neighbourhoods (about 41,700)
detail: Single adults with all answers of a large household survey attached; no true households
span: 2018 in the paper, 2019-2021 in the newer edition
updated: once, with a newer edition for 2019 to 2021 (UK Data Service study 9277)
vintages: two editions exist side by side
licence: article CC BY 4.0; the survey answers need a UK Data Service registration
access: file (area averages on Figshare), on request for persons
key: yes
---

## What they did

Take a national survey of real people (Understanding Society) and official tables for each small area on age and sex, education,
work, marriage, origin, household type and housing. A search routine fills every area with copies of survey people until the
area's totals match the tables. Everything else the survey knows, such as income or health, comes along for free.

## What they found

- The tables that were fitted are matched almost perfectly (agreement of 0.985 to 1.000 on a scale where 1 is exact).
- Income was not fitted. Averages still lie inside the official margin in 97% of 715 areas of about 8,000 people in Greater
  Manchester, Sheffield and Cardiff.
- Poorer areas come out poorer: the link between modelled income and the official deprivation rank is 0.86 to 0.88.

## Limits

- The makers' [user guide](https://doc.ukdataservice.ac.uk/doc/9277/mrdoc/pdf/9277_user_guide_r4_clean.pdf) to the newer edition
  says that people are not grouped into real households, that the poorest areas may come out slightly too well off, and that
  answers unrelated to the fitted tables must be checked first. Taxes by household therefore need another method.
- Census tables of 2011 were scaled to 2018, so local change since then is missing. The figure of 1,200 adults per area is our
  arithmetic (over 50 million adults in 41,726 areas).
- Read through Europe PMC, because the publisher's page did not answer.
- Speed is no obstacle. A tool in Rust from the Alan Turing Institute builds a similar population for West Yorkshire (2.3
  million people) in about 30 seconds and for London (8.7 million) in about 13 minutes
  ([Salat and others 2023](https://eprints.whiterose.ac.uk/id/eprint/218733)).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Neighbourhoods where modelled income lies inside the official margin | 97 | % |  |  | GB | 2018 | 696 of 715 areas in England and Wales |
| Link between modelled income and official deprivation rank | 0.87 | rank correlation | 0.86 | 0.88 | GB | 2018 | England 0.87, Wales 0.88, Scotland 0.86 |
| Small areas filled with artificial people | 41726 | areas |  |  | GB | 2019-2021 | newer edition, over 50 million adults |
