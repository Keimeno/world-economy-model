---
id: euro-area-agent-model-crises
title: In the financial crisis an agent-based model of the euro area was worse than simple statistics for the first year
topic: agent-and-household-models
questions: [accuracy]
level: [country, sector]
places: [EU]
kind: backtest
result: For forecasts made in 2007 and 2008 its GDP error was 59% larger than a small statistical model's one quarter ahead and 6% larger one year ahead, but 53% smaller three years ahead.
meaning: Do not promise to see a crisis coming; show a deep fall as one possible outcome, and expect detailed models to help with the slow years after a crash rather than with its start.
trust: B
trust_why: Detailed error tables for several periods and rivals, but a working paper by the model's own authors, run with hindsight on revised data.
read: part
source: Hommes and Poledna, Analyzing and forecasting economic crises with an agent-based model of the euro area, Tinbergen Institute Discussion Paper 2023-013/II
year: 2023
url: https://papers.tinbergen.nl/23013.pdf
checked: 2026-12-25
tags: [agent-based, financial-crisis, recession, gdp, dsge, backtest]
---

## What they did

The Austrian model was rebuilt for the euro area at one agent per 1,000 people or firms (342,650 households and 22,650 firms
in 2019, 64 industries). One version adds a credit crunch: firms with too much debt cannot invest. Forecasts of up to 12
quarters were made from 48 start dates (2005 to 2016), 500 runs each, and compared with a one-line rule (AR(1)), a small
statistical model (VAR) and a well-known DSGE model (the standard central bank type). Crisis years were scored separately.

## What they found

GDP, gain in % against the rival named; plus means a smaller error. Version with the credit crunch:

| Period and rival | 1 quarter | 2 | 4 | 8 | 12 |
| --- | --- | --- | --- | --- | --- |
| 2005 to 2019, against AR(1) | 5 | 16 | 30 | 57 | 70 |
| 2005 to 2019, DSGE model against AR(1) | 10 | 22 | 34 | 54 | 69 |
| 2007 to 2011, against VAR | -59 | -27 | -6 | 33 | 53 |
| 2010 to 2015, against VAR | 21 | 41 | 57 | 72 | 75 |

- Over the whole period the agent-based model and the DSGE model are equally good on GDP. None of these GDP gains is
  statistically reliable (p 0.14 to 0.42).
- For inflation neither beats the one-line rule by a useful amount.
- Started at the end of 2006, the model shows a crisis coming from inside the economy, but milder than the real one. Only
  when it is given the actual collapse of exports does it reach the true depth.
- Given actual exports and public spending, its GDP errors are 21% to 44% smaller than those of a statistical model with
  the same inputs from two quarters on.

## Limits

- All of this is hindsight on revised data. The start of the credit crunch depends on a debt threshold the authors set, and
  they say data on debt by industry are missing.
- The basic version without a credit crunch was 5% to 20% worse than VAR at every horizon in 2007 to 2011.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Euro area recession, first quarter of 2009 | Hommes and Poledna, model started on data to end 2006 | 2023, hindsight | a milder fall, shown only in a chart | -11.4 | % GDP growth, annual rate | direction right, depth missed |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GDP error cut by the agent-based model against AR(1), 4 quarters ahead | 30.4 | % |  |  | EU | 2005-2019 | euro area, version with credit crunch, p 0.18 |
| GDP error cut by the agent-based model against AR(1), 12 quarters ahead | 70.3 | % |  |  | EU | 2005-2019 | euro area, version with credit crunch, p 0.15 |
| GDP error cut by a DSGE model against AR(1), 4 quarters ahead | 34.0 | % |  |  | EU | 2005-2019 | euro area, p 0.21 |
| GDP error cut by a DSGE model against AR(1), 12 quarters ahead | 69.4 | % |  |  | EU | 2005-2019 | euro area, p 0.14 |
| GDP error cut by the agent-based model against VAR, 1 quarter ahead | -58.8 | % |  |  | EU | 2007-2011 | euro area, minus means a larger error |
| GDP error cut by the agent-based model against VAR, 4 quarters ahead | -5.9 | % |  |  | EU | 2007-2011 | euro area, minus means a larger error |
| GDP error cut by the agent-based model against VAR, 12 quarters ahead | 52.8 | % |  |  | EU | 2007-2011 | euro area, p 0.00 |
