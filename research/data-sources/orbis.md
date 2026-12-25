---
id: orbis
title: Company accounts from Orbis are costly, uneven and fenced in
topic: data-sources
questions: [data]
level: [firm]
places: [world, EU]
kind: dataset
result: Orbis lists about 650 million companies, 48 million with detailed accounts; a UK authority pays 300,600 pounds for four years and five named users, and in Germany it covers on average 58% of factory output.
meaning: Skip it, because our engine works with sectors and places; use official sector tables, and single companies only where their filings are open.
trust: B
trust_why: Coverage was tested by researchers against official statistics; the price is a published public contract.
read: part
source: Kalemli-Özcan, Sørensen, Villegas-Sanchez, Volosovych and Yeşiltaş, How to Construct Nationally Representative Firm Level Data from the Orbis Global Database, Tinbergen Institute 2015-110, revised 2022
year: 2022
url: https://papers.tinbergen.nl/15110.pdf
checked: 2026-12-25
tags: [firms, cost, licence]
coverage: about 650 million companies worldwide
detail: single company, with accounts, staff and owners
span: not given; accounts appear about two years late
updated: monthly
vintages: partly, a separate historical product joins old editions; the normal one drops companies that stop reporting
licence: paid contract, results for internal use, limits on exports, no training of AI tools
access: on request
key: yes
---

## What they did

The researchers added up the sales of all manufacturing firms in Orbis and compared them with Eurostat's totals for 20 countries, 2001 to 2012.
The price comes from an answer to an information request, the size and terms from the library of WU Vienna.

## What they found

- Coverage differs because the law decides who must publish accounts: 84% in France, 71% in the UK, 58% in Germany, 42% in Finland.
- A simple download gives wrong pictures over time: firms that close or stop reporting vanish, and small firms are missing.
- The terms allow results built from transformed data to leave the company, as long as they do not compete with the seller's products.

## Limits

Coverage outside manufacturing was not tested. Prices are negotiated, so one contract is only a hint. Open alternatives are narrower: for listed
US companies the stock market authority offers all filings without a key, and for researchers the CompNet network offers averages built from
firm records in about 22 European countries (both read only in search results).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| share of factory output covered by Orbis | 58 | % | 48 | 90 | DE | 2001-2012 | average, lowest and highest year |
| share of factory output covered by Orbis | 84 | % | 79 | 96 | FR | 2001-2012 | average, lowest and highest year |
| share of factory output covered by Orbis | 71 | % | 62 | 89 | GB | 2001-2012 | average, lowest and highest year |
| price of an Orbis contract | 300600 | pounds for four years |  |  | GB | 2024-2028 | five named users, tax included |
