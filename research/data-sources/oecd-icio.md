---
id: oecd-icio
title: OECD tables link 80 economies and 50 industries in one trade matrix
topic: data-sources
questions: [data, build, scale]
level: [world, country, sector]
places: [world]
kind: dataset
result: The 2025 edition covers 80 economies plus a rest-of-world block, 50 industries and every year from 1995 to 2022.
meaning: Make this the core of the trade and sector links; in our test with made-up numbers one shock through a table of this size took 0.2 seconds in plain JavaScript, so speed is no reason to simplify it.
trust: B
trust_why: One institution with an open method; the tables are balanced estimates, not counts.
read: part
source: OECD, Yamano and others, Development of OECD Inter-Country Input-Output Database and related indicators, 2025 edition
year: 2026
url: https://www.iioa.org/conferences/32nd/papers/files/5640_ICIO-tiva-ghg2025annex.pdf
checked: 2026-12-25
tags: [input-output, trade, sectors, supply-chains]
coverage: 80 economies (38 OECD members and 42 others) and the rest of the world; China and Mexico also split in two
detail: 50 industries, with purchases by households, governments and investors
span: 1995 to 2022
updated: 2023 edition, then 2025 edition
vintages: not confirmed whether old files stay online
licence: CC BY 4.0 (OECD default since July 2024)
access: api, file
key: no
---

## What they did

The OECD combines national supply and use tables (who sells what to whom inside a country) with trade figures, and adjusts them
until all flows match worldwide. Values are in current US dollars.

## What they found

- New in 2025: Angola, the United Arab Emirates, Congo (DR) and São Tomé and Príncipe. Farming, forestry and fishing are now
  separate, as are oil and gas, other mining, steel and other metals.
- The tables give the standard multiplier matrix: how much extra output each industry in each country must deliver when demand for
  one product rises.
- Greenhouse gas footprints for 1995 to 2022 use the same countries and industries.

## Limits

Two to four years behind the present, so recent changes such as new tariffs have to be added on top. Totals differ from national
accounts because goods that only pass through a country are removed. Computer services are one industry, too coarse for AI firms. The
OECD service already labels its value-added indicators "2026 edition": check for newer tables before loading.
