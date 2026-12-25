---
id: policyengine-uk-local-weights
title: PolicyEngine gives each of 650 UK constituencies its own weights over one national household file
topic: agent-and-household-models
questions: [scale, build, parties, accuracy]
level: [district, household]
places: [GB]
kind: model
result: It fits a table of 650 areas by 100,180 households to local figures on age, income and pay in 512 rounds, but shows no error for local figures that it did not fit.
meaning: Copy the method for our local view, with one household file per country and one set of weights per area, and hold back a tenth of the local figures to measure the error.
trust: C
trust_why: Clear and open description by the makers themselves, without an independent check of the local results.
read: part
source: PolicyEngine, Constituency methodology, documentation of policyengine-uk-data
year: 2026
url: https://policyengine.github.io/policyengine-uk-data/constituency-methodology
checked: 2026-12-25
tags: [microsimulation, local, weights, policyengine, uk, open-source]
scope: UK taxes and benefits, with versions for the United States and other countries
detail: Survey households enriched with other surveys, results for 650 constituencies and for local authorities
open: yes
language: Python
licence: AGPL 3.0
tested: The UK Treasury compared it with its own model in 2024, almost 60% of national insurance results within 0.5%, income tax less promising; the Treasury does not use it
---

## What they did

PolicyEngine is a free web tool on which anyone can change UK or US tax rules. Its household file is the Family Resources
Survey, enriched with income from tax statistics. For local results every constituency starts with the same households at
1/650 of their national weight. A computer routine then changes the weights until each area matches the number of people by
age, taxable income by band and pay, while the areas together still match the national totals.

## What they found

- The result is a table with one weight per area and household, 650 by 100,180. Any reform calculated once per household can
  then be added up for each area at almost no extra cost.
- Pay by constituency is partly guessed: missing areas borrow from similar ones, and the top tenth of pay is extended with
  national ratios.
- New constituency borders are handled by a table that splits the old areas by share.

## Limits

- No held-back figures, no error margins and no warning for small areas. Local results on anything outside age, income and pay
  (rent, disability, benefits) depend on national patterns.
- The Treasury's public record of December 2024 says it "does not currently use PolicyEngine" and that income tax results
  need more work ([gov.uk](https://www.gov.uk/algorithmic-transparency-records/hmt-modelling-policy-engine)).
- For the US the makers now publish a check on 739 figures kept out of the fit: the newer household file scores a loss of 0.037
  against 0.317 for the older one, and 95% of 3,704 figures are within 10%
  ([data card](https://huggingface.co/datasets/policyengine/populace-us)). That is the kind of check we want.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Areas with their own weights | 650 | constituencies |  |  | GB | 2024 borders |  |
| Households in the national file | 100180 | households |  |  | GB | 2022-2023 |  |
| Rounds of fitting | 512 | rounds |  |  | GB | 2026 |  |
