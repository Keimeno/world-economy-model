---
id: householdbench
title: Language models predict household decisions worse than a small statistical model and overstate how households react
topic: language-models
questions: [accuracy, scale, build, language-models]
level: [household, person]
places: [US]
kind: backtest
result: On 32 tasks from six US household surveys the best language model cut the error by 12.2% against assuming no change; a simple tree model trained on the same data cut it by 18.9%.
meaning: Drive households in the engine with plain equations or small statistical models fitted to survey data; language models are worse here and exaggerate spending responses.
trust: B
trust_why: Broadest test so far, 13 models against two simple yardsticks and data from after the cutoff; a preprint, US only.
read: full
source: Huang, Ferreras Garrucho, Xie, Yuan, Mei, Lian and Hazell, HouseholdBench, arXiv 2610.07563 and NBER Working Paper 35927
year: 2026
url: https://arxiv.org/abs/2610.07563
checked: 2026-12-25
tags: [households, consumption, labour-supply, stimulus, benchmark, simulated-people]
---

## What they did

Six public US surveys (spending, jobs, income, expectations, housing; 1968 to 2026) became 32 prediction tasks. A model
reads a household's background, its recent history and the state of the economy and predicts what it will do. Fourteen
tasks ask for a reaction, for example to the tax rebates of 2001 and 2008 or to a lost job. Yardsticks: "nothing
changes" and a tree model (XGBoost) trained per task.

## What they found

- Most models beat "nothing changes" on amounts and categories. None does on probabilities.
- On reactions to policy or shocks the best model cut the error by 13.6%.
- Reactions are overstated most: asked what share of a lasting 10% income gain a household would spend, the three best
  models say 30% to 40%; the median household says 5%.
- Models expect people to stay where they are: they keep 94% to 100% of the unemployed in unemployment next month, when
  half leave it, and they miss everybody who gives up looking for work.
- Results do not fall after the training cutoff, so memory of single households is not the driver.
- A small open model (4 billion parameters), trained on 100,702 survey records and asked 16 times, matched the best
  large ones on everyday tasks (error 0.87) but stayed worse than "no reaction" on policy tasks (1.13).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| share of a lasting 10% income gain a household would spend | three leading language models | 2026-10 | 30 to 40 | 5 | % of the gain, median household | six to eight times too high |
| unemployed workers still unemployed one month later | three leading language models | 2026-10 | 94 to 100 | 50 | % of unemployed workers | far too little movement |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error on amounts relative to assuming no change, tree model | 0.811 | ratio |  |  | US | 1968-2026 | lower is better; standard error 0.011 |
| error on amounts relative to assuming no change, best language model | 0.878 | ratio |  |  | US | 1968-2026 | standard error 0.013 |
| error on amounts relative to assuming no change, highest-ranked open model | 1.007 | ratio | 0.995 | 1.304 | US | 1968-2026 | low and high over the five open models |
| error on policy reactions relative to assuming no change, small model trained on survey data | 1.13 | ratio |  |  | US | 1968-2026 | best large model 0.86; 1 means no better than assuming no reaction |

## Limits

At most 200 cases per task. The 5% is what households say about an imagined raise, not what they do; take the true size
from the policy topics. Tasks look one step ahead, not at a whole simulated economy.
