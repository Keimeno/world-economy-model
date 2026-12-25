---
id: benoit-2026-language-models-read-manifestos
title: Language models place parties from their manifestos almost as well as expert surveys agree with each other
topic: party-platforms
questions: [language-models, parties, data]
level: [country]
places: [world]
kind: method
result: Scores that language models gave parties after reading whole manifestos correlate at 0.87 to 0.92 with expert surveys on most issues, and a rerun after three months correlates above 0.95 with the first.
meaning: Use models to read programmes and place them on scales, with several models and repeat runs, but let written rules and people turn promises into amounts.
trust: B
trust_why: Accepted by a leading journal and repeated with several open models, but we read only the authors' own summary.
read: abstract
source: Benoit, De Marchi, Laver, Laver and Ma, Using large language models to analyze political texts through natural language understanding, American Journal of Political Science (authors' summary, 24 March 2026)
year: 2026
url: https://ajps.org/2026/03/24/using-large-language-models-to-analyze-political-texts-through-natural-language-understanding/
checked: 2026-12-25
tags: [language-models, manifesto, party-positions, reproducibility]
---

## What they did

Instead of counting words or coding single sentences, the authors let models read a whole manifesto, summarise its
position on an issue and score it. The six issues are the economy, social policy, immigration, European integration,
environment and decentralisation. They compare the scores with surveys of country experts.

## What they found

- Agreement with experts is close to what two separate expert surveys reach with each other.
- Open models that anyone can run (DeepSeek, Llama, Gemma) give consistent results.
- The method also places coalition agreements, for which no expert survey exists, between the partners in the way theory
  expects, and better than hand coding did.
- It takes days and some hundreds of dollars instead of years of hand coding.

A test on 18 British manifestos (18,263 sentences, October 2026) agrees: three current models reach 0.97 to 0.98 with expert
coding on the economy and 0.92 to 0.95 on social policy ([Denney and DiGiuseppe](https://arxiv.org/pdf/2610.06625)).

## Limits

A position on a scale is not a measure with a price: nothing here shows that models can extract amounts, dates or
conditions. Scores for decentralisation differ from the experts, because manifestos avoid saying what is unpopular. Known
parties and published expert scores may be in the models' training data, which can flatter the result.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| agreement between language models and expert surveys on party positions |  | correlation | 0.87 | 0.92 | world | 2026 | typical range over most of six issues |
| agreement between two runs three months apart | 0.95 | correlation |  |  | world | 2026 | above 0.95 |
| agreement with expert coding, British manifestos, economy |  | correlation | 0.97 | 0.98 | GB | 1987-2010 | range over three models; Denney and DiGiuseppe 2026 |
| agreement with expert coding, British manifestos, social policy |  | correlation | 0.92 | 0.95 | GB | 1987-2010 | range over three models; Denney and DiGiuseppe 2026 |
