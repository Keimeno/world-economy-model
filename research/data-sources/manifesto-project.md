---
id: manifesto-project
title: The main source of coded party programmes is offline and may not be passed on
topic: data-sources
questions: [data, parties, language-models]
level: [country]
places: [world]
kind: dataset
result: The Manifesto Project has coded programmes of over 1,400 parties in more than 67 countries since 1945, but its site was closed for security reasons on 25 December 2026 and its terms forbid passing the data on.
meaning: Do not make the engine depend on it; read programmes from the parties' own sites, and use the coded data only to check our own reading.
trust: B
trust_why: The standard source in political science, with known debates about how evenly people coded the texts.
read: part
source: WZB Berlin Social Science Center, The Manifesto Project, and guide to its R package
year: 2026
url: https://wzb.eu/en/research/dynamics-of-political-systems/center-for-civil-society-research/projects/the-manifesto-project
checked: 2026-12-25
tags: [parties, programmes, licence, old-editions]
coverage: over 1,400 parties in over 67 countries on five continents
detail: each statement of a programme sorted into policy fields; many full texts, some with English translations
span: 1945 to today
updated: once a year
vintages: yes, older versions can be chosen by number (corpus 2025-1 was the newest we saw)
licence: free account with a key; passing the data on needs written approval; commercial use not addressed
access: api, file
key: yes
---

## What they did

Trained people split party programmes into statements and give each one a code for its topic. The share of each code shows what a
party stresses.

## What they found

- All data requests are sent to an email address until the site returns.
- The project also offers a language model that sorts programme text into its codes, a useful yardstick for our own reader.
- Fixed version numbers make results repeatable.

## Limits

The codes show how much a party talks about a topic, not how large a tax cut or a benefit is. For our engine that is the wrong unit: we
need the measure, the amount and the date. The ban on passing data on was read in a collection of licence terms kept by
journal data editors, because the project's own page could not be opened.
