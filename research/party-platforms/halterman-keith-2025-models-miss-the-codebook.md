---
id: halterman-keith-2025-models-miss-the-codebook
title: Small language models fail to sort manifesto sentences into the official policy categories
topic: party-platforms
questions: [language-models, parties, build]
level: [country]
places: [world]
kind: method
result: Asked to give manifesto sentences one of 142 policy codes, two open models scored 0.15 to 0.21 on a scale from 0 to 1, and 0.38 after special training.
meaning: Do not ask a model to fill our list of policy levers in one step: split it into a few narrow questions, check every answer against the list, and test on hand-coded cases first.
trust: B
trust_why: Published in Political Analysis with a clear test, but on small models from 2023-2024, and larger ones were not tried on this task.
read: part
source: Halterman and Keith, Codebook LLMs: Evaluating LLMs as Measurement Tools for Political Science Concepts, Political Analysis (preprint version 2)
year: 2025
url: https://arxiv.org/html/2407.10747v2
checked: 2026-12-25
tags: [language-models, manifesto, classification, accuracy]
---

## What they did

The authors tested whether models follow the written definitions of expert codebooks. One of three tests uses manifesto
sentences coded by the Manifesto Project, with 142 possible codes and a codebook of about 3,900 words.

## What they found

- Without training, Llama-8B reaches 0.19 to 0.21 and Mistral-7B 0.14 to 0.15 (weighted F1, a score that combines missed and
  wrong labels). Always giving the most common code would score 0.03.
- With training on coded examples Mistral-7B reaches 0.38, after about 18 hours.
- In a hand check of 62 answers 45% broke the rules, for example with several codes or a code that does not exist.
- Models use the everyday meaning of a word instead of the definition. A sentence on school funding went to welfare,
  although the codebook says that education does not belong there.

## Limits

These are small models of 7 to 8 billion parameters. Agreement between human coders on this list is not reported here, so
we do not know how high a score could be. [Placing whole manifestos on a few scales](benoit-2026-language-models-read-manifestos.md) works far better.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| score of Llama-8B on 142 manifesto codes, untrained, original codebook | 0.21 | weighted F1, 0 to 1 | 0.19 | 0.23 | world | 2024 | 95% interval |
| score of Llama-8B on 142 manifesto codes, untrained, restructured codebook | 0.19 | weighted F1, 0 to 1 | 0.17 | 0.21 | world | 2024 | 95% interval |
| score of Mistral-7B on 142 manifesto codes, untrained, original codebook | 0.14 | weighted F1, 0 to 1 | 0.12 | 0.16 | world | 2024 | 95% interval |
| score of Mistral-7B on 142 manifesto codes, untrained, restructured codebook | 0.15 | weighted F1, 0 to 1 | 0.13 | 0.17 | world | 2024 | 95% interval |
| score of Mistral-7B on 142 manifesto codes, trained | 0.38 | weighted F1, 0 to 1 | 0.35 | 0.4 | world | 2024 | 95% interval |
| answers that broke the codebook's rules | 45 | % |  |  | world | 2024 | 62 answers of Mistral-7B checked by hand |
