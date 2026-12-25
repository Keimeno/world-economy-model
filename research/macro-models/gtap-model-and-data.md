---
id: gtap-model-and-data
title: GTAP publishes its whole world trade model and gives away editions of its data that are two versions old
topic: macro-models
questions: [build, data, scale]
level: [world, country, sector]
places: [world]
kind: model
result: The model behind much official trade analysis is printed in full with its code, and GTAP 10 (141 regions, 65 industries, years 2004 to 2014) is free to use, while the current GTAP 12 costs a company 10,000 US dollars.
meaning: Use the free GTAP 10 tables for 141 regions and 65 industries to build and backtest the linked core; copy the model's trade rules only after our own NAFTA replay, because in one replay the pattern by industry was right but total trade grew far too little.
trust: B
trust_why: Complete public documentation and the most widely used data of its kind; the model is a set of assumptions and this source reports no test against outcomes.
read: part
source: Corong, Hertel, McDougall, Tsigas and van der Mensbrugghe, The Standard GTAP Model, Version 7, Journal of Global Economic Analysis 2 (1)
year: 2017
url: https://www.ilr1.uni-bonn.de/en/research/research-groups/economic-modeling-of-agricultural-systems/media/cge_corong_et_al_2017.pdf
checked: 2026-12-25
tags: [trade, tariffs, input-output, world-model, free-data]
scope: the whole world, up to 141 regions in the free data (145 countries and 18 groups in GTAP 12)
detail: before-and-after comparison, no time path; 57 to 65 industries; one household per region; full use of workers and capital by default
open: yes (equations and code published with the paper)
language: GEMPACK; a GAMS version exists
licence: free use of data at least two versions old, with a citation; newer data is paid
tested: not in this source; a 2015 draft replayed NAFTA with 1992 data and found a match by industry of 0.86 (correlation) but too little growth in trade; made with hindsight
---

## What they did

Purdue University keeps one shared model and one shared database for trade analysis. This paper sets out every equation
of version 7: firms, households, governments, trade between each pair of regions, transport and taxes. Users change a
tax, tariff or productivity number and compare the world before and after.

## What they found

- For us the data matter more than the model. The [free archive](https://gtap.agecon.purdue.edu/databases/archives.asp) holds
  editions 3 to 10; the use of these is unrestricted if cited.
- [Prices for GTAP 12](https://www.gtap.agecon.purdue.edu/databases/pricing.asp): 10,000 US dollars for a company,
  8,000 for a government, 1,500 for one academic. It has reference years up to 2023.
- Goods from different countries count as imperfect copies of each other, and trade grows from today's shares. New
  products hardly appear, which is the reason Kehoe gives for the poor NAFTA predictions of models of this kind.
- GTAP itself did better when economists at the US trade commission
  [replayed NAFTA](https://www.gtap.agecon.purdue.edu/resources/res_download.asp?D_ID=7539) in 2015 with 1992 data: 0.86
  across 32 trade flows by industry, and the share of trade inside the bloc up 28.7% against about 25% in reality. Total
  trade grew far too little (US exports 11.0% against 39.2%). For a similar gap in another model the authors point to
  trade costs that fell worldwide. Details are in nafta-model-forecasts under past-events.
- Free relatives exist. The World Bank's [MANAGE-WB](https://github.com/worldbank/MANAGE-WB) (MIT licence, 2026) runs
  one country over many years and ships with GTAP 9 data. The OECD's METRO splits trade by use for 64 regions and 65
  industries; the [OECD reported](https://gtap.agecon.purdue.edu/events/Board_Meetings/2021/agencies/OECD.pdf) that
  version 3 was made public in 2020. Both need GAMS, a program with its own licence.

## Limits

No money, no central bank, no business cycle, and by default no unemployment. One household per region, so no view of
winners and losers. I found no comparison with real events in the paper.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| regions in the free GTAP 10 data | 141 | count |  |  | world | 2004, 2007, 2011, 2014 |  |
| industries in the free GTAP 10 data | 65 | count |  |  | world | 2004, 2007, 2011, 2014 |  |
| price of GTAP 12 for a company | 10000 | US dollars |  |  | world | 2026 | one-off, per version |
