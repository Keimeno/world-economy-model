---
id: dynamic-spatial-trade-model
title: A model of 38 countries, 50 US states and 22 sectors puts the China shock at 0.55 million US factory jobs
topic: local-effects
questions: [build, scale, accuracy]
level: [world, country, region, sector]
places: [US, world]
kind: model
result: The model attributes 0.55 million lost factory jobs, 16% of the fall from 2000 to 2007, to Chinese competition, with a gain of 0.2% for the average US household and a range from -0.8% to +1% across 1,150 state-industry labour markets.
meaning: It proves that countries, regions and industries with slow moves between them fit in one solvable model using public data; use this type for country totals and world links, but take the spread between places from measured effects, because the model makes places too alike.
trust: B
trust_why: Leading journal, code and data published, but the headline moved a lot between versions and local results were compared with another estimate and not with real outcomes.
scope: 38 countries and the 50 US states, 2000 to 2007 and the years after
detail: 22 industries with supplier links, trade between states, households that change state or industry at a cost, quarterly steps
open: partly
language: unknown
licence: unknown
tested: It reproduces the base years by construction; its local job effects correlate 0.7 with those of the regional China shock study; no test on later data is reported.
read: part
source: Lorenzo Caliendo, Maximiliano Dvorkin and Fernando Parro, Trade and Labor Market Dynamics, St. Louis Fed Working Paper 2015-009H, June 2018 (published in Econometrica 87(3), 2019)
year: 2018
url: https://fraser.stlouisfed.org//docs/publications/frbsl_wp/2015-009.pdf
checked: 2026-12-25
tags: [spatial-model, trade, china-shock, migration, input-output, general-equilibrium]
---

## What they did

The authors ask what the US would look like today if China had not become more productive after 2000 while all else
happened as it did. The trick is to calculate only changes: today's flows of goods and people replace thousands of
unknown levels such as trade costs and local productivity.

## What they found

- Computers and electronics carry 25% of the loss. California alone has 9% of it.
- Services and building grow because inputs get cheaper, so non-employment falls by 0.22 points in the long run. The
  regional study finds the opposite for exposed places (`china-shock-losses-last`).
- In the short run real pay falls in 47% of the labour markets, in the long run only 4% are worse off.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| factory jobs lost through Chinese competition | 0.55 | million jobs |  |  | US | 2000-2007 and after | model result; 16% of the observed fall |
| gain of the average household | 0.2 | % | -0.8 | 1 | US | long run | model result; range over 1150 labour markets |
| spread of gains between US states | 0.09 | percentage points |  |  | US | long run | standard deviation, quoted by Autor and others 2021; they measure 1.22 between commuting zones |

## Limits

Earlier versions of the same paper gave 0.8 to 1 million jobs (seen only in search results). People in the model know the
future exactly, and most of the moving is done after 13 years, while real places had not recovered by 2019.

How to test such a model: [Adão, Costinot and
Donaldson](https://economics.mit.edu/sites/default/files/2024-10/ACD_Manuscript.pdf) checked a model of the 2018 trade war
against 24,193 observed price and tariff changes. The correlation between prediction and reality was only 0.04, since other
events moved prices far more. A sharper test that looks only at the part driven by the tariffs could not reject the model.
So a policy model can be right about the policy and still explain almost none of what happens. More on this test:
`macro-models/trade-war-model-test`.
