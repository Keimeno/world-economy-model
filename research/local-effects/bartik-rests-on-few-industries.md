---
id: bartik-rests-on-few-industries
title: Local estimates from industry mix rest on a handful of industries, not on national growth rates
topic: local-effects
questions: [build, accuracy]
level: [region, district, sector]
places: [US]
kind: critique
result: In the standard US case with 228 industries and 722 areas, national growth rates explain less than 1% of which industries drive the answer, and five industries led by oil and gas carry almost a third of the positive weight; in the China shock five of 397 industries carry almost half.
meaning: Treat every result we spread by industry mix as a comparison of places with more or less of a few industries, print those industries next to the result, and test whether these places were already on a different path before.
trust: B
trust_why: A proof plus worked examples by three economists, published in a leading journal and now standard practice; we read the 2018 draft.
read: part
source: Paul Goldsmith-Pinkham, Isaac Sorkin and Henry Swift, Bartik Instruments, What, When, Why, and How, draft of July 2018 (published in American Economic Review 110(8), 2020)
year: 2018
url: https://www.economics.utoronto.ca/index.php/index/research/downloadSeminarFile/15210
checked: 2026-12-25
tags: [shift-share, bartik, industry-mix, method, commuting-zones]
---

## What they did

The usual way to bring national change down to places is to multiply each industry's national growth by its share in the
local economy and add up (the sector-mix or "Bartik" method). The authors show what such an estimate really compares: it
is the same as using each industry's local share as a separate experiment and averaging them with weights that can be
calculated. They then opened up four well-known studies.

## What they found

- The weights follow how unevenly an industry is spread over the map, so traded industries such as oil, cars or
  computers dominate.
- The places with a lot of the leading industries differ in other ways too: local characteristics explain up to 43% of
  the differences in these shares.
- In both main examples a formal test rejects that all industries tell the same story. For the China shock other valid
  estimators give from half to several times the usual effect.
- In a study of military spending in US states, one region carried half of the weight.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| positive weight carried by the top five of 228 industries | 30 | % |  |  | US | 1980-2010 | oil and gas, cars, other, missiles, blast furnaces |
| positive weight carried by the top five of 397 industries, China shock | 46 | % |  |  | US | 1990-2007 | toys, computers, audio and video, computer equipment, telephones |
| differences in weights explained by national industry growth, standard case | 1 | % |  |  | US | 1980-2010 | less than this value; China shock about 30% |

## Limits

The critique is about measuring effects, not about forecasting. [Borusyak, Hull and
Jaravel](https://www.cemmap.ac.uk/wp-content/uploads/2024/12/CWP2224-A-practical-guide-to-shift-share-instruments-1.pdf)
defend the method when there are many national industry shocks that are as good as random; then the local shares do not
matter. They add that general industry shares fail the other route, because they pick up every other industry shock as
well, and give a checklist: count the effective number of shocks, control for the total share covered, and fix the shares
before the shock begins.
