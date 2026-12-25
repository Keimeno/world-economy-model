---
id: local-job-multiplier-corrected
title: The famous estimate that one factory job brings 1.6 more local jobs shrinks to 0.8 when repeated
topic: local-effects
questions: [scale, accuracy]
level: [region, sector]
places: [US]
kind: estimate
result: Repeating the best-known US study with the author's own files and a cleaner method lowers the number of extra local service jobs per new factory job from 1.59 to 0.84, and the claimed bonus for skilled jobs disappears.
meaning: Use 0.4 to 0.8 extra local jobs per new job in an exporting industry, with 1.6 as an upper limit, apply it to labour market regions and not single districts, and use the same number with a minus sign for closures.
trust: B
trust_why: A replication that rebuilds the original result exactly before changing it; German studies with other methods land at 0.4 and 0.6.
read: full
source: Jasper Jacob van Dijk, Local Multipliers in United States Cities, A Replication of Moretti (2010), Oxford Department of Economics Discussion Paper 771
year: 2015
url: https://ora.ox.ac.uk/objects/uuid:71a5dc47-b4e8-4a13-94fb-a6208c13cbbc/files/sbn999721n
checked: 2026-12-25
tags: [multiplier, jobs, replication, cities, moretti]
---

## What they did

[Moretti (2010)](https://eml.berkeley.edu/~moretti/multipliers.pdf) asked how many jobs in shops, services and building
follow when a US city gains a factory job, using ten-year changes from 1980 to 2000. Van Dijk obtained part of his files,
rebuilt the result and then changed what he considered weak: he left the city itself out of the national growth rates,
weighted both decades equally, and counted services sold outside the city, such as finance, as exporting too.

## What they found

- Main result: 0.84 instead of 1.59.
- By skill: 1.46 extra jobs per skilled job (original 2.52) and 0.56 per unskilled job (original 1.04), neither clearly
  different from zero.
- The original paper had swapped two rows, and its split of the new jobs by skill used the wrong base, which almost
  doubled those figures.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| new job in an exporting industry | +1 job | jobs in local services in the same city | 0.84 | jobs | 0.4 | 1.59 | US | 10 years | low value is the German estimate by Gathmann and others, high value the original US one |

## Limits

US cities in the 1980s and 1990s only. The size of the area matters:
[Bartik and Sotherland (2019)](https://research.upjohn.org/up_workingpapers/301), read as an abstract, find about 1.5 jobs
in total per first job (0.5 extra) for commuting zones, a quarter less for counties and a quarter more for states, and
close to 3 in total only for high-tech jobs in places that already have many of them. German estimates: 0.4 after mass
layoffs (`mass-layoffs-spread-through-district`) and 0.64 after subsidy cuts (`east-german-investment-grants`).
