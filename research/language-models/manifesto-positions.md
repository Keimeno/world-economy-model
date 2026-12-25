---
id: manifesto-positions
title: Models place party programmes on policy scales as well as a second expert panel would
topic: language-models
questions: [parties, data, language-models]
level: [country]
places: [EU, GB, NO, IS]
kind: method
result: For 235 party programmes in 21 languages the averaged scores of three models correlated with expert surveys at 0.87 on the economy, against 0.88 between two halves of the same expert panel.
meaning: A model can place a programme on a left-right scale, but a position is not a measure, so list each pledge with page, amount and date before anything enters the tax model.
trust: B
trust_why: Leading journal, open data and a repeat run after three months; it measures positions, not costed measures.
read: part
source: Benoit, De Marchi, Laver, Laver and Ma, Using large language models to analyze political texts through natural language understanding, American Journal of Political Science
year: 2026
url: https://kenbenoit.net/pdfs/Benoit_etal_2025_AJPS.pdf
checked: 2026-12-25
tags: [party-programmes, manifestos, reading, elections, coalition]
---

## What they did

Three models (Claude 3.5, GPT-4o, Gemini 1.5 Pro) first summarised what each programme says on six subjects, in English
and 300 to 400 words, and then scored every summary from 1 to 7. The average of 18 scores was compared with surveys of
country experts. All programmes are from European elections between 1989 and 2019.

## What they found

- Match with experts in the better of two runs: economy 0.87, social policy 0.92, immigration 0.89, European Union 0.91,
  environment 0.82, decentralisation 0.49. The last is low because hardly any programme admits to being against it.
- The step of writing a short summary first was needed: scoring the full text directly did clearly worse.
- Repeat after three months: 0.97 on the economy. Three open models did nearly as well.
- With party names removed the scores stayed the same (0.99), so the model was not just recalling the party's image.
- Coalition agreements: the model's economic score lay between those of the member parties in 76% of cases, hand coding
  in 36%.
- According to a [note by the
  authors](https://ajps.org/2026/03/24/using-large-language-models-to-analyze-political-texts-through-natural-language-understanding/)
  such work now costs hundreds of dollars and some days, not millions and decades.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| match between model scores and expert survey, economy | 0.87 | correlation |  |  | EU | 1989-2019 | 235 party programmes |
| match between two halves of an expert panel, economy | 0.88 | correlation | 0.85 | 0.90 | EU | 2003 | upper limit for any method |
| match between model scores and expert survey, decentralisation | 0.49 | correlation |  |  | EU | 1989-2019 |  |
| coalition agreements scored within the range of the member parties, economy | 76 | % |  |  | EU | 1945-2015 | hand coding 36; 23 agreements |

## Limits

What a programme leaves out cannot be read from it. A high correlation says that the order of parties is right, not that
a single score is exact. We found no published test of models that list and cost the single measures of a programme.
That is the step our engine needs.
