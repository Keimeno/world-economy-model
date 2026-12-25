---
id: exposure-measures-compared
title: Seven AI exposure scores agree on which jobs are safe and disagree on how exposed the top jobs are
topic: ai-jobs
questions: [ai, accuracy, data]
level: [person, sector]
places: [US]
kind: review
result: Five scores correlate at about 0.7 to 0.9 with the most used one, the patent-based score of Webb measures something else, and disagreement grows with exposure.
meaning: Run every AI scenario with at least three exposure scores and show the spread; if a result flips with the score, report it as unknown.
trust: B
trust_why: Open method and data from a university budget group, on 710 to 779 US occupations; agreement between scores is still no proof that any of them is right.
read: full
source: Gimbel, Kendall and Kulsakdinun, Labor Market AI Exposure - What Do We Know?, The Budget Lab at Yale
year: 2026
url: https://budgetlab.yale.edu/research/ai-exposure-what-do-we-know
checked: 2026-12-25
tags: [exposure, felten, webb, eloundou, microsoft, comparison]
---

## What they did

They put seven published scores on one list of US occupations: Eloundou and others (GPT-4 ratings and human ratings),
Eisfeldt and others (all tasks and core tasks), Felten and others (abilities), Webb (patents) and Microsoft (real
Copilot chats, Tomlinson and others). Then they compared levels and measured how far the scores lie apart per occupation.

## What they found

- All agree that manual jobs are barely exposed. Plumbers sit near the bottom in every score.
- For the most exposed jobs the scores drift apart. Computer programmers are in the 99th percentile in one score and in
  the 88th in the Microsoft one.
- The dispute is about how much, not about whether, a job is exposed.
- Webb's patent score carries about a tenth of the weight of the others in their shared pattern, so it is no substitute.
- Exposure rises steadily with pay.

## Limits

It compares scores with each other, not with what happened. For that see
[exposure-scores-vs-unemployment](exposure-scores-vs-unemployment.md). US occupations only; moving scores to other job
classifications adds error. The same group found only a loose link between this kind of score and real use of one
chatbot.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fit with the main score: human ratings, same method | 0.78 | R squared |  |  | US | 2026 | main score: Eloundou, GPT-4 ratings, middle version |
| fit with the main score: Felten ability score | 0.68 | R squared |  |  | US | 2026 | 778 occupations |
| fit with the main score: Eisfeldt, all tasks | 0.66 | R squared |  |  | US | 2026 | 778 occupations |
| fit with the main score: Eisfeldt, core tasks | 0.59 | R squared |  |  | US | 2026 | 778 occupations |
| fit with the main score: Microsoft Copilot use | 0.47 | R squared |  |  | US | 2026 | 778 occupations |
| weight in the shared pattern: Webb patents | 0.05 | weight |  |  | US | 2026 | the other six scores weigh 0.36 to 0.43 |
| occupations covered by all seven scores | 710 | occupations |  |  | US | 2026 | 779 without Webb |
