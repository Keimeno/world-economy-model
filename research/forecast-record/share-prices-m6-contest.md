---
id: share-prices-m6-contest
title: In a year-long open contest only 23% of teams beat pure guessing at which shares would do better than others
topic: forecast-record
questions: [accuracy, build]
level: [firm, world]
places: [US, world]
kind: backtest
result: Of 163 teams ranking the returns of 50 US shares and 50 funds over 12 months, 38 (23.3%) beat equal odds for every outcome and only 3 did so in all 12 months; among the 11 that also built better portfolios the gain in accuracy was at most 2.2%.
meaning: Do not forecast share prices - use today's level plus an assumed average return with a wide range, and show market effects of a policy only as scenarios.
trust: B
trust_why: Live contest on future data with published rules and 163 full entries, but only one year and self-selected teams.
read: part
source: Makridakis, Spiliotis, Hollyman, Petropoulos, Swanson and Gaba, The M6 forecasting competition - Bridging the gap between forecasting and investment decisions, International Journal of Forecasting 41(4), 2025 (read as arXiv 2310.13357)
year: 2025
url: https://arxiv.org/pdf/2310.13357
checked: 2026-12-25
tags: [stock market, share prices, m6, m5, m4, machine learning, competition, averaging, efficient markets]
---

## What they did

For twelve months from early 2022 teams gave, every four weeks, the chances that each of 100 shares and funds would end
up in the best, second best ... or worst fifth. They also had to invest on paper. The bar was a rule that gives each
fifth a 20% chance. Everything was judged on prices that nobody knew yet.

## What they found

- 38 of 163 teams beat the 20% rule on forecasts, 47 (28.8%) beat an equal-weight portfolio, and 11 (6.7%) did both.
- 3 teams beat the 20% rule in all 12 rounds. No team beat the simple portfolio in all rounds.
- Being good at forecasting said little about being good at investing.
- Averaging helps: the average forecast of the best 5 to 15% of teams beat the best single team.

How this fits with the earlier contests in the series: in M5 (42,840 daily sales series of a retailer, 5,507 teams) the
winner, a machine learning method that learns across all series, was 22.4% better than the best simple rule, but only
7.5% of teams beat that rule
(https://statmodeling.stat.columbia.edu/wp-content/uploads/2021/10/M5_accuracy_competition.pdf). In M4 (100,000 mixed
series) two methods that mix statistics and machine learning won; most other complex methods did not beat simple ones.
So machine learning pays with thousands of similar series, not with one country's yearly growth.

## Limits

One year, falling and rising markets mixed, and many teams stopped updating. The task was to rank shares against each
other, not to forecast the market as a whole. For the whole market, Goyal, Welch and Zafirov (Review of Financial
Studies 2024, abstract only) tested 29 newer signals: more than a third no longer work even in the original kind of
test, and half of the rest fail on new data.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| teams that beat equal odds at ranking share returns | 23.3 | % |  |  | world | 2022-2023 | 38 of 163 |
| teams that beat an equal-weight portfolio after risk | 28.8 | % |  |  | world | 2022-2023 | 47 of 163 |
| teams that beat both simple rules | 6.7 | % |  |  | world | 2022-2023 | 11 of 163 |
| largest gain in accuracy among teams that beat both simple rules | 2.2 | % |  |  | world | 2022-2023 |  |
