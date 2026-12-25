---
id: fomc-in-silico
title: Twelve simulated Fed members call rate decisions well in a backtest, but their debate adds nothing and the first two live calls missed
topic: language-models
questions: [accuracy, build, language-models]
level: [country]
places: [US]
kind: model
result: Over 218 meetings the simulated committee missed the policy rate by 0.083 points on average, against 0.126 for "no change"; averaging the same members' opinions without any debate did slightly better (0.075).
meaning: Use a plain interest rate rule for central banks in the engine; where a model must judge, average several independent answers and skip staged debates.
trust: C
trust_why: Detailed working paper with good yardsticks, but the backtest restarts from the true rate each time and the live record is two meetings, both missed.
read: part
source: Kazinnik and Sinclair, FOMC In Silico - A Multi-Agent System for Monetary Policy Decision Modeling, NBER conference paper, July 2026
year: 2026
url: https://conference.nber.org/conf_papers/f244384.pdf
checked: 2026-12-25
tags: [agents, central-bank, interest-rates, backtest, live-test]
scope: Interest rate decisions of the US central bank
detail: 12 voting members with their biographies and speeches, meeting by meeting
open: partly
language: unknown
licence: unknown
tested: 218 meetings from 2000 to June 2026, each restarted from the true rate; two live forecasts in 2026
---

## What they did

Each member is played by GPT-4o with a biography, recent speeches and the data known at the time. Members form an
opinion, debate for three rounds and vote. The yardsticks: no change, a standard rate rule, and a vote count without
debate. The work belongs to Stanford's [Economic Simulations with
AI](https://digitaleconomy.stanford.edu/project/economic-simulations-with-ai), whose page lists five papers and no test
across them.

## What they found

- At the 74 meetings where the Fed moved: error 0.128 points and the right direction in 92% of cases; the usual rate
  rule missed by 0.35 points.
- The skill sits in the single opinions. Debate mainly creates agreement: without it, dissent rises by about 40%.
- Large moves are underrated: at the 0.75-point rises of 2022 it expected 0.25 to 0.37.
- Asked directly, GPT-4o can name 97.2% of the past decisions. The authors argue that this did not drive the result,
  since errors were 0.082 points before and 0.092 after the training cutoff (22 meetings).
- Live forecasts written down on 10 April 2026: a cut in April and a rise in June. The Fed held both times.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US policy rate, April 2026 meeting | simulated Fed committee, live | 2026-04 | 3.500 | 3.625 | % (middle of the target range) | wrong direction, 0.125 points off |
| US policy rate, June 2026 meeting | simulated Fed committee, live | 2026-04 | 3.750 | 3.625 | % (middle of the target range) | wrong direction, 0.125 points off |
| US policy rate, emergency cut of March 2020 | simulated Fed committee, backtest | 2026 | 0.780 | 0.125 | % (middle of the target range) | right direction, cut too small |
| US policy rate, September 2022 | simulated Fed committee, backtest | 2026 | 2.600 | 3.125 | % (middle of the target range) | right direction, rise too small |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average error, simulated committee | 8.3 | hundredths of a point |  |  | US | 2000-2026 | 218 meetings, restarted from the true rate |
| average error, same opinions without debate | 7.5 | hundredths of a point |  |  | US | 2000-2026 |  |
| average error, no change | 12.6 | hundredths of a point |  |  | US | 2000-2026 | 37.0 at meetings where the Fed moved |
| average error, rate rule that adjusts slowly | 15.0 | hundredths of a point |  |  | US | 2000-2026 | 35.0 at meetings where the Fed moved |

## Limits

There is no comparison with market prices for the past, only a plan to do so live. A discussant from the ECB
[noted](https://www.ecb.europa.eu/press/conferences/shared/pdf/20260323_forecasting/Holm_Hadulla_presentation.pdf) that
accuracy is much lower when the simulation is not reset to the truth each time. The two live forecasts were made before
the system got its final form.
