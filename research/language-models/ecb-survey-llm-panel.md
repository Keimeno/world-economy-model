---
id: ecb-survey-llm-panel
title: With current data in the prompt, GPT-4o forecast the euro area about as well as the ECB's professional panel, but 2,368 personas all said the same
topic: language-models
questions: [accuracy, language-models]
level: [country]
places: [EU]
kind: backtest
result: On six unseen survey rounds of 2024-25 the error for next year's growth was 0.20 points for both the model and the human panel, while the spread between 2,368 personas was 0.05 points against 0.26 between people.
meaning: Do not read disagreement between model answers as uncertainty; take ranges from past forecast errors, and do not spend money on personas.
trust: B
trust_why: Large, clean comparison with a test after the training cutoff, but that test covers only six rounds.
read: full
source: Iadisernia and Camassa (Banca d'Italia), Prompting for Policy - Forecasting Macroeconomic Scenarios with Synthetic LLM Personas, ICAIF 2025, arXiv 2511.02458
year: 2025
url: https://arxiv.org/abs/2511.02458
checked: 2026-12-25
tags: [inflation, gdp, unemployment, personas, survey-of-forecasters]
---

## What they did

GPT-4o was asked to answer the ECB's quarterly survey of professional forecasters for 50 rounds (2013 to mid-2025),
2,368 times per round with a different expert biography and 100 times without one. Every prompt held the latest ECB
press release and a snapshot of the data. The last six rounds lie after the model's training cutoff.

## What they found

- Unseen rounds: model and people were close, with wins on both sides (table).
- Biographies changed the error by 0.01 points, which is no real difference (p = 0.31).
- The model's panel hardly disagrees. For next year's growth the spread was 0.048 points against 0.257 among people; the
  same pattern holds for all four variables and all horizons.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average error, inflation this year, model | 0.10 | percentage points |  |  | EU | 2024-2025 | human panel 0.01 |
| average error, inflation next year, model | 0.13 | percentage points |  |  | EU | 2024-2025 | human panel 0.19 |
| average error, growth this year, model | 0.17 | percentage points |  |  | EU | 2024-2025 | human panel 0.20 |
| average error, growth next year, model | 0.20 | percentage points |  |  | EU | 2024-2025 | human panel 0.20 |
| average error, unemployment this year, model | 0.05 | percentage points |  |  | EU | 2024-2025 | human panel 0.15 |
| spread of answers, growth next year, model personas | 0.048 | percentage points |  |  | EU | 2013-2025 | standard deviation; people 0.257 |

## Limits

Four to six observations per variable cannot settle who is better. The good results before 2024 may be memory (see
`memorization-problem`). The press release and the data in the prompt do much of the work. A US study, [Hansen and
others 2025](https://digitaleconomy.stanford.edu/app/uploads/2025/02/WP_LLMs_as_professional_forecasters.pdf), shows
where the skill comes from: without the last human survey result in the prompt, errors rose by 53% to 757%. In its live
test for 2024 the median person was often better. It did find that biographies help a little (4% to 15% for growth),
against this paper.
