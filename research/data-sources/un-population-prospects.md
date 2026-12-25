---
id: un-population-prospects
title: The UN gives one consistent population path for every country up to 2100
topic: data-sources
questions: [data]
level: [world, country, person]
places: [world]
kind: dataset
result: The 2024 edition covers 237 countries and areas with estimates since 1950 and projections to 2100, and it moved the world peak from 10.4 to just under 10.3 billion people within two years.
meaning: Use it as the common population input, load it from files because the service now asks for a token, and run a higher and a lower path as well.
trust: B
trust_why: Official source, but the UN pages refused automated reading, so details come from two other institutes.
read: part
source: United Nations Population Division, World Population Prospects 2024, as described by the Quality of Government Institute and Our World in Data
year: 2024
url: https://datafinder.qog.gu.se/dataset/wpp
checked: 2026-12-25
tags: [population, ageing, projections]
coverage: 237 countries and areas
detail: country, by age and sex, with births, deaths and migration
span: 1950 to 2100
updated: about every two years; last full edition July 2024, next one expected in July 2027
vintages: partly, earlier editions exist and others compare them, but we could not open the archive
licence: CC BY 3.0 IGO according to the UN's summary report (seen only in search results)
access: api, file
key: yes
---

## What they did

The UN rebuilds the population of every country from 1,910 censuses, birth and death records and 3,189 surveys, then projects
births, deaths and migration forward.

## What they found

- The peak of world population moved from 2086 (2022 edition) to 2084 (2024 edition). The 2019 edition still expected growth
  to 10.9 billion by 2100 without a peak.
- A call to the UN service without a token was refused. Files and copies at Our World in Data work without one.

## Limits

The next edition is later than the usual two years: Our World in Data expects it in July 2027. Migration swings most: net migration
out of Ukraine was about 5.7 million people in 2022 and 300,000 in 2023. For Europe, Eurostat has its own figures by district.
