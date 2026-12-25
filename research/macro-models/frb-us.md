---
id: frb-us
title: FRB/US, the Fed's main model of the US economy, is free to run in Python and rests on about 60 estimated equations
topic: macro-models
questions: [build, parties]
level: [country]
places: [US]
kind: model
result: About 60 estimated equations, 320 accounting identities and 125 outside inputs cover the whole US economy; a 1 point higher policy rate lowers output by at most 0.4% if people expect the usual pattern, but only 0.1% if they foresee the whole path.
meaning: Copy the recipe (few estimated equations, many identities, a switch for how people form expectations) and use the free Python version as the reference that our own US block has to reproduce.
trust: B
trust_why: Written by the model's own builders and well documented, but it gives no record of errors against real outcomes.
read: part
source: Brayton, Laubach and Reifschneider, The FRB/US Model - A Tool for Macroeconomic Policy Analysis, FEDS Notes, Federal Reserve Board
year: 2014
url: https://www.federalreserve.gov/econresdata/notes/feds-notes/2014/a-tool-for-macroeconomic-policy-analysis.html
checked: 2026-12-25
tags: [usa, central-bank, semi-structural, python, interest-rates]
scope: one country (US); the rest of the world is a simple outside input
detail: quarterly; households, firms, government, finance, prices and wages; no industries, no regions
open: yes
language: Python (PyFRB/US) or EViews
licence: none stated on the download page
tested: no error record in this source; its key effects changed by a factor of two between versions (see frb-us-effects-moved-between-versions)
---

## What they did

The Fed has used this model since 1996 to forecast and to try out policies. The behaviour equations are estimated on US
data in small groups, because the model is too large to estimate in one go. The user chooses how people form
expectations: from average past patterns, or with full knowledge of what the model will produce.

## What they found

- The choice of expectations changes the effect of the same interest-rate rise by a factor of four. Much of the gap comes
  from how long people think the higher rate will last.
- Some households spend all their income at once, others plan ahead with a horizon of about five years. This is a cheap
  way to get realistic spending without modelling every household.
- The model's own error band is wide. Seen from 2014, the 70% band for unemployment at the end of 2016 ran from 3.8% to
  7.0%.
- The [Python package](https://www.federalreserve.gov/econres/us-models-python.htm) holds the equations, the solver,
  example programs and documentation. It was last updated in February 2026, its data in October 2026.

## Limits

US only. No industries, regions or household groups beyond the two kinds above. The path in the data package is a
mechanical extension for illustration, not a forecast by the Fed. No licence text is shown, so check before shipping it.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| policy interest rate | +1 point | output compared with potential | -0.4 | points | -0.4 | -0.1 | US | largest effect, below baseline for 5-6 years | -0.4 if people expect past patterns, -0.1 if they foresee the path |
| policy interest rate | +1 point | inflation | -0.08 | points | -0.08 | -0.02 | US | largest effect | same two settings |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| estimated equations in FRB/US | 60 | count |  |  | US | 2014 | about |
| accounting identities in FRB/US | 320 | count |  |  | US | 2014 |  |
| outside inputs in FRB/US | 125 | count |  |  | US | 2014 |  |
| unemployment rate, model's own 70% band | 5.4 | % | 3.8 | 7.0 | US | end of 2016, seen from 2014 | past patterns setting |
| GDP growth over four quarters, model's own 70% band | 2.75 | % | 1.0 | 4.7 | US | end of 2016, seen from 2014 | past patterns setting |
