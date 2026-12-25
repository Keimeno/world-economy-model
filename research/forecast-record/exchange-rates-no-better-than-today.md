---
id: exchange-rates-no-better-than-today
title: No model reliably beats the rule that tomorrow's exchange rate is today's
topic: forecast-record
questions: [accuracy, build]
level: [country]
places: [world]
kind: review
result: For 18 currencies against the dollar, the usual models had errors 0.99 to 1.27 times those of the no-change rule one month to four years ahead, a multi-country model up to 1.84 times after four years, and the few successes were short-lived.
meaning: Keep exchange rates at today's level in the baseline with a wide range, treat any other path as a scenario, and never present an exchange rate call as a result.
trust: A
trust_why: Review of the literature since the 1983 puzzle plus a fresh test of the main models, published in the Journal of Economic Literature.
read: part
source: Rossi, Exchange Rate Predictability, Journal of Economic Literature 51(4), 2013 (read as the working paper of February 2013, Universitat Pompeu Fabra No. 1369)
year: 2013
url: https://econ-papers.upf.edu/papers/1369.pdf
checked: 2026-12-25
tags: [exchange rates, meese rogoff, random walk, taylor rule, benchmark, interest rates, purchasing power]
---

## What they did

Meese and Rogoff showed in 1983 that a rule saying "no change" beats economic models of the exchange rate. Rossi
reviewed the studies since then and ran the main models again for 18 rich-country currencies against the dollar, with
data up to 2011, one month and four years ahead.

## What they found

- Models based on interest rates, prices, money or output fit the past but do not forecast. Their errors are 1.00 to
  1.04 times those of the no-change rule one month ahead, and about the same four years ahead.
- A model with many inputs (trade balance, current account, real interest rates) fits the past best and forecasts worst:
  1.03 to 1.27 times the error.
- The best case is a rule that looks at inflation and output gaps in both countries, as central banks do. It gives a
  small gain at short horizons for some currencies, but not on the strictest test.
- When a model works, it works for some countries and for short periods. Results change with the window of years used.
- "No change" without any trend is the hardest rule to beat. Studies that used an easier rule overstate their success.

## Limits

Data end in 2011 and cover rich countries only. The review does not say that exchange rates have no link to the economy,
only that the link cannot be used to forecast. Gains reported in newer studies are not covered.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error relative to the no-change rule, interest rate model, one month ahead |  | ratio | 1.00 | 1.04 | 18 rich countries | up to 2011 | above 1 means the no-change rule is better |
| error relative to the no-change rule, central bank rule model, one month ahead |  | ratio | 0.99 | 1.04 | 18 rich countries | up to 2011 | best simple case |
| error relative to the no-change rule, model with many inputs, one quarter ahead |  | ratio | 1.03 | 1.27 | 16 rich countries | up to 2011 | worst case |
| error relative to the no-change rule, interest rate model, four years ahead |  | ratio | 1.00 | 1.04 | 17 rich countries | up to 2011 |  |
| error relative to the no-change rule, multi-country money and output model, four years ahead |  | ratio | 1.10 | 1.84 | 13 rich countries | up to 2011 | the model others reported as best at long horizons |
