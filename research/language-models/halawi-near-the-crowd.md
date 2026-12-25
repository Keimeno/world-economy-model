---
id: halawi-near-the-crowd
title: A model that searches the news came close to the crowd of human forecasters, with economics among its weak spots
topic: language-models
questions: [accuracy, language-models]
level: [world, country]
places: [world]
kind: backtest
result: On 914 questions the system's error score was 0.179 against 0.149 for the human crowd (lower is better); in economics and business it was 0.198 against 0.147.
meaning: Never replace the human or market forecast with a model; mixing the two gives a small gain, and economics is where the model needs the most help.
trust: B
trust_why: Large test on questions opened after the models' training cutoff, with an open method; the models are from 2023.
read: part
source: Halawi, Zhang, Yueh-Han and Steinhardt, Approaching Human-Level Forecasting with Language Models, arXiv 2402.18563
year: 2024
url: https://arxiv.org/abs/2402.18563
checked: 2026-12-25
tags: [forecasting, retrieval, crowd, benchmark]
---

## What they did

They built a system around GPT-4 that searches news, summarises it, makes many forecasts and averages them. It was tuned
on older questions from five forecasting sites and tested on 914 yes/no questions opened from June 2023 on, after the
models' training cutoff. The yardstick is the site users' joint forecast.

## What they found

- Error score (Brier: average squared gap between stated chance and outcome; 0 is perfect, 0.25 is a coin flip): 0.179
  for the system, 0.149 for the crowd. Without search the best model managed 0.208.
- A mix with four parts crowd and one part system scored 0.146, slightly better than the crowd alone.
- Where the crowd itself was unsure (30% to 70%), the system was level: 0.238 against 0.240. Where the crowd was sure,
  the system hedged too much and lost.
- By subject the gap was smallest in sports and among the widest in economics and business.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error score, system, all questions | 0.179 | Brier score |  |  | world | 2023-2024 | standard error 0.003 |
| error score, human crowd, all questions | 0.149 | Brier score |  |  | world | 2023-2024 | standard error 0.003 |
| error score, mix of crowd and system | 0.146 | Brier score |  |  | world | 2023-2024 | crowd counts four times |
| error score, best model without news search | 0.208 | Brier score |  |  | world | 2023-2024 | GPT-4 |
| error score, system, economics and business | 0.198 | Brier score |  |  | world | 2023-2024 | standard error 0.007 |
| error score, human crowd, economics and business | 0.147 | Brier score |  |  | world | 2023-2024 | standard error 0.009 |
| share of right calls, system | 71.5 | % |  |  | world | 2023-2024 | crowd 77.0 |

## Limits

Subject results rest on fewer questions and the authors warn against reading much into them. The errors are treated as
independent although the questions overlap in time. Newer systems are better (see `forecastbench-parity`). The paper
gives prices per word piece but no cost per question.
