---
id: imf-spending-actions
title: A fixed prompt read 70 years of country reports for 64 countries and agreed with experts on the direction of spending changes
topic: language-models
questions: [data, parties, language-models]
level: [country]
places: [world]
kind: method
result: GPT-4.1 matched expert coding of fiscal direction in 14 of 16 expansions and 18 of 19 cuts and of motives in 76 of 79 cases; the spending changes it found imply that each unit of public spending adds 0.74 units of output within a year in the median country.
meaning: Let a model find, date, sign and quote policy measures in documents, and take their size from budget tables, because the texts and the model give only the direction.
trust: B
trust_why: Checked against published expert coding, realised spending and another IMF data set; four awkward cases were left out of the headline.
read: part
source: Das, Furceri, Patel and Peralta-Alva, AI Meets Fiscal Policy - Mapping Government Spending Actions Across 64 Countries, IMF Working Paper 26/43
year: 2026
url: https://www.imf.org/-/media/files/publications/wp/2026/english/wpiea2026043-source-pdf.pdf
checked: 2026-12-25
tags: [public-spending, multiplier, reading, fiscal-policy, policy-data]
---

## What they did

One unchanged prompt went through the quarterly country reports of the Economist Intelligence Unit since 1952. For each
quarter it had to say whether government spending was raised or cut for reasons that have nothing to do with the state
of the economy, and quote the passage. The result, 8,636 quarters with a change, was then used to measure what spending
does to output.

## What they found

- Against the expert coding of Romer and Romer (200 reports, 19 countries): direction right in 87.5% of expansions and
  95% of cuts, motive in 94.1% and 97.8%. With four borderline cases included, expansions drop to 14 of 20 (70%).
- Only two mistakes were real misreadings. The rest were reports that mix rises and cuts.
- Run 51 times on 20 reports, the direction never changed. The model's own score for strength and confidence did change.
- Effect of spending on output: 0.74 after one year and 0.67 after two in the median country, with the middle half of
  countries between about 0 and 1.5. Larger in less open economies, with fixed exchange rates and in downturns.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| government spending | +1 unit | output, added up | 0.74 | units of output per unit spent | 0 | 1.5 | world | 1 year | median of 64 countries; low and high are roughly the middle half of countries |
| government spending | +1 unit | output, added up | 0.67 | units of output per unit spent | 0 | 1.5 | world | 2 years | same |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| direction right, spending rises | 87.5 | % | 70 |  | world | 1980-2017 | 14 of 16; low is the figure with four borderline cases |
| direction right, spending cuts | 95 | % |  |  | world | 1980-2017 | 18 of 19 |
| motive right, spending cuts | 97.8 | % |  |  | world | 1980-2017 | 44 of 45; rises 32 of 34 |

## Limits

We saw no test of whether the model's knowledge of later history colours its reading. Sizes are missing, so the effect
rests on how spending moved afterwards. Judgement is harder than direction: in a [second IMF
test](https://www.imf.org/en/publications/wp/issues/2026/02/26/how-effectively-can-current-llms-analyze-macrofinancial-issues-574289/index.md)
models that read 2024 staff reports agreed with economists on 76% to 81% of yes/no questions and 71% to 75% of ratings,
and rated too kindly.
