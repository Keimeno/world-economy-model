---
id: flu-forecasts-and-late-corrections
title: Most flu models beat the historical average one week ahead, few did four weeks ahead, and late data corrections hurt all
topic: other-fields
questions: [accuracy, data]
level: [region, country]
places: [US]
kind: backtest
result: One week ahead 15 of 22 models beat the historical average in at least six of seven seasons, four weeks ahead only 7 did; a first figure that was 2.5-3.5 points too low cost 0.29 of the forecast score.
meaning: Keep every official figure as first published, feed backtests only with those first editions, and stop showing a forecast distance once it no longer beats the plain average.
trust: B
trust_why: Peer-reviewed comparison of 22 models over seven seasons with open data, though the teams scored their own work.
read: part
source: Reich and others, A collaborative multiyear, multimodel assessment of seasonal influenza forecasting in the United States, PNAS 116
year: 2019
url: https://stacks.cdc.gov/view/cdc/77374/cdc_77374_DS1.pdf
checked: 2026-12-25
tags: [epidemics, influenza, baseline, data-revisions, model-comparison]
---

## What they did

Five teams ran 22 models on the seasons 2010/11 to 2016/17, week by week, for ten US regions and the country. The yardstick
was a forecast that repeats the historical average for the season. The score is the average probability given to what
really happened.

## What they found

- The best model scored 0.55, 0.44, 0.36 and 0.31 for one to four weeks ahead. The plain average reached 0.12 to 0.37,
  depending on the region.
- The best overall result came from a combination of eight models.
- Models that describe how a disease spreads and purely statistical ones did about equally well (differences up to 0.06).
- 10% of first figures were later corrected by more than half a point, in one region over half of them. Where first
  figures were wrong, forecasts were wrong.

## Limits

Normal seasons only, no pandemic. The part on corrections shows a link, not a trial.

A related failure: Google's flu tracker, built on search words without such a yardstick, was too high in 100 of 108 weeks
from August 2011 to September 2013 ([University of Houston](https://www.eurekalert.org/news-releases/641662)).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| models better than the historical average, one week ahead | 15 | of 22 |  |  | US | 2010-2017 | in at least six of seven seasons |
| models better than the historical average, four weeks ahead | 7 | of 22 |  |  | US | 2010-2017 | in at least six of seven seasons |
| score lost when the first figure was 2.5-3.5 points too low | -0.29 | score, 0 to 1 | -0.39 | -0.19 | US | 2010-2017 | 95% range |
| score lost when the first figure was 1.5-2.5 points too high | -0.24 | score, 0 to 1 | -0.29 | -0.19 | US | 2010-2017 | 95% range |
| first figures later corrected by more than 0.5 points | 10 | % |  |  | US | 2010-2017 | from under 1% to 51% by region |
