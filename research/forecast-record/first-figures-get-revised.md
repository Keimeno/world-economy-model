---
id: first-figures-get-revised
title: First growth figures are later changed by 1 to 1.7 points on average, so backtests must use the data of the day
topic: forecast-record
questions: [accuracy, data, build]
level: [country]
places: [US, world]
kind: review
result: US quarterly growth (as a yearly rate) was changed by 1.0 point on average within about a year and by 1.7 points up to today's figures (1965 to 2006).
meaning: Store every series with the date it was published, run each backtest on the edition available that day, score it against a figure from one to three years later, and give today's starting point a range as well.
trust: A
trust_why: Review in the Journal of Economic Literature by the founder of the main archive of old data editions; many studies agree.
read: part
source: Croushore, Frontiers of Real-Time Data Analysis, Journal of Economic Literature 49(1), 2011 (read as the version of December 2009)
year: 2011
url: https://facultystaff.richmond.edu/~dcrousho/docs/Croushore%20Real%20Time%20Frontiers%2009Dec.pdf
checked: 2026-12-25
tags: [data revisions, real-time data, vintages, gdp, output gap, nowcasting, backtesting, alfred]
---

## What they did

Croushore reviewed the research on data revisions: how large they are, and what goes wrong when studies of forecasts or
policy use today's figures for past decisions. He also measured revisions in the archive of old US data editions that he
helped to build at the Philadelphia Fed.

## What they found

- Revisions are large and go on for years. Growth of consumer spending in the second quarter of 1973 was first given as
  +0.8%, stood at -1.3% in 1982 and ended at -0.2% in the revision of December 2003. GDP growth for the fourth quarter
  of 2008 went from -3.8% to -6.2% within a month.
- Average size of the change from the first figure to the latest one: growth 1.7 points, consumer spending 1.3, factory
  output 2.2, inflation 0.7, employment 0.6 (all as yearly rates).
- A new forecasting method can seem to beat professionals only because it was tested on revised data they never had.
  This is the mistake that led to the archive.
- What to score against: an early figure, or the last one before the statistical office changes its definitions. Today's
  figure punishes forecasters for changes of method that they could not know.
- Spare capacity (the output gap) is the worst case: it can be estimated well for the past and hardly at all for the
  present. The author names policy that was too loose in the 1970s as a result.

The present is as hard to know as the near future. A New York Fed study finds that at the end of a quarter the private
average is closer to the final growth figure than the first official release is (2006 to 2024, outliers left out,
https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr1152).

## Limits

Mostly US data and quarterly figures as yearly rates, which are more volatile than yearly growth. For yearly growth in
Germany the change from first to final figure averaged 0.4 points between 1968 and 1999 (see the note on Germany 1967 to
2010).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| change in quarterly growth from the first figure to the yearly revision | 1.01 | points |  |  | US | 1965-2006 | average size, as a yearly rate; spread 1.34 |
| change in quarterly growth from the first figure to the latest one | 1.67 | points |  |  | US | 1965-2006 | average size, as a yearly rate; spread 2.18 |
| lean of growth revisions from the first figure to the latest one | 0.52 | points |  |  | US | 1965-2006 | first figures too low |
| change in quarterly consumer spending growth from the first figure to the latest one | 1.28 | points |  |  | US | 1965-2006 | average size, as a yearly rate |
| change in quarterly employment growth from the first figure to the latest one | 0.56 | points |  |  | US | 1965-2006 | average size, as a yearly rate |
| change in quarterly inflation from the first figure to the latest one | 0.68 | points |  |  | US | 1965-2006 | average size, price level of GDP |
