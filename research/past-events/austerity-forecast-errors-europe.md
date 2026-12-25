---
id: austerity-forecast-errors-europe
title: In 2010-2011 European countries that planned more austerity missed their growth forecasts by about 1% of GDP for every 1% of GDP cut
topic: past-events
questions: [accuracy, build]
level: [country]
places: [EU, CH, NO, IS]
kind: backtest
result: For each extra percentage point of GDP of planned budget tightening, GDP ended 1.1% lower than the IMF had forecast across 26 European economies.
meaning: Test every effect size this way - if forecast errors line up with the size of the policy, the effect in the engine is wrong - and make the output lost per euro of cuts depend on slack and on whether the central bank can cut rates.
trust: A
trust_why: Simple test with published data and code, repeated with forecasts of the European Commission, the OECD and a private firm.
read: part
source: Blanchard and Leigh, Growth Forecast Errors and Fiscal Multipliers, IMF Working Paper 13/1
year: 2013
url: https://www.imf.org/external/pubs/ft/wp/2013/wp1301.pdf
checked: 2026-12-25
tags: [austerity, multiplier, forecast-error, method]
---

## What they did

They took the IMF forecasts of April 2010 for growth and for budget tightening in 2010-2011 and checked whether the later
error in growth was linked to the planned tightening. If forecasters had used the right effect size there would be no link.

## What they found

- The link was strong: -1.1 (minus 1.1% of GDP per point of tightening), explaining half of the differences between countries.
- It holds without outliers, with controls for debt and bank risk, and for unemployment, consumption and investment.
- With forecasts of others it lies between -1.1 and -0.4, strongest for the IMF and the European Commission.
- It fades later in the crisis (0.3 to 0.5 for 2011-2013) and is absent in 1997-2008 and in emerging economies.
- The real cost of cuts (the multiplier: output lost per euro of cuts) was therefore clearly above 1 in the first years. Forecasters had probably
  assumed far less.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| European austerity 2010-2011 | IMF, 26 European economies | 2010-04 | 0 | -1.1 | % of GDP missed per 1% of GDP of planned tightening | systematic underestimate |
| European austerity 2010-2011 | European Commission, OECD, Economist Intelligence Unit | 2010 | 0 | -1.1 to -0.4 | % of GDP missed per 1% of GDP of planned tightening (range over all forecasters) | same bias |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| budget tightening in a slump with interest rates near zero | 1% of GDP | GDP below forecast | -1.1 | % |  |  | EU | 2 years | comes on top of whatever the forecast already assumed |

## Limits

The multiplier that forecasters had in mind is a guess. The result is an average over countries and says nothing about whether
tightening was right. Other causes that hit the same countries, such as bank trouble, can never be ruled out fully.

**As an exam question:** very good as a method: run the engine for 26 countries at once and check for a link between its errors and
the size of the policy. **To replay it:** the authors posted data and code at the IMF; old forecast editions are public.
