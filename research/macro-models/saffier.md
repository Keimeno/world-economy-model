---
id: saffier
title: The Dutch planning office judges election programmes with one compact model, in which taxes and spending cuts work very differently over time
topic: macro-models
questions: [parties, build, accuracy]
level: [country]
places: [NL]
kind: model
result: In Saffier 3.0 a lasting income tax rise worth 1% of GDP lowers GDP slowly, by about 1% after ten years, while an equal cut in government purchases lowers GDP by about 1% at once and by about 0.4% after ten years.
meaning: Our party module should copy this set-up, where measures become a few standard levers in a compact country model, and should show the path over time because taxes and spending cuts rank differently after one year and after ten.
trust: B
trust_why: Full public documentation by an independent public office that uses it for this exact purpose; effects depend on its assumption that people do not look ahead.
read: part
source: Bettendorf, Boeters, van der Horst, Kranendonk and Verstegen, Saffier 3.0 - Technical Background, CPB Netherlands Bureau for Economic Policy Analysis
year: 2021
url: https://www.cpb.nl/sites/default/files/omnidownload/CPB-Background-Document-Saffier-3-0-Technical-Background.pdf
checked: 2026-12-25
tags: [netherlands, election-programmes, fiscal-policy, semi-structural, r]
scope: one country (Netherlands), world trade and foreign prices as outside inputs
detail: quarterly; market sector plus government, 11 kinds of spending; no industries, no regions; household effects come from separate tax models
open: partly (equations and estimates are published, no code release found)
language: R
licence: not given
tested: CPB's published growth forecasts missed by 1.4 points on average for the next year and 0.7 to 0.9 points for the current year (1991-2020), using earlier versions plus judgement
---

## What they did

The office rebuilt its model on Dutch quarterly data for 1996-2019, following the design of the Fed's FRB/US, the Bank
of Canada's LENS and the ECB's ECB-BASE. It names the review of election platforms and coalition agreements as a main
use. It is run next to NiGEM for the world, a tax and benefit simulator and a labour supply model.

## What they found

- The team cut detail on purpose: fewer budget lines and spending types, because extra lines did not change results.
- Data from the last 20 years alone could not pin down key relations, so they mixed estimates with values from the
  literature. We will have to do the same.
- After ten years only 0.6 points of the first 1% of GDP gained by the income tax rise is left, because spending and jobs
  fall.
- The office's own [accuracy review](https://www.cpb.nl/sites/default/files/omnidownload/CPB-Achtergronddocument-Trefzekerheid-CPB-ramingen-1991-2020.pdf)
  names the world economy as the main source of error. Next-year growth was on average predicted 0.4 points too high, and
  0.1 without 2009 and 2020.

## Limits

People in the model do not anticipate announced measures. There is no financial sector and long-run growth is an input.
Some adjustments take longer than ten years, which the authors call unwelcome. Values marked below were read off charts.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| personal income tax | +1% of GDP, lasting | GDP | -1.0 | % |  |  | NL | 10 years | read off the chart; about -0.2 in the first year |
| personal income tax | +1% of GDP, lasting | private consumption | -2.4 | % |  |  | NL | 10 years | read off the chart |
| personal income tax | +1% of GDP, lasting | unemployment rate | 0.44 | points |  |  | NL | 10 years | read off the chart |
| government purchases | -1% of GDP, lasting | GDP | -1.1 | % |  |  | NL | largest effect, about 2 years | read off the chart; -0.95 at once |
| government purchases | -1% of GDP, lasting | GDP | -0.4 | % |  |  | NL | 10 years | read off the chart |
| government purchases | -1% of GDP, lasting | unemployment rate | 0.25 | points |  |  | NL | largest effect, about 5 years | read off the chart |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss, GDP growth next year | 1.4 | points |  |  | NL | 1991-2020 | March forecast, from the CPB accuracy review |
| average miss, GDP growth current year | 0.9 | points |  |  | NL | 1991-2020 | March forecast; 0.7 for the September forecast |
