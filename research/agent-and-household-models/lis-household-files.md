---
id: lis-household-files
title: Comparable household files exist for 52 countries, but commercial use is forbidden
topic: agent-and-household-models
questions: [data, scale]
level: [household, person]
places: [world]
kind: dataset
result: LIS in Luxembourg holds household income files for 52 countries from 1963 to 2025; users outside the 17 paying countries pay up to 3,000 euros a year, and commercial use is never permitted.
meaning: Do not build the product on these files; take published tables by income group for our weights, and use LIS only through a research partner to check the result.
trust: A
trust_why: Long-running archive of official surveys, paid for among others by the OECD, the IMF and the World Bank; access rules read on its own pages.
read: full
source: LIS Cross-National Data Center in Luxembourg, LIS Database and LISSY eligibility pages
year: 2026
url: https://www.lisdatacenter.org/data-access/lissy/eligibility/
checked: 2026-12-25
tags: [household-survey, income, inequality, microdata, access, licence]
coverage: 52 countries, high and middle income
detail: Persons and households with income by source, taxes, work, education and family; partner archives for wealth (LWS) and spending (LCS, test version since September 2026)
span: 1963-2025, every few years or yearly by country
updated: four times a year, latest December 2026 with 81 new files for ten countries
vintages: unknown, revisions are announced in the newsletter
licence: research and teaching only, no commercial use
access: on request, registration each year, programs run on their computers (LISSY)
key: yes
---

## What they did

LIS collects national household surveys and recodes them so that income, tax and family mean the same everywhere. Researchers
send programs to its computers and get tables back.

## What they found

- Free for students everywhere, for data providers and for researchers in paying countries: Australia, Belgium, Canada, Finland,
  France, Germany, Israel, Italy, Japan, Luxembourg, the Netherlands, Norway, South Korea, Spain, Sweden, the UK and the US.
- Others pay by the wealth of their country: 750, 1,500 or 3,000 euros a year.
- December 2026 added Germany 2023 and 2024, Poland up to 2024, Peru up to 2025 and Argentina for the first time.
- Public tables without registration: Key Figures and the DART viewer; Our World in Data shows income by tenth from the same
  source.

## Limits

- "Use of the microdata for commercial purposes is never permitted." A public tool that earns money cannot use them.
- The underlying surveys have the same holes as others: capital income and top earners are thin (note
  `eu-silc-income-coverage`).
- The UK's own survey (Family Resources Survey) has similar rules: free for registered research, commercial use only with
  consent of the owner or not at all, depending on the edition (seen only in search results).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Countries with comparable household files | 52 | countries |  |  | world | 2026 | LIS Database |
| Yearly fee for a researcher in a high-income country that does not contribute | 3000 | euros |  |  | world | 2026 | 750 per quarter |
| Yearly fee for a researcher in a low-income country | 750 | euros |  |  | world | 2026 |  |
