---
id: germany-hartz-reforms
title: The Hartz commission aimed for two million fewer unemployed in three years; unemployment first rose to 4.9 million and halved only over 14 years
topic: past-events
questions: [accuracy, parties]
level: [country]
places: [DE]
kind: backtest
result: Unemployment went from 4.06 million (2002) to 4.86 million (2005) against a goal of about two million fewer; models give the benefit reform between 0.1 and 2.8 points of the later fall, with 2.2 points in this study.
meaning: Give labour reforms a slow build-up of five to ten years and a very wide range, and model counting rules, because about 330,000 to 400,000 of the 2005 rise came only from registering welfare recipients as unemployed.
trust: B
trust_why: Official counts and the commission's own text for the test; the effect of the reform itself is model-based and disputed.
read: part
source: Hochmuth, Kohlbrecher, Merkl and Gartner, Hartz IV and the Decline of German Unemployment - A Macroeconomic Evaluation, IZA Discussion Paper 12260
year: 2019
url: https://docs.iza.org/dp12260.pdf
checked: 2026-12-25
tags: [labour-reform, unemployment, benefits, statistics-break]
---

## What they did

The authors measure with a yearly survey of German firms how much more readily applicants were hired after the benefit cut
of 2005 ("Hartz IV"), and put that number into a model of the labour market. Earlier models had to assume how large the
benefit cut felt, which is why their answers differ so much.

The goal is in the [summary of the commission's report of 16 August 2002](https://doku.iab.de/chronik/2x/2002_08_16_20_HartzEndbericht.pdf).
Actual numbers are from the [Federal Statistical Office](https://www.destatis.de/DE/Themen/Arbeit/Arbeitsmarkt/Erwerbslosigkeit/Tabellen/lrarb001.html).
The note on counting is from the [employment agency's research institute, 2006](https://doku.iab.de/forum/2006/Forum1-2006_Konle-Seidl_Moeller_gesamt.pdf).

## What they found

- The commission called its goal ambitious: two million unemployed into work within three years, saving 19.6 billion euros
  of benefits. It said the effect of each part could not be calculated exactly.
- Three years later unemployment was 0.8 million higher, not two million lower. Part of that was the new way of counting.
- From 2005 the number fell in every year but two, to 2.27 million in 2019. The rate fell from 11.7% to 5.0%.
- This study gives Hartz IV 2.2 percentage points of that fall, half of it because firms opened more jobs. Others find 0.1
  (Launov and Wälde) to 2.8 (Krause and Uhlig).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Hartz reforms | Hartz commission | 2002-08 | -2000000 | 799564 | change in registered unemployed, 2002 to 2005 | wrong direction in the time given |
| Hartz reforms | Hartz commission | 2002-08 | -2000000 | -1794625 | change in registered unemployed, 2002 to 2019 | nearly reached after 17 years, not three |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cut in long-term unemployment benefits (Hartz IV) | earnings-related aid replaced by a flat means-tested payment | unemployment rate | -2.2 | percentage points | -2.8 | -0.1 | DE | about 7 years to the new level | range across four model studies |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| registered unemployed | 4061345 | people |  |  | DE | 2002 | yearly average |
| registered unemployed | 4860909 | people |  |  | DE | 2005 | yearly average, new counting rules |
| registered unemployed | 2266720 | people |  |  | DE | 2019 | yearly average |
| extra registered unemployed from counting welfare recipients | 365000 | people | 330000 | 400000 | DE | 2005 | middle of the range is ours |

## Limits

The two million were a goal and not a forecast. The paper does not separate other causes of the fall, such as wage
restraint, world demand or ageing. All effect sizes come from models.

**As an exam question:** poor for growth and jobs, useful for one thing: does the engine keep a political goal apart from
a forecast, and does it know that a change in counting rules can look like a crisis? **To replay it:** monthly
unemployment since 1991 is public.
