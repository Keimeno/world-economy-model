---
id: austria-agent-model-forecasts
title: An agent-based model of Austria beats a small statistical model on GDP, but not reliably
topic: agent-and-household-models
questions: [accuracy, build, scale]
level: [country, sector, person]
places: [AT]
kind: model
result: Over 2010 to 2019 its GDP error was 26% smaller than a small statistical model's one year ahead and 49% smaller three years ahead, but 13% larger one quarter ahead, and none of these differences is statistically reliable.
meaning: Build the layer of single households and firms to show who is affected, and let it forecast GDP only where it beats a one-line rule in our own backtests.
trust: B
trust_why: Peer-reviewed (European Economic Review 2023) with open code, but tested on revised data and without reliable gains, and later tests against a simpler rule were less kind.
read: full
source: Poledna and Kaniovski, Economic Forecasting with an Agent-based Model, WIFO slides of 5 February 2026, reporting Poledna, Miess, Hommes and Rabitsch, European Economic Review 151 (2023)
year: 2026
url: https://www.wifo.ac.at/wp-content/uploads/upload-3765/abm_slides.pdf
checked: 2026-12-25
tags: [agent-based, gdp, inflation, sectors, backtest, migration]
scope: Whole economy of Austria with households, firms in 62 industries, a bank, the state and a central bank; foreign trade comes from outside the model
detail: One to one, 8.9 million people and about 600,000 firms, by quarter
open: yes
language: MATLAB (others rewrote it in Julia, Python, Java and C++)
licence: unknown
tested: Out of sample 2010 to 2019 against a small statistical model, GDP error 13% larger at one quarter, 26% smaller at one year and 49% smaller at three years, none of it statistically reliable
---

## What they did

An agent-based model follows single households and firms that act on simple rules, and adds them up. This one holds
4,729,215 economically active people, 4,130,385 inactive people and about 600,000 firms. Every setting is read from
national accounts, input-output tables (who buys what from whom) and business statistics; nothing is tuned to fit.

It was started in 39 different quarters from 2010 to 2019 and run 12 quarters ahead. The average of 500 runs was compared
with a VAR (a small statistical model in which a few series explain each other). The error measure is the root mean
squared error (the typical miss, with large misses counted more).

## What they found

Gain against the VAR in %, plus means a smaller error; p-value in brackets (below 0.05 counts as reliable):

| Quarters ahead | VAR error, GDP | GDP | Inflation | Exports |
| --- | --- | --- | --- | --- |
| 1 | 0.45 | -13.0 (0.36) | 9.8 (0.21) | 10.0 (0.45) |
| 2 | 0.82 | 4.3 (0.82) | 7.0 (0.02) | 28.8 (0.04) |
| 4 | 1.78 | 25.6 (0.40) | 0.1 (0.99) | 47.4 (0.06) |
| 8 | 4.06 | 46.0 (0.39) | -0.4 (0.92) | 60.5 (0.16) |
| 12 | 5.83 | 49.2 (0.50) | -0.5 (0.90) | 62.2 (0.26) |

- By industry the picture is mixed. Construction errors are 8% to 24% smaller at every horizon. Real estate errors are 39%
  to 271% larger, information and communication 65% larger at three years.
- A scenario with 250,000 refugees in two years, close to 2015, raises unemployment by 2.3 points in the second year and
  1.8 points in the fifth. Nearly all of the extra unemployed in the second year are the refugees themselves.

## Limits

- Revised data were used, not the figures known at the time. Exports, imports and public spending follow simple rules from
  outside the model.
- The VAR is a weak opponent. In the Canadian test (note `canada-agent-model-canvas`) a one-line rule beats it as well.
- An Oxford team ran this model for 38 countries and found GDP errors 3% to 12% larger than a one-line rule's (note
  `oecd-agent-model-38-countries`). A 2026 test found the one-line rule clearly better for Austria itself one year ahead,
  with a variant of the model (note `eu-agent-model-beforeit`).
- We read the slides, not the paper: the free copy of the paper refuses automated reading.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| refugee arrivals | 250000 people in two years | unemployment rate | 2.3 | percentage points |  |  | AT | year 2 | model result, not observed |
| refugee arrivals | 250000 people in two years | unemployment rate | 1.8 | percentage points |  |  | AT | year 5 | model result, not observed |
| refugee arrivals | 250000 people in two years | unemployment rate of native men | 0.7 | percentage points |  |  | AT | year 5 | model result, not observed |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GDP error of the VAR, 4 quarters ahead | 1.78 | % (unit not stated) |  |  | AT | 2010-2019 | comparison model |
| GDP error of the VAR, 12 quarters ahead | 5.83 | % (unit not stated) |  |  | AT | 2010-2019 | comparison model |
| GDP error cut by the agent-based model against VAR, 1 quarter ahead | -13.0 | % |  |  | AT | 2010-2019 | minus means a larger error, p 0.36 |
| GDP error cut by the agent-based model against VAR, 4 quarters ahead | 25.6 | % |  |  | AT | 2010-2019 | p 0.40 |
| GDP error cut by the agent-based model against VAR, 12 quarters ahead | 49.2 | % |  |  | AT | 2010-2019 | p 0.50 |
| Inflation error cut by the agent-based model against VAR, 4 quarters ahead | 0.1 | % |  |  | AT | 2010-2019 | p 0.99 |
| Real estate output error cut against VAR, 12 quarters ahead | -271 | % |  |  | AT | 2010-2019 | minus means a larger error, p below 0.01 |
