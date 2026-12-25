---
id: dsge-models-vs-simple-forecasts
title: Theory-based models forecast the US economy as well as the Fed's staff, and both are poor beyond the current quarter
topic: macro-models
questions: [accuracy, build]
level: [country]
places: [US]
kind: backtest
result: For 1992-2006, with only the data known at the time, forecasts one to five quarters after the current one explained at most 2% of the later movement in inflation and 9% of that in growth, for the best-known theory-based model; the Fed staff and a statistical model never got above 8% either.
meaning: Do not sell baseline forecasts. Show the simple average as the benchmark in every backtest, and put our effort into the difference a policy makes rather than the path itself.
trust: A
trust_why: Real-time data, published with two critical discussants; later tests for the US and the UK give the same ranking.
read: part
source: Edge and Gürkaynak, How Useful Are Estimated DSGE Model Forecasts for Central Bankers?, Brookings Papers on Economic Activity, Fall
year: 2010
url: https://www.brookings.edu/wp-content/uploads/2010/09/2010b_bpea_edge.pdf
checked: 2026-12-25
tags: [forecast-accuracy, dsge, statistical-models, real-time-data, usa]
---

## What they did

The authors re-estimated the model of Smets and Wouters (households and firms that plan ahead, prices that adjust
slowly, seven data series) for every date on which the Fed staff made a forecast, using the data as published then. They
compared it with the staff forecast, a statistical model on the same seven series, a plain average and "no change".

## What they found

- The theory-based model had the smallest typical errors of the three, except for inflation in the very near term.
- That is a contest between weak forecasts. For inflation six quarters ahead the 95% range is 3.6 points wide.
- A constant (the average of the period) did about as well or better, though that average was only known afterwards.
- Adding 2007-2010 did not change the picture. All methods missed the start and then the depth of the recession;
  forecasts by people caught up faster.
- A model that cannot forecast may still be right about the effect of a policy: if the central bank does its job, what
  is left of inflation is noise.

## Limits

One calm period in one country. In the published discussion Christopher Sims objects: the constant uses future data, and
against methods that were really available the theory-based model won by a clear margin. A later test with four such
models ([Wolters](https://mpra.ub.uni-muenchen.de/36147/1/MPRA_paper_36147.pdf)) finds that their plain average beat the
Fed staff for growth two to five quarters ahead, with errors 8 to 11% smaller, but lost for inflation.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| share of growth movements explained, theory-based model | 0.07 | share | 0.06 | 0.09 | US | 1992-2006 | one to six quarters in the paper's count |
| share of growth movements explained, Fed staff | 0.01 | share | 0.00 | 0.02 | US | 1992-2006 | after the current quarter |
| share of inflation movements explained, theory-based model | 0.01 | share | 0.00 | 0.02 | US | 1992-2006 | after the current quarter |
| typical error, inflation six quarters ahead | 0.9 | points, yearly rate |  |  | US | 1992-2006 | theory-based model; 95% range 3.6 points wide |
