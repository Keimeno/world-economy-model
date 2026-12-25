---
id: en-roads-thirty-milliseconds
title: The climate simulator En-ROADS answers in 30 milliseconds in a browser, and leaders who used it judged policies better
topic: other-fields
questions: [build]
level: [world]
places: [world]
kind: model
result: Every move of a slider reruns thousands of equations in about 30 milliseconds; after 37 sessions with 949 decision makers those who answered twice could tell strong from weak climate policies better.
meaning: Our own world step takes about the same time, so run it live on every slider move, use the same code for research and public page, and leave out detail that changes no answer.
trust: C
trust_why: Study and facts come from the makers of the tool, there was no comparison group, and only about 32% answered both surveys.
read: abstract
source: Rooney-Varga and others, Interactive simulation with En-ROADS spurs climate action among decision-makers, npj Climate Action 5 (press release)
year: 2026
url: https://www.eurekalert.org/news-releases/1121567
checked: 2026-12-25
tags: [en-roads, climate-interactive, browser, speed, webassembly, decision-makers, public-tool]
scope: the world as one region; energy, land, emissions, climate
detail: 18 linked parts, steps of 45 days from 1990 to 2100
open: partly
language: Vensim, translated to C and WebAssembly (code that runs fast in a browser) with the open tool SDEverywhere
licence: free to use, equations readable, model files only under licence
tested: compared with data since 1990 and with larger models; no error figures published
---

## What they did

Climate Interactive and MIT offer a free simulator with sliders for taxes, technologies and land use. The study surveyed
politicians, diplomats and managers before and after guided sessions and interviewed some of them.

## What they found

- People recognised weak measures (tree planting, waiting for fusion) and strong ones (a carbon price, efficient
  buildings) more often, felt closer to the topic and more able to act. Online sessions worked as well as rooms.
- Nearly 500,000 people have used the tool or its sister, about 25,000 of them leaders. It comes in 22 languages.
- Why it is fast ([makers' page](https://support.climateinteractive.org/support/solutions/articles/47001200009-how-does-en-roads-run-so-quickly-)):
  detail is added only when a question needs it, the model is compiled, and it runs on the user's device without a server.
- The makers say plainly what it is not: [no forecast](https://support.climateinteractive.org/support/solutions/articles/47000888924-what-sort-of-model-is-en-roads-)
  and nothing about single countries, because trade between regions would slow it down.

## Limits

The article itself could not be opened. What people say after a session is not what they do.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| time to run all equations | 30 | milliseconds |  |  | world | 2026 | makers' support page, not the study |
| participants in guided sessions | 949 | people |  |  | world | 2026 | 37 sessions |
| participants who answered both surveys | 32 | % |  |  | world | 2026 | about |
| people who have used the tool or its sister | 500000 | people |  | 500000 | world | 2026 | nearly |
