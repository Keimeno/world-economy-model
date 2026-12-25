---
id: dated-web-search-leaks
title: Restricting a web search to old dates does not keep the future out of a backtest
topic: language-models
questions: [accuracy, build, language-models]
level: [world]
places: [world]
kind: critique
result: With Google limited to pages from before the question opened, 41% of 393 questions still had a page that gave the answer away, and forecasts from leaking pages looked more than twice as good (error 0.108 against 0.242).
meaning: In a backtest let the reader see only archived copies with a proven date, switch live search off, and scan what it read for later facts.
trust: B
trust_why: Direct audit of two search engines on over 70,000 pages, checked by people on a sample; one question site.
read: part
source: El Lahib, Xia, Li, Wang and Pi, Temporal Leakage in Search-Engine Date-Filtered Web Retrieval, arXiv 2602.00758 version 2
year: 2026
url: https://arxiv.org/html/2602.00758
checked: 2026-12-25
tags: [lookahead, web-search, backtest, retrieval, remedy]
---

## What they did

They took 393 resolved questions from the site Metaculus, searched for each with the date filter set to the day the
question opened, and had a model grade every page from 0 (nothing later) to 4 (gives the answer). People checked 134
pages and gave the same grade in 76% of cases. Then a model forecast 93 questions once with clean pages and once with
leaking pages.

## What they found

- A third of all pages held information from after the date.
- Causes: articles updated later, boxes with links to newer stories, wrong page dates, and complete lists in which an
  expected event is missing.
- Clean pages were no better than no search at all in this test (0.242 against 0.244).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| questions with a page that gives the answer, Google | 41.0 | % |  |  | world | 2021-2025 | DuckDuckGo 54.8 |
| questions with a page that points strongly to the answer, Google | 71.0 | % |  |  | world | 2021-2025 | DuckDuckGo 81.2 |
| pages with information from after the date, Google | 33.2 | % |  |  | world | 2021-2025 | DuckDuckGo 34.5 |
| error score with leaking pages | 0.108 | Brier score |  |  | world | 2025 | pages graded 3 or 4 |
| error score with clean pages | 0.242 | Brier score |  |  | world | 2025 | 0.25 is a coin flip |

## Limits

The same model graded the pages and made the forecasts. The authors recommend frozen copies of the web but did not test
them. Careful filtering helps: a [forecasting system of 2026](https://arxiv.org/abs/2604.18576) with four filters let 21
leaks through in 1,375 results (1.5%), and threw away 30% of the clean ones.
