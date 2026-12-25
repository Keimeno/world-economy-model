---
id: metaculus-pros-still-ahead
title: On Metaculus professional forecasters still beat every AI model and every bot season by a wide margin
topic: language-models
questions: [accuracy, language-models]
level: [world, country]
places: [world]
kind: backtest
result: On the live board of December 2026 professional forecasters scored 24.4, the site's community 15.9 and the best single model 15.6; the professionals have beaten the best bots in every season so far.
meaning: Expect a model to judge open questions about as well as an engaged crowd, not as well as a professional team, and keep people in charge of the judgement calls in a scenario.
trust: B
trust_why: Live questions and a public board, but no error ranges on the page and few economic questions.
read: part
source: Metaculus, FutureEval leaderboard (page as of December 2026)
year: 2026
url: https://www.metaculus.com/futureeval/
checked: 2026-12-25
tags: [forecasting, live-test, professionals, benchmark]
---

## What they did

Metaculus is a forecasting site. Each season models and bots answer new questions next to its community and a small
group of paid professionals (about ten people). The score rewards the probability that was put on what later happened;
higher is better.

## What they found

- Best single model (Claude Opus 5 High) 15.63, second 13.68, a group of seven models between 11.5 and 11.8.
- Community 15.92, professionals 24.43. No listed model passes either human line.
- Earlier seasons, collected in a [review of eleven Metaculus
  analyses](https://www.lesswrong.com/posts/a82q6yd8zKpYk56cF/ai-forecasting-in-2026-what-11-analyses-say):
  professionals led the best bots by 11.3 points in the third quarter of 2024 (p = 0.036), 8.9 in the fourth (p =
  0.079), 17.7 in early 2025 (p = 0.001) and 20.0 in the second quarter of 2025 (p = 0.00001). The lead did not shrink.
- The same review: bots that search more sources score better (correlation 0.42), and rescaling their probabilities
  afterwards lowers the error score (Brier) by 0.016.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| forecasting score, professionals | 24.43 | points |  |  | world | 2026-12 | higher is better |
| forecasting score, site community | 15.92 | points |  |  | world | 2026-12 |  |
| forecasting score, best single model | 15.63 | points |  |  | world | 2026-12 | Claude Opus 5 High |

## Limits

The page shows no error ranges that we could read. Good Judgment, a competitor, points out that most of these questions
run for a short time. ForecastBench finds the best systems level with superforecasters; the two differ in the questions,
in the human group and in that Metaculus professionals answer live, while ForecastBench projects human scores from 2024.
