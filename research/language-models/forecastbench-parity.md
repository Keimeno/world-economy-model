---
id: forecastbench-parity
title: Since mid-2026 the best AI forecasting systems are about level with the median superforecaster on yes/no questions
topic: language-models
questions: [accuracy, language-models]
level: [world, country]
places: [world]
kind: backtest
result: In July 2026 the top system could not be told apart from the superforecaster median (one-sided p = 0.41); nine months earlier the best model was still behind (error score 0.101 against 0.081, lower is better).
meaning: Use a group of models as a second opinion on dated yes/no questions and score it live, but do not take growth or job numbers from it.
trust: B
trust_why: Open rules, live questions and many entrants, but the human side was last asked in 2024 and is projected forward by statistics.
read: part
source: Forecasting Research Institute, AI models have likely reached parity with superforecasters on ForecastBench, 16 July 2026
year: 2026
url: https://forecastingresearch.substack.com/p/ai-models-have-likely-reached-parity
checked: 2026-12-25
tags: [forecasting, superforecasters, benchmark, live-test]
---

## What they did

ForecastBench asks 500 yes/no questions per round: half from forecasting sites and betting markets, half made from data
series (FRED, DBnomics, Yahoo Finance, Wikipedia and others). Answers are scored once the outcome is known, so nothing
can be remembered. Superforecasters (people with a proven record) answered one round in mid-2024. Later AI systems are
compared with them after a statistical correction for how hard the questions were.

## What they found

- All questions, July 2026: equal accuracy with the superforecasters could not be ruled out for Cassi AI (p = 0.41), two
  xAI entries (0.16 and 0.15) and Google DeepMind (0.14).
- Questions made from data series, the kind closest to ours: AI drew level in May 2026, and 17 entries stood above the
  superforecasters on the provisional list (at least 225 resolved questions each).
- Questions from forecasting sites: Cassi AI was the first system to rank above the superforecaster median.
- Pace: in [October 2025](https://forecastingresearch.substack.com/p/ai-llm-forecasting-model-forecastbench-benchmark)
  the institute expected parity in November 2026 (range December 2025 to January 2028), so it came a little early.
- Latest standing we could find: a [prediction market
  page](https://manifold.markets/Terminator2/will-the-superforecasters-drop-out) quotes six AI entries above the
  superforecaster median (67.8 on a 0 to 100 scale) on 3 December 2026. The benchmark's own table could not be read
  automatically, so this is unconfirmed.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| chance of seeing this gap if the top AI system were as accurate as the superforecaster median | 0.41 | p-value |  |  | world | 2026-07 | Cassi AI, one-sided test |
| AI entries above superforecasters, questions from data series | 17 | entries |  |  | world | 2026-07 | provisional list |
| error score (Brier) of superforecasters | 0.081 | score |  |  | world | 2025-10 | 0 is perfect; from the institute's October 2025 post |
| error score (Brier) of the best model then | 0.101 | score |  |  | world | 2025-10 | GPT-4.5; same post |
| error score (Brier) of GPT-4 of March 2023 | 0.131 | score |  |  | world | 2025-10 | same post |
| improvement of the best models | 0.016 | score points per year |  |  | world | 2023-2025 | same post |

## Limits

The institute itself says that the projection from 2024 gets less reliable with time and that the error bands overlap. A
new human round was planned for autumn 2026; we found no result. [Good
Judgment](https://goodjudgment.substack.com/p/not-so-fast), which sells superforecasts, adds that people worked alone in
2024, not in teams, and that GPT-4.5's answers followed the market prices it was shown almost one to one (correlation
0.994). There is no separate score for economic questions. The site Metaculus reaches the opposite verdict: see
`metaculus-pros-still-ahead`.
