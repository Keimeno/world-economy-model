---
id: baqaee-farhi-network-model
title: A world model with 40 countries and 30 industries can be solved by adding up many small steps, and the code is public
topic: macro-models
questions: [build, scale]
level: [world, country, sector]
places: [world]
kind: model
result: In a 40-country, 30-industry model, leaving out supplier links halves the cost of higher trade barriers, and wages that cannot fall roughly double it.
meaning: Use this method for our linked core. Start from the world input-output table, apply a shock in many small steps, and make two things switchable from the start, supplier links and wages that cannot fall.
trust: B
trust_why: Published in a leading journal that checked the code; the numbers illustrate the method and are not tested against an event here.
read: part
source: Baqaee and Farhi, Networks, Barriers, and Trade, Econometrica 92 (2)
year: 2024
url: https://par.nsf.gov/servlets/purl/10512118
checked: 2026-12-25
tags: [input-output, trade, supply-chains, open-source, method]
scope: 40 countries plus the rest of the world, all linked
detail: before-and-after comparison, no time path; 30 industries, four inputs per country (capital and three skill levels of labour)
open: yes
language: MATLAB
licence: not stated on the journal page; code archived at Zenodo (10.5281/zenodo.10459782)
tested: not in this paper; used as it was for the end of Russian gas to Germany in 2022 it gave a loss of 0.2 to 0.3% of GDP, which its users called likely too low because gas had no line of its own (see german-gas-stop)
---

## What they did

The authors describe how any shock (a tariff, a lost supplier, a fall in productivity) moves through a world of linked
industries, using only spending shares and a few numbers for how easily buyers can switch. They set the model to the
World Input-Output Database for 2008 and raised all trade costs by 60%.

## What they found

- Instead of solving one huge set of equations at once, they solve for a tiny shock, update the shares and repeat. They
  report that this is faster and more stable for large models.
- Supplier links double the cost of trade shocks for the world, because goods cross borders several times.
- If capital and workers cannot change industry (the short run), losses grow, most of all in small open countries.
- If wages cannot fall and the central bank holds prices steady, unemployment appears and losses roughly double. A model
  with full employment by assumption cannot show this.

## Limits

No path over time, no government budget, no household groups. The result depends on how easily goods replace each other,
and those numbers come from other studies. Thirty industries can hide the one input that matters, as gas showed in 2022.
The trade table is from 2008, so a new version should use the OECD tables.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cost of trading across borders | +60% | world trade as a share of GDP | -22 | points |  |  | world | lasting | from 30% to 8%, the level of the 1960s |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| cost of trade barriers without supplier links, compared with the full model | 0.5 | times |  |  | world | 2008 data | about |
| cost of trade barriers with wages that cannot fall, compared with the full model | 2 | times |  |  | world | 2008 data | about |
