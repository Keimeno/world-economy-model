---
id: code-errors-in-a-quarter-of-papers
title: A quarter of recent top papers in economics and politics had coding errors, even where journals check the code
topic: other-fields
questions: [build, data]
level: [country, person]
places: [world]
kind: estimate
result: Re-running 110 papers gave the printed results in over 85% of cases, but 26 papers had real coding errors and only about 70% of the results survived reasonable changes of method.
meaning: Enter every published effect as a range, prefer papers whose code others have run, and make each run of our engine repeatable from one saved file with data edition, settings and code version.
trust: B
trust_why: Large joint re-run by many independent teams with open reports; an early paper version, and only journals that demand code.
read: part
source: Brodeur, Mikola, Cook and others, Mass reproducibility and replicability - a new hope, IZA Discussion Paper 16912
year: 2024
url: https://docs.iza.org/dp16912.pdf
checked: 2026-12-25
tags: [reproducibility, replication, code-errors, robustness, economics]
---

## What they did

Teams re-ran the published data and code of 110 papers from leading journals in economics and political science, searched
the code for errors and then tried 5,511 sensible variations.

## What they found

- Over 85% of the results came out exactly as printed. About 77% of the papers came from journals where a data editor or a
  similar team had already run the code.
- 26 of 110 had minor or major errors beyond missing files, for example in samples or variables. A paper can be exactly
  repeatable and still wrong.
- About 70% of results stayed statistically clear and in the same direction. New data hurt less than a changed sample or a
  changed definition of the result.
- Published effects were not wildly too big: 52% of the re-runs gave a smaller effect, 48% did not.

## Limits

Only journals that demand data and code were included. Ten years earlier, a [Federal Reserve study](https://www.federalreserve.gov/econres/feds/is-economics-research-replicable-sixty-published-papers-from-thirteen-journals-say-quotusually-notquot.htm)
could repeat only 22 of 67 economics papers alone and 29 of 59 with the authors' help. Where journals demanded files, 29 of
35 papers had them, elsewhere 11 of 26. Rules with checks work.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| results that came out exactly as printed | 85 | % | 85 |  | world | published 2024 | more than |
| papers with coding errors beyond missing files | 26 | of 110 |  |  | world | published 2024 | 26% in economics, 16% in political science |
| results that survived reasonable variations | 70 | % |  |  | world | published 2024 | about, 5,511 variations |
| re-runs with a smaller effect than published | 52 | % |  |  | world | published 2024 |  |
