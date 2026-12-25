---
id: un-comtrade-baci
title: For trade by product take the cleaned French version, not the raw UN data
topic: data-sources
questions: [data]
level: [world, country, sector]
places: [world]
kind: dataset
result: BACI turns the two reports of exporter and importer into one flow for 200 countries and about 5,000 products from 1995 to 2024 under an open licence, while raw UN Comtrade data may not be passed on freely.
meaning: Use BACI for tariff and sanction questions by product, and UN Comtrade only inside the company to look at the newest months.
trust: B
trust_why: Public research centre with a published method; the raw figures are official customs data.
read: part
source: CEPII, BACI trade database, version 202601, and UN Comtrade policy on use
year: 2026
url: https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37
checked: 2026-12-25
tags: [trade, tariffs, products, licence]
coverage: 200 countries, all pairs
detail: about 5,000 products (six-digit customs codes) per pair of countries
span: 1995 to 2024
updated: last on 30 January 2026
vintages: partly, versions are dated (202601) and an archive is mentioned that we could not open
licence: BACI is under Etalab 2.0 (French open licence); UN Comtrade is for internal use, and raw records may be passed on only within narrow limits
access: api, file
key: no
---

## What they did

Exporter and importer rarely report the same value for one shipment. CEPII removes transport costs from the import side and gives
less weight to countries whose reports often disagree with their partners.

## What they found

- One file per version of the customs code, the longest from 1995.
- UN Comtrade needs a free account and key, with up to 100,000 records per call. Its rules allow internal modelling and AI use.
- Strongly changed figures (totals, shares, growth rates) may be shared without a fee. Raw records in a paid service need a licence.

## Limits

Goods only, no services. Two years behind the present. For links between industries the OECD or Eurostat tables come first: this set
is needed only once a question names a product, such as cars or steel.
