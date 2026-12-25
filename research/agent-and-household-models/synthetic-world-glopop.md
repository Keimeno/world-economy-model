---
id: synthetic-world-glopop
title: A free artificial population covers the whole world by region, but knows income only as five groups
topic: agent-and-household-models
questions: [scale, data]
level: [world, region, household, person]
places: [world]
kind: dataset
result: GLOPOP-S lists 7.3 billion people in 2.0 billion households for 2015; 78 countries with 81% of all people rest on real surveys, while 99 countries are copied from similar ones with errors about ten times larger.
meaning: Use it as a first count of household types per region for countries where we have nothing better, never for tax amounts, and mark the 99 copied countries as rough.
trust: B
trust_why: Peer-reviewed, open data and code, with errors compared across cases; no check against outside figures on income or work.
read: part
source: Ton and others, A global dataset of 7 billion individuals with socio-economic characteristics, Scientific Data 11 (2024) 1096
year: 2024
url: https://doi.org/10.1038/s41597-024-03864-2
checked: 2026-12-25
tags: [synthetic-population, world, households, regions, open-data]
coverage: 177 countries, about 97% of the world's people
detail: Persons in households by region (first level below the country), with age, sex, education, household type and size, town or country, income fifth
span: 2015
updated: once, October 2024
vintages: none, single edition
licence: article CC BY-NC-ND 4.0; licence of the data not given in the part read
access: file, Harvard Dataverse (doi 10.7910/DVN/KJC3RH), code on GitHub
key: no
---

## What they did

A team led from VU Amsterdam took household surveys for 33 richer countries (LIS) and 45 poorer ones (DHS) and weighted them until
each region matched official shares by age, education and so on. Countries without a survey borrow from the three most
similar neighbours by level of development.

## What they found

- 7,335,881,094 people in 1,999,227,130 households.
- With a real survey and real regional tables the fit is best. Borrowing the survey from neighbours doubles or triples the
  error; guessing the regional tables makes it 10 to 12 times larger; guessing both, the usual case for the 99 countries,
  10 to 13 times. Regional tables matter more than the survey.
- Using only national figures is far worse in richer countries (150 times the error), so regions differ a lot.

## Limits

- Income appears only as five equal groups inside each country, so no tax can be calculated from it. Jobs and industries are
  missing.
- Base year 2015, before the pandemic.
- China and India need up to 500 gigabytes of memory to build; the finished files can be taken region by region.
- Read through Europe PMC, because the publisher's page did not answer.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Artificial people in the file | 7335881094 | people |  |  | world | 2015 |  |
| Artificial households in the file | 1999227130 | households |  |  | world | 2015 |  |
| Countries resting on real survey files | 78 | countries |  |  | world | 2015 | 81.4% of the world's people |
| Countries copied from similar ones | 99 | countries |  |  | world | 2015 | 15.7% of the world's people |
| Error when regional tables are guessed, against real ones | 12 | times | 10 | 12 | world | 2015 | 10 for poorer, 12 for richer countries |
