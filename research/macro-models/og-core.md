---
id: og-core
title: OG-Core is a free Python model of age groups and tax policy for eight countries, but one full run can take over two hours
topic: macro-models
questions: [parties, build, scale]
level: [country, household]
places: [US, GB, IN, ID, ZA, PH, ET, MY]
kind: model
result: The code is public domain and has versions for eight countries; it follows households by age and earning power through tax and pension changes, and a before-and-after run can take more than two hours.
meaning: Use it as an occasional check for pensions, debt and long-run tax questions, not inside the live engine; run it in advance on a grid of policies and store the answers.
trust: C
trust_why: Open and actively maintained, but the maintainers warn that parts still change a lot, and I found no test against a real reform.
read: part
source: DeBacker, Evans and others, OG-Core code and documentation, PSL Models
year: 2026
url: https://github.com/PSLmodels/OG-Core
checked: 2026-12-25
tags: [open-source, python, pensions, tax-reform, generations, performance]
scope: one country at a time; money can flow in and out, but there is no trade in goods with other countries
detail: yearly; households by age and lifetime earning power, firms, government budget and debt
open: yes
language: Python 3.12 to 3.15
licence: CC0 1.0 (public domain)
tested: only that the code reproduces its own expected results; no comparison with a real reform found
---

## What they did

The model holds many generations at once. Each group plans work, saving and spending over a lifetime, given taxes and
pensions. A reform changes those plans, wages and interest rates until everything fits again, year by year.

## What they found

- Country versions exist for the United States, United Kingdom, India, Indonesia, South Africa, the Philippines, Ethiopia
  and Malaysia. They differ in how much detail was set from local data.
- The team publishes an expected output file so that anyone can check an installation. We should ship the same.
- A [UN training site](https://eapd-drb.github.io/UN-OG-Training/OG/intro.html) says the approach fits large reforms and
  questions between generations, and that a country version needs thousands of input values.

## Limits

Once a reform is known, what people expect is what happens, and government debt must stop growing faster than the
economy in the long run. It is a tool for the long run, not for booms and slumps. The bigger model of this kind, the
[Penn Wharton model](https://budgetmodel.wharton.upenn.edu/model-docs/OLGDocumentation.pdf), documents health, insurance
and income shocks over 171 pages, but I found no public code. Its result for the 2025 US tax bill is in
us-tax-bill-seven-modellers.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| time for one full before-and-after run | 2 | hours |  |  |  | 2026 | can take more than this, says the documentation |
| country versions of OG-Core | 8 | count |  |  | world | 2026 |  |
