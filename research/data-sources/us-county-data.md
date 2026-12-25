---
id: us-county-data
title: US county data are free of copyright and very detailed
topic: data-sources
questions: [data, scale, ai]
level: [region, district, sector]
places: [US]
kind: dataset
result: Three federal agencies cover about 3,115 counties with GDP since 2001, pay and jobs for more than 95% of US jobs, and firms by industry, free and without a ban on commercial use.
meaning: Use the United States as the test bed for local effects, because output, jobs and pay by county are complete, long and free to use.
trust: A
trust_why: Official statistics; two of the three services were tested.
read: part
source: US Bureau of Labor Statistics (QCEW, OEWS), Bureau of Economic Analysis (GDP by county) and Census Bureau (County Business Patterns, LEHD)
year: 2026
url: https://www.bls.gov/cew/overview.htm
checked: 2026-12-25
tags: [usa, counties, jobs, wages, occupations, open-data]
coverage: United States, about 3,115 counties
detail: jobs and pay by county and detailed industry; about 830 occupations in about 530 areas; GDP by county for about 20 sectors
span: jobs and pay files from 1975, county GDP from 2001, business patterns by county from 1986, jobs by census block 2002 to 2024 for most states
updated: jobs and pay every quarter within six months; county GDP every December; occupations once a year
vintages: partly, BEA keeps previously published estimates, marked as for research only
licence: BLS and BEA material is public domain; Census data are open with a required notice and a ban on identifying anyone
access: api, file
key: yes
---

## What they did

- BLS counts jobs and pay from employers' insurance reports, and asks 1.1 million workplaces over three years about occupations.
- BEA builds county GDP from pay, business income and industry records, and scales it to the national total.
- The Census Bureau counts workplaces, staff and pay by county and postcode, and links homes and jobs by census block.

## What they found

- The BLS county file answered without a key. BEA needs a free key (100 calls a minute). The Census service has required a free key
  for all data calls since May 2026, and our call without one was refused.
- Occupations are published for areas, not for single counties, so the local AI model needs a step from area to county.

## Limits

Farms, railways, public offices and private households are missing from County Business Patterns. The Census page also warns that it is
under review, because the bureau is looking for a new way to hide single firms. County GDP uses national prices.
