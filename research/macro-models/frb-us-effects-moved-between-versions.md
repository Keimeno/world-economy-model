---
id: frb-us-effects-moved-between-versions
title: The Fed's own model changed its answers by a factor of two within ten years
topic: macro-models
questions: [accuracy, build]
level: [country]
places: [US]
kind: critique
result: Across 46 versions of the same model from 1996 to 2007, the GDP loss from a 1 point rate rise after two years ranged from 1.1% to 2.3%, and the unemployment cost of lowering inflation by 1 point rose from 2.25 to over 5.5 before a revision brought it back to 3.3.
meaning: Keep every version of our engine and rerun old questions on it, because the drift of our own answers is a cheap and honest measure of how unsure we are.
trust: B
trust_why: Uses the Fed's complete archive of model versions and matching data; written by a Fed economist and later published in a journal.
read: part
source: Tetlow, Real-Time Model Uncertainty in the United States - Robust Policies Put to the Test, Federal Reserve FEDS Paper 2010-15
year: 2010
url: https://www.federalreserve.gov/pubs/feds/2010/201015/index.html
checked: 2026-12-25
tags: [model-uncertainty, versioning, central-bank, usa, interest-rates]
---

## What they did

The author reran the same experiments on 46 archived versions of FRB/US, each with the data of its time, and compared
the results with those of the last version. He then asked which simple interest-rate rules would have worked across
versions.

## What they found

- The changes were made with care by the same team to answer the questions of the day: a productivity boom, large data
  revisions, a new investment block around 2001. Answers still doubled or halved.
- The 2007 revision was made in large part to bring the cost of lowering inflation down, so results also shape models,
  not only the other way round.
- The effect of rates depends on share prices at the start: a boom makes the same rate rise bite harder.
- A rule tuned to one version did 66 to 80% worse when another version was the true one. Rules that look only at the
  change in unemployment held up better, and a rule that looks only at inflation did very badly.
- An [earlier edition](https://www.ecb.europa.eu/events/pdf/conferences/intforum3/Tetlow.pdf) with 30 versions finds that
  the effect of public spending on unemployment also moved with the version.

## Limits

One model in one country, before the financial crisis. It measures how much one team's answers moved, not which answer
was right.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| policy interest rate | +1 point, lasting | GDP | -1.45 | % | -2.3 | -1.1 | US | 8 quarters | 1996 version; range over 46 versions, -1.1 in 2007 |
| value of the dollar | +10%, lasting | GDP | -1.0 | % | -2.1 | -0.8 | US | 8 quarters | 1996 version; -2.1 in 1998, -0.8 in 2002, -1.3 in 2007 |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| extra unemployment, added up over 5 years, to lower inflation by 1 point | 3.3 | point-years | 2.25 | 5.5 | US | versions of 1996-2007 | 2.25 in 1996, above 5.5 in 2004-2006, 3.3 in 2007 |
