# Example households of the ZEW study of the 2025 party programmes

Source: Stichnoth and Hebsaker, "Reformvorschläge der Parteien zur Bundestagswahl 2025: Finanzielle Auswirkungen", ZEW Mannheim, 17 January 2025, with additions of 20 January 2025,
[PDF](https://ftp.zew.de/pub/zew-docs/gutachten/Bundestagswahlprogramme_ZEW_2025.pdf). Pages are pages of the PDF as `tools/source.mjs` counts them, one more than the number printed on the page.
`questions/de/programme-2025-*.json` names both page numbers.

The study shows five household types with five pay levels each, for seven parties: 25 households, 175 results (figures 33 to 37, pages 47 to 51). Each result is the change of
disposable income in euros a year against the law of the time. Only the first effect counts: nobody works more or less.

**What came of it (26 December 2026).** The calculator for taxes and benefits is built (`rules/de/benefits`, `rules/de/tax`, `cases/de/households.ts`). It was compared with all 175 results, Grüne and Die Linke included: 128 lie within 25 euros,
one of five household types passes, and that one only with two readings of ours. **The exam is not passed** ([page](../../../views/HOUSEHOLDS.md), `cases/de/zew.test.ts`). The trial described below came before it, was fitted to
the study and covers five parties. Its numbers are not those of the calculator.

## Files

| File | What it holds |
| --- | --- |
| `households.csv` | the 25 households |
| `results.csv` | the 175 results |
| `assumptions.csv` | what the results rest on, for all seven parties and for all households |
| `others.csv` | 104 results of IW Köln for the same election |
| `extract/read.mjs` | writes the first two files and `others.csv`, checks all four |
| `extract/pictures.mjs` | takes the charts out of the PDF without loss and measures the bars |
| `extract/labels-reading-1.txt`, `-2.txt`, `-3.txt` | the numbers as read three times, the third time by a second reader |
| `extract/tax-only.mjs` | how far income tax and climate payment alone explain the results |
| `extract/benefits-trial.mjs`, `benefits-2024.json` | the second reader's trial: which benefits have to be added, with the amounts of 2024 and their sources |

**households.csv:** `household` name used in results; `type`; `caption` words of the study; `adults`; `earners`; `pay_first`, `pay_second` euros a year (empty: no second adult); `children`; `ages`;
`rent_cold`, `heating` euros, a month is meant but not printed; `rent_level` of the municipality, 1 to 7, for housing benefit; `law` month of the law compared with; `figure`; `page`; `note`.

**results.csv:** `change` in euros a year; `read` how the number was read; `bar` length of the bar as measured, in euros; `pixel` euros of one pixel, so a bar tells the number only to about two pixels.

**assumptions.csv:** `party` (`all`: every party); `group`; `lever`; `from`, `to`; `from_is`, `to_is`: `printed` on that page, `worked out` from printed numbers, `from the law` (rules/de/tax/law.json),
`from another paper` (named in the note), `not printed`; `unit`; `origin`: from the programme, or filled in by ZEW; `example_households`: can it change the 25 households; `doc`; `page`; `quote` in German; `note`.
Documents: `zew` the study, `evista` [description of the ZEW model, 2022](https://ftp.zew.de/pub/zew-docs/dp/dp22026.pdf),
`existence-14` [14th report on the subsistence minimum](https://dserver.bundestag.de/btd/20/044/2004443.pdf),
`paritaet` [standard rates asked for by Der Paritätische, 2023](https://www.der-paritaetische.de/fileadmin/user_upload/Seiten/Presse/docs/expertise_regelsatzberechnung-2023.pdf).

**others.csv:** [IW Policy Paper 4/2025](https://www.iwkoeln.de/fileadmin/user_upload/Studien/policy_papers/PDF/2025/IW-Policy-Paper_2025-Einkommensteuer-Wahlprogramme.pdf), pages 13 to 15, read from the
text by script. `counts`: what is included. No basic support, housing benefit, minimum wage or climate payment.

## How the numbers were read and checked

- All 175 numbers stand only in pictures. Each was read twice by the first reader, first from the page, then from the original chart turned and enlarged. A second reader wrote down all of them
  again from the original charts, enlarged three times, before opening the files. All three readings agree in every case, so no value is marked as uncertain.
- The second reader compared the households and every assumption with its page. Corrected: the state's rate for a partner in 2024 is 506 euros, not 502 as Der Paritätische prints; six rows about the
  highest tax rate were marked as important for the example households, but none earns enough; two quotes; missing starting values. Added: the rate of 372 euros for a child of 6 to 13 (FDP).
- The length of every bar was measured by script. The farthest is 2.1 pixels from its number; that is a very thin bar.
- ZEW's [press release](https://www.zew.de/AM9299-1) names 14 of the results, rounded to 10 euros. All fit.
- Seven results of BSW have neither a number nor a bar. They are entered as 0 and marked. For one of them the press release says that income "would remain the same".
- IW: each amount was compared with the percentage printed below it. All 104 fit.

**Rights.** Neither the study nor the paper of IW prints a licence or a word on reuse (searched on 26 December 2026). Taken over are single numbers with their page and quotes of a few words, no pictures and no running text.

## What a test must know

- **The law is not quite that of July 2024.** The study says "Rechtsstand von Juli 2024" (page 13). Its amounts (13230 less 1446) give a basic allowance of 11784, which became law only in December 2024,
  for all of 2024. With 11784 the tax code reproduces the results, see next point.
- **Without children, from 40000 euros of pay, tax and climate payment are enough.** `tax-only.mjs` runs `rules/de/tax` for five parties: 45 results, all within 6 euros except two of SPD (24 euros at
  120000 for a single, 46 at 180000 for a couple). Both lie where the solidarity surcharge is phased in. A tax-free amount about 200 euros lower than the printed 21189 would close the gap.
- **At the lowest pay benefits decide.** See the next chapter.
- **Minimum wage.** The study does not say whether it changes example households, whose pay is given. Lone parents at 20000 euros gain nothing with BSW although it assumes a higher minimum wage,
  so probably not. The three SPD results at 20000 euros fit without it, too.

## What a calculator needs for the lowest pay

Short answer: income tax, contributions of low pay, child benefit, housing benefit, child supplement, basic support, and the advance on child maintenance for lone parents, all of them claimed in full.
With these, `extract/benefits-trial.mjs` hits 118 of 125 results of five parties within 25 euros, 111 of them within 6. Grüne and Die Linke were not tried. The trial was fitted to the study: where the study
is silent, the version that fits was taken. That is good evidence for what ZEW did, not proof. `zew` is the study, `evista` the paper on its model (law of 2022).

| Lowest pay | Benefits today, a month, in our trial (ZEW prints none) | Rent and heating | Results within 25 euros |
| --- | --- | --- | --- |
| Single, 20000 | housing benefit 168; with the FDP plan basic support instead | 430 and 80 (zew 14) | SPD, CDU/CSU, FDP; not AfD, BSW |
| Lone parent, 1 child, 20000 | child benefit 250, advance on maintenance 301, housing benefit 227, child supplement 157 | 530 and 100 (zew 14) | all five |
| Lone parent, 2 children, 20000 | child benefit 500, advance 602, housing benefit 296, child supplement 313 | not printed; 630 and 120 fit | all five |
| Couple, 40000 | none: tax and climate payment are enough | 530 and 100, without effect | all five |
| Couple, 2 children, 40000 | child benefit 500, housing benefit 380, child supplement 341 | 730 and 140 (zew 14) | all but BSW |

**Which benefits**

- The study names income tax, solidarity surcharge, contributions, child benefit, basic support, housing benefit and child supplement (zew 13). It does not name the advance on child maintenance
  (Unterhaltsvorschuss). The model has it and gives it to lone parents (evista 17, 19, 35), and it counts against the other three benefits (evista 19). Without it all five plans
  miss for the lone parent with two children at 40000 euros, by 177 to 3046 euros.
- Housing benefit and child supplement go first where they cover the need; basic support comes after them (evista 35). Never housing benefit and basic support together (evista 20). Child supplement and
  housing benefit together are possible (evista 19).
- Child supplement: 292 euros a child at most, less 45% of what the parents have above their own need (evista 19 has the rule), and less 45% of the advance. It stays in the FDP plan, measured with the lower rate.
- Housing benefit takes 10% off income for each of three: income tax, health and care, pension. A plan that brings income tax to zero ends one of the three, so housing benefit falls. This is the
  "complicated interaction" that ZEW's press release blames for minus 443 euros (AfD, couple with two children); the trial gives minus 429.
- Contributions: pay of 20000 euros a year is 1667 a month, inside the zone with reduced contributions (evista 16). Tax is then 575 euros, not 517, because less comes off. `rules/de/tax` does this only
  if it is given the monthly pay, and it still takes off the full contributions, so its tax stays at 517. ZEW's results fit 575.
- Children: allowance or benefit, whichever is better (evista 12, 19). Allowance 9540 euros today for both parents, 11000 (CDU/CSU) and 12000 (AfD) in the plans, always with the part for care and
  education. A lone parent has half of it and sets half of the child benefit against it.
- Basic support in the FDP plan (zew 9): 25% of all pay is kept, without an upper end; 537 euros for a single, 966 for a couple.

**Which rent and heating**

- Page 14 prints no unit of time; a month fits. Rents are those of rent level III (zew 14). The printed cold rents are the rent caps of housing benefit for 2022 to 2024, rounded down: 438, 530, 736 for one, two
  and four people ([Bundesrat 270/21](https://dserver.bundestag.de/brd/2021/0270-21.pdf), page 8). The cap for three is 631, so we take 630, and 120 for heating, between 100 and 140. The results fit this and miss with
  the rents of the other types. It stays our guess.
- Heating costs of page 14 count in basic support and child supplement. Housing benefit does not use them: it adds fixed amounts by number of people (110.40, 142.60, 170.20, 197.80).

**Health insurance of people without work**

- The study says nothing about it. The question does not come up: every example household has pay of at least 20000 euros (figures 33 to 37), so nobody lives on basic support alone. The partner without pay is
  insured for free: the couples without children fit within 2 euros (but for one SPD
  result) with no contribution for the partner. A calculator for households without any pay cannot be tested with this study.

**Take-up**

- The study does not say whether everybody claims. The model paper assumes full take-up for its example households (evista 34, 35), and the results fit that. The averages of figures 1 to 32 are another matter:
  there the model uses probabilities of claiming (evista 30, 31), so they are lower than full claims.
- Wealth is tested in the model (evista 18). For the example households nothing is said; the results fit no wealth.

**How much each part matters:** `benefits-trial.mjs parts` leaves out one part at a time. Misses of more than 25 euros among the 25 results at the lowest pay: 3 with everything, 12 without any benefit, 11
without the heating amount in housing benefit, 9 without the child supplement, 8 if the 10% for income tax never ends, 5 without the advance, 4 without reduced contributions.

## Gaps to expect

| Result | ZEW | Trial | What we know |
| --- | --- | --- | --- |
| Single 20000, BSW | 914 | -325 | more than the whole income tax of about 575, so ZEW's household gains benefits as well; no rule on page 12 gives this |
| Couple with 2 children 40000, BSW | 1005 | -657 | the same kind of miss: even if housing benefit did not fall, the trial would give only about 747 |
| Single 20000, AfD | 12 | -25 | small, same place: housing benefit after the tax is gone |
| Lone parent, 1 child, 40000, AfD | 2676 | 3549 | our tax is zero after the reform; ZEW's household keeps 873 euros less |
| Lone parent, 1 child, 80000, FDP | 5134 | 4328 | unknown, perhaps the choice between child allowance and child benefit |
| Couple with 2 children 120000, FDP | 7893 | 6990 | the same |
| Couple 180000, SPD | 1791 | 1837 | with 20989 instead of the printed 21189 euros free of the surcharge (page 6) this and four others at 120000 euros fit |

These seven were not bent into the calculator. `views/HOUSEHOLDS.md` lists every gap of more than 100 euros with its reason; with Grüne and Die Linke, and by the letter of the law, there are 23.

What the study does not say, so that further gaps are likely:

- Any income in euros before a reform, or any single benefit (figures 33 to 37 show changes only).
- The version of housing benefit, child supplement and basic support law. Page 13 says July 2024, but the tax amounts are those of December 2024.
- Grüne (page 8): the tax credit has no highest amount in euros, and how it works together with housing benefit and child supplement is not said. This decides the results at the lowest pay.
- Die Linke (pages 10 and 11): how the threshold of 1400 euros, the higher rates and the rent work together, whether housing benefit stays, and the tax curve in the middle.
- FDP (page 9): what happens to the child supplement and which rate holds for a child. The results fit a supplement that stays; they cannot tell 372 from 379 euros.
- Age of the adults, extra contribution of the health insurer, region (contributions differ in Saxony). We take 40 years, the average extra contribution and not Saxony; the results fit.
- Rounding, months with other income, school costs and other extra needs.

## Open questions

1. Income under the law of the time is not printed, neither in total nor by benefit. Only changes can be tested.
2. Rent and heating of a lone parent with two children are not printed (page 14 names the other types). 630 and 120 euros fit, see above.
3. Whether lone parents get the advance on child maintenance (Unterhaltsvorschuss) is not said. The results fit only if they do, see above.
4. No figure shows a two-earner couple, although page 14 says how pay is split (67% and 33%). They may have been used in the newspaper only.
5. Not described: the curve between 16800 and 70000 euros and the solidarity surcharge (Die Linke); how the threshold of 1400 euros works together with the standard rate of 813 (Die Linke); the highest tax
   credit in euros (Grüne); how the lower standard rate is split by age, what happens to the child supplement, and the child allowance or benefit (FDP); weights of the OECD scale (Die Linke).
   `questions/de/programme-2025-die-linke.json` starts the second zone at 22021 euros: that is our own guess, not ZEW's.
6. Not said for the child allowances of 11000 and 12000 euros: for both parents together or each, with or without the part for care and education. The results fit both parents together, with it.
7. Two papers ZEW builds on could not be opened, because their sites ask for a browser check: ifo and ZEW for the labour ministry, 2023 (tax credit), and ifo research report 152, 2024 (housing benefit).
   The same holds for the [ifo study](https://www.ifo.de/DocDL/sd-2025-digital-02-bloemer-etal-bundestagswahl-2025-wahlprogramme-ZEIT.pdf) of the same election.
8. The FDP objected that its programme does not abolish housing benefit. ZEW kept its assumption and said that rent is covered by a wider basic support
   ([ZDF](https://www.zdfheute.de/politik/deutschland/fdp-wahlprogramm-einkommen-zew-studie-kritik-100.html)). ZDF also reports objections from AfD and Die Linke.
9. Figures 1 to 32 (averages by pay class and by tenth of households) are not recorded here: they are averages over the survey, not households that can be calculated one by one.
10. DIW printed no example households in the summary we read (DIW aktuell 106).

## Assumptions of IW

What IW, DIW, ZEW and ifo print about the state's money is in [programmes-2025](../programmes-2025/README.md).

IW gives its tax curves on pages 23 and 24 in one line each: basic allowance, start of the second zone, start of the top rate, start of the highest rate, top rate, highest rate.

| Party | Curve | Other |
| --- | --- | --- |
| SPD | 13000; 17443; 80000; 277825; 0.45; 0.48 | |
| CDU/CSU | 12096; 25000; 80000; 277825; 0.42; 0.45 | no solidarity surcharge; lone parents 4500; child allowance 11000; child benefit 265 |
| Grüne | 13000; 20000; 73500; 277825; 0.455; 0.48 | surcharge part of the curve; lone parents 4500; child benefit 265; work expenses 1500 |
| FDP | 13000; no second zone; 96600; 277825; 0.42; 0.45 | no solidarity surcharge; child allowance 11000 |
| BSW I | 16800; 20000; 100000; 277825; 0.42; 0.45 | no child allowance |
| BSW II | 16800; 20000; 88000; 277825; 0.55; 0.60 | no child allowance |
| Die Linke | 16800; no second zone; 65000; 250000; 0.53; 0.60 | couples taxed one by one with a transfer (Realsplitting); child benefit 350 |
| AfD | 15000; 25000; 68480; 277825; 0.40; 0.43 | split among all family members, married couples only; no solidarity surcharge |

The law compared with is only called "geltendes Recht". The amounts 12096, 17443 and 68480 are those of 2025. IW's press release gives 2,599 euros for a single with 100000 euros (CDU/CSU), its table 2,559. We keep the table.
Both institutes read some programmes differently, so IW's numbers must not be mixed with ZEW's assumptions.
