---
id: korpi-lakomaa-swedish-municipalities
title: Left-run Swedish municipalities spend about 2% more, but only under one definition of left-run
topic: party-platforms
questions: [parties, scale, accuracy]
level: [district]
places: [SE]
kind: critique
result: A 2026 replication reproduces 2.0% higher total and 2.5% higher current spending under left-wing majorities, but counting minority and Green coalitions cuts this to 1.3% and 0.8% and makes both statistically unclear.
meaning: At municipal level use a party effect on spending of 0% to 3%, tie it to the exact coalition, and never average over all governments of one side.
trust: B
trust_why: Open data and code, exact reproduction of the original, and a published reply by the original author who disputes the new definition.
read: full
source: Korpi and Lakomaa, Do Parties Matter for Economic Outcomes? A Replication Study of Pettersson-Lidbom, Journal of Comments and Replications in Economics 5 (2026-1)
year: 2026
url: https://www.econstor.eu/bitstream/10419/337527/1/JCRE-2026-01.pdf
checked: 2026-12-25
tags: [partisan-effects, municipalities, replication, coalition]
---

## What they did

A well-known study of about 290 Swedish municipalities (1974-1994) compared places where the left just won or just missed
half of the votes. It found 2% to 3% more spending and taxes, 7% lower unemployment and 4% more municipal staff under the
left ([abstract, 2008](https://ideas.repec.org/a/tpr/jeurec/v6y2008i5p1037-1056.html)). The new paper repeats it with registers that show who really governed.

## What they found

- With the original definition (Social Democrats and Left Party with a majority) the results are reproduced exactly.
- About 16% of the cases had been set aside as undefined, and 33% of those close to the threshold. Counting left minority
  governments and coalitions with the Greens as left-run shrinks every effect, and none is statistically clear any more.
- With those two kinds of government counted separately, the effect of a plain left majority grows to about 3%.

## Limits

The [reply](https://www.econstor.eu/bitstream/10419/337528/1/JCRE-2026-02.pdf) of the original author argues that sorting governments by what they did after the vote mixes cause and effect. The
replication does not report on unemployment. The period ends in 1994. The disagreement is wider than Sweden:
for US cities Ferreira and Gyourko (2009) report no party effect on spending, while a study of nearly 1,000 mayoral
elections finds that Democratic mayors spend and borrow more ([abstract, 2016](https://dspace.mit.edu/handle/1721.1/107802)).

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| party of the municipal government | left majority instead of right, original definition | total spending per resident | 2.0 | % | 0.0 | 4.0 | SE | one term | 1974-1994; range is two standard errors, our calculation |
| party of the municipal government | left majority instead of right, original definition | current spending per resident | 2.5 | % | 0.3 | 4.7 | SE | one term | 1974-1994; range is two standard errors, our calculation |
| party of the municipal government | left-run in any form instead of right | total spending per resident | 1.3 | % | -0.5 | 3.1 | SE | one term | 1974-1994; range is two standard errors, our calculation |
| party of the municipal government | left-run in any form instead of right | current spending per resident | 0.8 | % | -1.2 | 2.8 | SE | one term | 1974-1994; range is two standard errors, our calculation |
| party of the municipal government | left majority instead of right, original definition | municipal income tax rate | 1.3 | % | 0.5 | 2.1 | SE | one term | change in the rate relative to itself; range is two standard errors, our calculation |
