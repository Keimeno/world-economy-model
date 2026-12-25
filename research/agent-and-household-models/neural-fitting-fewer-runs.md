---
id: neural-fitting-fewer-runs
title: Newer fitting methods need 10 to 1,000 times fewer model runs than the usual one
topic: agent-and-household-models
questions: [build, accuracy]
level: [country]
places: [world]
kind: method
result: On test problems with a known answer, neural methods came as close or closer with 10,000 or 1,000 model runs than the usual method did with 100,000 to 1,000,000.
meaning: If we fit behaviour settings, use these methods, fit fewer than about ten settings per country, and keep the whole spread of plausible values for the final range.
trust: B
trust_why: Clear tests against a known right answer, later published in the Journal of Economic Dynamics and Control; only small models were tried.
read: part
source: Dyer, Cannon, Farmer and Schmon, Black-box Bayesian inference for economic agent-based models, arXiv 2202.00625
year: 2022
url: https://arxiv.org/abs/2202.00625
checked: 2026-12-25
tags: [calibration, neural-networks, uncertainty, agent-based, speed]
---

## What they did

Fitting a simulation means finding which settings could have produced the real data, and how sure we can be. The usual method
runs the model again for every guess. The newer ones run it a fixed number of times, train a small neural network to read the
settings off the results, and then answer for any data set without new runs. The authors compare them on models simple enough
to know the right answer.

## What they found

Distance from the right answer, smaller is better:

| Test problem | Usual method, runs | Distance | Neural method, runs | Distance |
| --- | --- | --- | --- | --- |
| Market with changing opinions, case 1 | 150,000 | 0.690 | 10,000 | 0.241 to 0.477 |
| Market with changing opinions, case 2 | 100,000 | 0.304 | 10,000 | 0.154 to 0.306 |
| Three linked random series | 1,000,000 | 0.364 | 1,000 | 0.099 to 0.107 |

- Once trained, the network can be checked on hundreds of artificial data sets. With the usual method such a check would need
  up to 100 million runs.
- They give a spread of plausible settings, not one best value.

## Limits

- Small models with three or four settings. The Oxford 38-country model (note `oecd-agent-model-38-countries`) used them
  for seven settings and needed a million samples per country.
- A setting that the data cannot pin down stays unknown with any method (note `agent-model-parameters-unidentified`).
- For simpler needs there are free toolkits. The Bank of Italy's [black-it](https://github.com/bancaditalia/black-it) (Python,
  AGPL 3.0) tries several search methods in turn; its authors report that random forests (many decision trees that vote)
  search best and that mixing methods helps ([arXiv 2302.11835](https://arxiv.org/abs/2302.11835), abstract only).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Model runs needed, usual method, market model | 150000 | runs |  |  | world | 2022 | distance from right answer 0.690 |
| Model runs needed, neural method, market model | 10000 | runs |  |  | world | 2022 | distance 0.241 to 0.477 |
| Model runs needed, usual method, linked series | 1000000 | runs |  |  | world | 2022 | distance 0.364 |
| Model runs needed, neural method, linked series | 1000 | runs |  |  | world | 2022 | distance 0.099 to 0.107 |
