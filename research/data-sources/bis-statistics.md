---
id: bis-statistics
title: The BIS fills the gaps on credit, house prices and central bank rates
topic: data-sources
questions: [data]
level: [country, household, firm]
places: [world]
kind: dataset
result: Free series cover credit in more than 40 economies, house prices in about 60 and central bank rates in more than 40, some of them back to 1946.
meaning: Use them for the debt and housing channels, but check the licence first, because a paid product may show them only if users are not charged extra for them.
trust: A
trust_why: Official statistics from central banks with clear descriptions.
read: part
source: Bank for International Settlements, Data Portal, topic pages and terms of use
year: 2026
url: https://data.bis.org/help/legal
checked: 2026-12-25
tags: [credit, house-prices, interest-rates, licence]
coverage: more than 40 economies for credit and policy rates, about 60 for house prices
detail: country; credit split into households, firms and government
span: private credit for 45 years on average; selected house prices since about 1970 for 23 countries; policy rates mostly since 1980
updated: credit every quarter, selected house prices every month, policy rates daily and monthly
vintages: not given
licence: free with credit to the BIS; allowed in commercial products only if they add no charge for users
access: api, file
key: no
---

## What they did

The BIS collects figures from central banks and joins them into long series that can be compared across countries.

## What they found

- Credit to households and to firms is reported separately. That is what a housing or interest-rate shock needs.
- House prices come in two sets: a long, comparable one and a detailed one with more than 300 series.
- The terms end with the sentence that no other use is allowed, so an unusual use needs a question to the BIS.

## Limits

No key is mentioned in the documentation, but our two test calls to the service returned a web page instead of data. Test again
from the real loading program. Old editions are not mentioned.
