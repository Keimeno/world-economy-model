---
id: what-if-projections-break-with-their-assumptions
title: What-if projections for COVID-19 held up until their assumptions broke, on average after 22 weeks
topic: other-fields
questions: [accuracy, build]
level: [region, country]
places: [US]
kind: backtest
result: The combined projections had 39-58% less error than a naive rule, yet their 95% ranges held the truth only 78-80% of the time, and a fifth of all weeks dropped out because a new virus variant had ended the scenario.
meaning: This is the closest test of our kind of question. Offer answers as two-by-two tables of assumptions, judge each later only for the time its assumptions held, and give every scenario an expiry date.
trust: B
trust_why: Peer-reviewed review of 14 public rounds with fixed scores, but by the people who ran the hub, and the fitting weeks were picked afterwards.
read: part
source: Howerton and others, Evaluation of the US COVID-19 Scenario Modeling Hub for informing pandemic response under uncertainty, Nature Communications 14
year: 2023
url: https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10661184/fullTextXML
checked: 2026-12-25
tags: [epidemics, scenarios, what-if, ensembles, conditional-projection]
---

## What they did

From February 2021 to November 2022 four to nine teams per round answered the same what-if questions, usually two
uncertain things with two levels each (for example many or few vaccinations, mild or severe variant). Their answers were
combined so that disagreement between teams stayed visible. Later the hub checked which scenario had come closest to
reality and scored only that one.

## What they found

- The two chosen levels enclosed what really happened in 14 of 19 cases that could be checked.
- Against a naive rule the error was 46% smaller for cases, 39% for hospital stays and 58% for deaths. Against a fresh
  four-week forecast it was 41 to 104% larger: a scenario is no substitute for a short forecast.
- Single teams were much too sure: their 95% ranges typically held the truth 40 to 42% of the time, the combination 78 to
  80%.
- Rising, flat or falling was called correctly in 43% of cases, against 33% by guessing.
- A miss has two possible causes, a wrong assumption or a wrong model. Only after sorting out the assumption can the model
  be judged.

## Limits

Some assumptions, such as behaviour, could not be checked at all. The hub did not measure whether decisions became better,
although the results were used for national vaccine advice.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error against a naive rule, cases | 0.54 | ratio |  |  | US | 2021-2022 | 0.61 hospital stays, 0.42 deaths |
| error against a fresh four-week forecast, cases | 1.48 | ratio |  |  | US | 2021-2022 | 1.41 hospital stays, 2.04 deaths |
| truth inside the 95% range, combined projection | 79 | % | 78 | 80 | US | 2021-2022 | cases; deaths 78, hospital stays 80 |
| truth inside the 95% range, typical single team | 40 | % | 40 | 42 | US | 2021-2022 | cases; 42 for the other two |
| projection weeks lost to an unforeseen variant | 20 | % |  |  | US | 2021-2022 | 79 of 400 weeks |
| time until an unforeseen variant arrived | 22 | weeks |  |  | US | 2021-2022 | average, middle value 16 |
| uncertain factors whose two levels enclosed reality | 14 | of 19 |  |  | US | 2021-2022 |  |
