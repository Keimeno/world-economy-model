---
id: trade-war-model-test
title: A trade model can fail to match the data and still be right about what a tariff did
topic: macro-models
questions: [accuracy, build]
level: [country, sector]
places: [US, CN]
kind: backtest
result: Predicted and actual price and revenue changes in the 2018-2019 US trade war had a correlation of only 0.04, yet a test that isolates the tariffs could not reject the model's answer of a small US loss of 0.04% of GDP; the estimated bias was 0.15% of GDP with an error of 0.23.
meaning: Score our backtests in two ways, how close the forecast was and whether the effect of the policy itself was right, using the products or regions hit harder by the policy as the test.
trust: B
trust_why: Published in a leading journal with code, but one event, a short window and wide error margins.
read: part
source: Adao, Costinot and Donaldson, Putting Quantitative Models to the Test - An Application to the US-China Trade War, Quarterly Journal of Economics 140 (2)
year: 2025
url: https://economics.mit.edu/sites/default/files/2024-10/ACD_Manuscript.pdf
checked: 2026-12-25
tags: [tariffs, trade-war, backtest-method, general-equilibrium, usa, china]
---

## What they did

The authors ask whether a model gets the effect of a policy right, not whether it forecasts everything. They use the
fact that tariffs rose by different amounts for different products: if the model is right, what it leaves unexplained
should have nothing to do with the size of the tariff. They apply this to the model of Fajgelbaum and others with
24,193 price and revenue changes between early 2018 and early 2019.

## What they found

- Other events moved prices far more than tariffs did, so the plain match between prediction and data is almost zero
  even if the model is right about tariffs.
- In computer experiments the plain match can even improve when the model gets worse. Correlation is a poor score for
  policy models.
- The test has some bite: it rejects versions of the model with different values for how foreign buyers react.
- One part does fail. When the three outcomes are tested one by one, the model can be rejected for some of them.

## Limits

"Not rejected" is weak praise when the error margin (0.23% of GDP) is several times the effect (0.04%). The window is
short, and the method needs a policy that hits many units by different amounts, so it does not work for a single
nationwide change.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| match between predicted and actual changes | 0.04 | correlation |  |  | US | 2018-2019 | 24,193 price and revenue changes |
| predicted loss of real income from the trade war | 0.04 | % of GDP |  |  | US | 2018-2019 | 7.2 billion US dollars |
| estimated average bias of the model | 0.15 | % of GDP |  |  | US | 2018-2019 | standard error 0.23; the model may exaggerate losses |
