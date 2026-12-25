---
id: taiwan-cross-survey
title: Simulated voters are weakest on the questions that are special to a country
topic: language-models
questions: [accuracy, scale, language-models]
level: [person]
places: [TW]
kind: backtest
result: Given 28 answers of a Taiwanese voter, the best open model got 52.1% of 14 other answers right, against 46.6% for always picking the most common answer and 58.3% for a small statistical model; on independence or unification it managed 23.3%.
meaning: Do not carry a persona method that worked in US tests over to other countries, and expect the largest errors on local issues and economic views.
trust: C
trust_why: One survey, three open models of middling size and a short preprint, but a clean design with fair yardsticks.
read: full
source: Ku, Hsu, Huang, Liu, Cheng and Kang, Silicon Sampling via Cross-Survey Transfer, arXiv 2607.03091
year: 2026
url: https://arxiv.org/abs/2607.03091
checked: 2026-12-25
tags: [simulated-people, survey, bias, taiwan, elections]
---

## What they did

They used the 2024 Taiwan Election and Democratization Study (1,206 voters, about 600 usable per question). Three open
models (27 to 120 billion parameters) read a voter's background and 28 answers and predicted 14 answers on other
questions. A tree model (random forest) trained on the same data served as yardstick.

## What they found

- Overall: models 47.6% to 52.1%, tree model 58.3%, background data alone 47.0%, most common answer 46.6%.
- Best on which party is most competent (67.2%). Views on next year's economy: 44.4%, below the 51.6% of the tree model.
- Independence or unification, the central question of Taiwanese politics: 23.3% against 56.1% for the tree model.
- Too little spread is not only a fault of language models: they kept 67% to 85% of the real spread, the tree model 72%.
- Size does not help: the 120-billion model did no better than the best one with 27 billion.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| unseen answers right, best language model | 52.1 | % |  |  | TW | 2024 | Qwen3.5 27B |
| unseen answers right, small statistical model | 58.3 | % |  |  | TW | 2024 | random forest trained on 80% of the sample |
| unseen answers right, always the most common answer | 46.6 | % |  |  | TW | 2024 |  |
| views on the economy next year right, language models | 44.4 | % |  |  | TW | 2024 | tree model 51.6 |
| independence or unification right, language models | 23.3 | % |  |  | TW | 2024 | tree model 56.1 |

## Limits

One country and one year, right after an election. The question on independence has eleven answer steps, which makes an
exact hit harder. The models were also told how all voters had answered each question, which helps them. Larger closed
models were not tested.
