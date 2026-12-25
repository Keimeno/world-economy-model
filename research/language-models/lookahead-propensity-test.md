---
id: lookahead-propensity-test
title: A cheap test shows whether a model's "forecasts" get better the more familiar the text is to it
topic: language-models
questions: [accuracy, build, language-models]
level: [firm]
places: [US]
kind: method
result: With 91,361 news headlines, one step more familiarity of the text (one standard deviation) added 0.077 points to the apparent next-day effect of Llama 3.3's rating, about 37% of the plain effect by the authors' count.
meaning: When an open model reads old documents in a backtest, measure how familiar each text is to it and drop the backtest if accuracy rises with familiarity.
trust: C
trust_why: Early paper; the check outside the training period uses a different model than the main test.
read: part
source: Gao, Jiang and Yan, A Test of Lookahead Bias in LLM Forecasts, arXiv 2512.23847
year: 2025
url: https://arxiv.org/html/2512.23847v1
checked: 2026-12-25
tags: [memory, lookahead, backtest, test, stocks]
---

## What they did

For every text they compute how likely the model finds its rarest fifth of words. High values mean that the model has
probably seen the text in training. If forecasts are better for familiar texts, part of the skill is memory. They tried
it on two published uses: headlines that predict the next day's share price (2012-2023, 1,587 firms), and earnings calls
that predict a firm's investment (74,338 firm-quarters, 2006-2020).

## What they found

- Headlines: once familiarity enters the calculation, the rating has no measurable effect of its own (0.001, t = 0.03).
  The well-known extra effect for small firms was also largely memory.
- Investment: more familiar call texts raised the effect too, by about 19% of the plain effect.
- After the training period (September 2023 to December 2024, Llama 2) familiarity no longer mattered.
- The result holds when the model's own confidence is taken into account.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| next-day price move per step of the model's rating | 0.197 | % |  |  | US | 2012-2023 | one standard deviation |
| extra move per step of familiarity | 0.077 | % |  |  | US | 2012-2023 | the authors count this as 37% of the plain effect |
| chance that the in-period result is luck, against data from after the cutoff | 0.033 | p-value |  |  | US | 2023-09 to 2024-12 | Llama 2, resampling test |

## Limits

It needs the model's word probabilities, so it works with open models only. The check after the cutoff changes both the
period and the model. Familiarity may also stand for other things, such as large, much-reported firms. The authors
stress that the size of the problem differs from task to task.
