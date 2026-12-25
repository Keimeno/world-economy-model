---
id: german-job-projections-unchecked
title: No public check of Germany's official job projections could be found, and the 2012 round missed total employment by over 4 million
topic: ai-jobs
questions: [accuracy, build, data]
level: [country, person]
places: [DE]
kind: backtest
result: The 2012 projection had employment slipping from 40.5 million in 2010 to 40.3 million in 2020; it rose from 41.1 to 45.0 million.
meaning: Do the missing check ourselves as an early, cheap backtest on the nine archived rounds since 2010, against the "shares stay as they are" rule, and treat migration as a range, never as one number.
trust: B
trust_why: Official projection and official outcome, but the comparison is ours, covers totals only and does not test the split by occupation.
read: part
source: Zika, Helmrich and others, Qualifikations- und Berufsfeldprojektionen bis 2030, IAB-Kurzbericht 18/2012 (BIBB-IAB, QuBe project), compared with Destatis tables
year: 2012
url: https://www.bibb.de/dokumente/pdf/kb1812.pdf
checked: 2026-12-25
tags: [germany, qube, projections, migration, employment, backtest]
---

## What they did

The training institute BIBB and the research institute IAB project labour supply and demand by occupation and
qualification, in a new round every two years or so since 2010. I looked for a check against outcomes, found none, and
set the totals of the 2012 round against today's official figures.

## What they found

- The projection assumed 100,000 net arrivals a year and a population of 79.9 million in 2020. At the end of 2020 it was
  [83.2 million](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/Tabellen/liste-zensus-geschlecht-staatsangehoerigkeit.html).
- Employment was meant to fall to 39.0 million by 2030. In 2025 it stood at
  [45.9 million](https://www.destatis.de/DE/Themen/Arbeit/Arbeitsmarkt/Erwerbstaetigkeit/Tabellen/inlaender-inlandskonzept.html).
- Part of the gap in levels (0.6 million) comes from later revisions of the 2010 figure. The change from 2010 to 2020
  was missed by 4.1 million, about 10%, and in direction.
- The project's [question page](https://www.bibb.de/de/11733.php) says checking results against reality is hardly
  possible as a rule, because they are "if-then" statements. A 228-page methods book contains no such check that a
  keyword search could find.
- The same page links every round, from the first (2010, printed as a book) to the ninth (2026, up to 2045, 141
  occupation groups).

## Limits

Totals are the easy part to miss and say little about the mix of occupations, which these projections are made for. That
migration explains most of the gap is my reading of the population numbers. US experience suggests that the mix is hard
to beat too ([us-job-projections-checked](us-job-projections-checked.md)).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| employed persons in Germany, 2020 | BIBB-IAB QuBe, second round | 2012 | 40.3 | 44.97 | million | far too low |
| change in employed persons, 2010 to 2020 | BIBB-IAB QuBe, second round | 2012 | -0.2 | 3.9 | million | wrong direction |
| population of Germany, 2020 | BIBB-IAB QuBe, second round | 2012 | 79.9 | 83.2 | million | too low |
| employed persons in Germany, 2030 | BIBB-IAB QuBe, second round | 2012 | 39.0 |  | million | open; 45.9 million in 2025, so far off course |
