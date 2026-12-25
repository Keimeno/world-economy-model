---
id: eu-climate-target-three-models
title: For one EU climate target, three official models range from a 0.4% loss to a 0.5% gain in GDP
topic: macro-models
questions: [parties, accuracy, build]
level: [world, country, sector]
places: [EU]
kind: review
result: Cutting EU emissions by 55% by 2030 changes GDP in 2030 by -0.39 to -0.27% in JRC-GEM-E3, by -0.29 to +0.13% in E-QUEST and by +0.19 to +0.50% in E3ME, depending mostly on what is done with the carbon money.
meaning: Make "is there spare capacity?" a visible switch in our engine, because it decides the sign here; report both settings for every investment programme instead of choosing one quietly.
trust: B
trust_why: Official impact assessment in which three teams used one baseline; no check against outcomes is possible yet.
read: part
source: European Commission, Stepping up Europe's 2030 Climate Ambition, Impact Assessment SWD(2020) 176, part 1
year: 2020
url: https://www.parlament.gv.at/dokument/XXVII/EU/31442/imfname_11003590.pdf
checked: 2026-12-25
tags: [climate, carbon-price, model-comparison, european-commission, investment, jobs]
---

## What they did

The Commission gave three models the same starting path and the same goal, then varied who gets the revenue from carbon
prices: households as a flat payment, lower labour taxes, lower sales tax or support for green investment.

## What they found

- JRC-GEM-E3 (46 countries and regions, 51 products) assumes the economy is already at full use, so extra investment
  has to push out something else. E3ME (61 regions) assumes idle resources and loans that add to spending. E-QUEST (two
  regions, theory-based) lies between.
- Within each model, using the revenue well moves GDP by 0.1 to 0.4 points, about as much as the choice of model.
- Jobs differ less in size: -0.26 to +0.45%.
- The gap between the first two shrinks in the long run, when the extra borrowing has to be paid back.

## Limits

All values are small next to normal forecast errors. None of the three is open in full. The EU's model inventory was
offline. A search excerpt of it says that GEM-E3 is checked mainly against similar models; it also ticks "yes" for a
comparison with real data, without details. An open relative, [OPEN-GEM](https://github.com/e3modelling/OPEN-GEM) (AGPL
licence), needs the GAMS program and paid GTAP 11 data. E3ME is closed; a [project page](https://paris-reinforce.epu.ntua.gr/detailed_model_doc/e3me-ftt) lists 33 sets of estimated
equations for 44 industries (70 in Europe), and its developers [say](https://arxiv.org/pdf/1707.04870) that an earlier
version followed the history of 1971-2007 fairly well, without giving error figures.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EU emission target | 55% cut by 2030, revenue to households | GDP | -0.39 | % |  |  | EU | 2030 | JRC-GEM-E3, full use of resources |
| EU emission target | 55% cut by 2030, revenue used to cut labour tax | GDP | -0.27 | % |  |  | EU | 2030 | JRC-GEM-E3 |
| EU emission target | 55% cut by 2030, revenue to households | GDP | 0.19 | % |  |  | EU | 2030 | E3ME, spare capacity |
| EU emission target | 55% cut by 2030, revenue for lower sales tax and efficiency | GDP | 0.50 | % |  |  | EU | 2030 | E3ME |
| EU emission target | 55% cut by 2030, revenue to households | GDP | -0.29 | % |  |  | EU | 2030 | E-QUEST |
| EU emission target | 55% cut by 2030, revenue for green investment | GDP | 0.13 | % |  |  | EU | 2030 | E-QUEST |
| EU emission target | 55% cut by 2030, revenue to households | jobs | -0.09 | % | -0.26 | 0.01 | EU | 2030 | E-QUEST in the middle, JRC-GEM-E3 low, E3ME high |
| EU emission target | 55% cut by 2030, lower labour tax for the low-skilled | jobs | 0.45 | % |  |  | EU | 2030 | E-QUEST |
