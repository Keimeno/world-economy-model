---
id: eurostat-database
title: Eurostat is rich and open, but it overwrites its own past
topic: data-sources
questions: [data, accuracy, scale]
level: [country, region, sector, household]
places: [EU]
kind: dataset
result: Eurostat offers 7,752 tables through a free service, but keeps no old versions except for GDP, unemployment and industrial output.
meaning: Save a dated copy of every table we use from day one, and remove rows for countries outside Europe before any commercial use.
trust: A
trust_why: Official statistics with written rules on reuse; we counted the tables and tested the service ourselves.
read: part
source: Eurostat, service guide, copyright notice and table of contents (read on 25 December 2026)
year: 2026
url: https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction
checked: 2026-12-25
tags: [national-accounts, regions, jobs, licence, old-editions]
coverage: EU members, EFTA countries (Iceland, Liechtenstein, Norway, Switzerland) and candidate countries; other countries in some tables
detail: country, region down to the district (NUTS 3), sector and household group
span: depends on the table; yearly GDP from 1975 to 2025
updated: twice a day, at 11:00 and 23:00
vintages: no, with three exceptions: unemployment and industrial output since 2001, GDP of the EU and the euro area since October 2014
licence: free with credit, commercial use included, except figures for countries outside the EU, EFTA and the candidates, which must be removed first
access: api, file
key: no
---

## What they did

Eurostat gathers figures from national offices and publishes them in one database with a free service in several formats.

## What they found

- The guide says plainly that the database always holds the latest version and that past versions are neither kept nor documented.
- The exceptions are small. The GDP table stores editions with their release date, but only for the EU and the euro area as a
  whole. The unemployment and industry tables start in 2001.
- The reuse rules are generous for European figures. A company must first delete rows for countries such as the USA, Japan or China.

## Tables to load

| What | Code |
| --- | --- |
| GDP and its parts, yearly | `nama_10_gdp` |
| GDP, value added and jobs by small region | `nama_10r_3gdp`, `nama_10r_3gva`, `nama_10r_3empers` |
| trade between countries and industries (FIGARO) | `naio_10_fcp_ii1` to `naio_10_fcp_ii4` |
| incomes by tenth of the population, minimum wages | `ilc_di01`, `earn_mw_cur` |
| firms using AI by size, by sector, by large region | `isoc_e_aits`, `isoc_e_aitn`, `isoc_r_e_aitn` |
| old editions of GDP, unemployment, industrial output | `ei_na_q_vtg`, `ei_lm_m_vtg`, `ei_is_m_vtg` |

## Limits

We did not find a stated limit on calls. For old German figures use the OECD table of editions or the Bundesbank's real-time
data (its service can return figures by edition, but its start date is not given on the pages we read). The European Central Bank
keeps editions of euro area figures since January 2001 (search results only, its page did not answer).
