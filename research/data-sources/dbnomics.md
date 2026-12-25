---
id: dbnomics
title: One free door opens more than a hundred official data providers
topic: data-sources
questions: [data, build]
level: [world, country, region, sector]
places: [world]
kind: dataset
result: DBnomics serves more than 1 billion series from over 100 official providers through one service without a key, but its IMF feed was last refreshed on 4 September 2025.
meaning: Use it as the first loading route and for old IMF editions, and check the refresh date of every provider before we trust a number.
trust: B
trust_why: Run by a research centre with open code, but it copies other people's data and some feeds are out of date.
read: part
source: Cepremap, DBnomics documentation and service (provider list read in December 2026)
year: 2026
url: https://docs.db.nomics.world/llms-full.txt
checked: 2026-12-25
tags: [loading, api, old-editions, country-data]
coverage: more than 100 national and international providers, more than 1 billion series
detail: whatever the provider publishes, from country totals to regions, sectors and products
span: depends on the provider
updated: once a day by default
vintages: partly, separate editions where the provider releases them (such as the IMF forecasts); other changes are archived
licence: same terms as the original provider; its own combined sets are under the Open Database License
access: api, file
key: no
---

## What they did

Cepremap, a French research centre, copies data from statistical offices, central banks and international bodies into
one common format. Small programs fetch each provider once a day. The code is open.

## What they found

- One format replaces a hundred different ones. The service is meant for chosen series, not for whole databases.
- Editions have their own code, for example `WEO:2008-10` for the IMF's October 2008 forecasts.
- Downloads from the website are capped at 1,000 series at a time and need an account. The service itself answered us without one.

## Limits

A provider's own licence still applies, so "free at DBnomics" does not mean "free for a product". A feed can stop without
notice: after the IMF moved its data in 2025, nothing newer than the April 2025 edition arrived. The documentation says past
changes are archived, but the pages we read do not explain how to fetch them.
