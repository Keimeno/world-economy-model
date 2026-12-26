# What official papers say a pension measure would do

Yardsticks for the calculator of pension reforms, and the reform the German government was drafting at the end of 2026. Read on 26 December 2026.
Every row was compared with its page by a second reader, who corrected some and added 104. `checked_by` in [documents.csv](documents.csv) is empty for the papers the second reader added: nobody has checked those rows yet. The same holds for nine new rows from papers already in the list (Bundesbank 2019 and 2022, council spring 2026).

| File | What it holds |
| --- | --- |
| [estimates.csv](estimates.csv) | One row per measure, outcome and year, as printed: value without the measure, with it, or the change. Empty where the paper does not print it |
| [documents.csv](documents.csv) | The papers, with date and link |
| [reform-2026.csv](reform-2026.csv) | What the drafts of November 2026 would change, with page and the German words |
| `extract/` | `estimates.mjs` reads the papers and writes the first two files, `typed.mjs` holds tables that exist only as pictures, `curves.mjs` measures two figures that print no numbers, `check.mjs` checks sums, limits and quotes, `second.mjs` compares the second reading; `estimates.mjs --compare` reads the papers again |

Shares are 0.186, a change of 0.4 points is 0.004. `year` is a word where the paper names no year ("largest" = largest gap in any year up to 2080). Lever `package` means several changes at once: never compare such a
row with one lever of ours. Where the parts are few, `assumptions` lists them after "changed together", so that a calculator can run them together. Compare changes, not levels, because every paper starts from another law
and another population, and the council also works out the pension level in another way (49.5% in 2023, official 48.2%).

## The reform of 2026

**Stage on 26 December 2026: a draft of the labour ministry, not a bill.** The cabinet has not decided it, and neither Bundesrat nor Bundestag has it. Two official sources say so independently: the government's press
conference of 9 December and the records of the Bundestag of 16 and 18 December. The government's press conferences of 14 and 18 December do not mention pensions.

| Date | What happened | Source |
| --- | --- | --- |
| 23 June | The Commission on old-age security hands over 33 recommendations | `ask-2026` |
| 2 July | The coalition committee of CDU, CSU and SPD wants to carry them out quickly | [government](https://www.bundesregierung.de/breg-de/aktuelles/faq-rentenreform-2444534) |
| 27 November | Labour minister Schweitzer (SPD) presents a draft for a first law, key points for a second one, and a fact paper that expects the cabinet in December | `refe-2026-11-27`, `eckpunkte-2026-11-27`, `faktenpapier-2026-11` |
| 2 December | The government speaks of an agreement on the full pension after 45 years and still plans the cabinet before Christmas | `rpk-2026-12-02`, part 10 |
| 9 December | The government says the reform comes early in 2027 as one package, including the law on the funded pension; its start on 1 January 2028 stands | `rpk-2026-12-09`, part 6 |
| 16 December | The minister tells the Bundestag that much is agreed, the parties are still talking, and the next decisive steps come in 2027 | `btp-21-117`, pages 18, 29 and 30 |
| 18 December | A speaker of CDU/CSU still calls it a ministry draft that has become public, and names conditions for it | [Bundestag, 119th sitting](https://dserver.bundestag.de/btp/21/21119.pdf), page 25 |

**What draft and key points say**

1. From birth year 1968 on, the regular retirement age follows life expectancy: two thirds of each change count as longer work. For birth years 1964 to 1967 it stays at 67.
2. People with 35 insured years can retire at the earliest three years before the regular age. For birth year 1968 that is 64 instead of 63. For severely disabled people the age rises too, from birth year 1970 on.
3. For them, each month of early retirement costs 0.4% of the pension instead of 0.3%, for everybody born from July 1965 on.
4. The full pension after 45 years stays, two years before the regular age. From birth year 1964 on, only work, care and raising children count towards the 45 years.
5. From 2030 on, everybody who starts a business from 2027 on is insured, unless a professional scheme covers them. New board members are insured as soon as the law is in force, members of the Bundestag from the next term on.
6. From 2028 on, people in small jobs can no longer opt out, except pupils and people working in private homes. The limit stays at 633 euros for good.
7. A funded pension (gesetzliche Kapitalrente) starts in 2028 with an extra contribution of 0.5% that rises to 2% in 2031. It pays out from 2032. The draft fixes only this frame.
8. Rehabilitation gets more money, early part-time work ("block model") ends in 2030, and one national body replaces the regional pension insurers.
9. The key points add for the second law: from 2032 the ageing factor counts 0.33 instead of 0.25, and nobody may be worse off than under the law of today.
10. They also promise that new pensions from 2032 on start at a level of at least 48%, topped up with tax money until the funded pension is large enough.

**Still open**

- The full pension after 45 years. Reporters and the news agency dpa said on 1 to 3 December that the coalition agreed to move it, by 2047, from two years to one year before the regular age. No official text of this exists that we
  could find, and on 2 December the ministry gave no figure for it. It is not in `reform-2026.csv`, which shows the draft of 27 November.
- How the funded pension is invested and paid out, how the top-up works and what it costs, and how the new contribution enters the yearly pension rise.
- Civil servants: a working group of federation and states shall report by the end of 2027.
- When the cabinet decides. No date was named.

**What it would cost and save** (draft, pages 2 to 5 and 120 to 125; without funded pension, ageing factor and top-up, because they are not in the first law)

| | 2031 | 2035 | 2040 | 2050 |
| --- | --- | --- | --- | --- |
| Contribution rate, law of today / draft, % | 20.1 / 19.9 | 20.8 / 20.5 | 21.0 / 20.6 | 21.2 / 20.6 |
| - old-age pensions alone (points 1 to 4) | 20.0 | 20.7 | 20.8 | 20.8 |
| - self-employed alone | 20.0 | 20.7 | 20.8 | 21.0 |
| - small jobs alone | 20.1 | 20.8 | 21.0 | 21.0 |
| Pension level, law of today / draft, % | 48.0 / 48.0 | 46.9 / 47.3 | 46.4 / 46.8 | 46.1 / 46.8 |
| Federal money, change in billion euros | -2.1 | -3.0 | -3.7 | -6.3 |

The draft calls the effects of later retirement and of insuring the self-employed very uncertain. With all its recommendations the commission itself expects a rate about 1.5 points lower in 2050, plus the 2% for the funded
pension. The Bundesbank read this off the commission's figures; it did not calculate it. The council simulated five of the proposals in November 2026: federal money 5.4 billion euros lower in 2035 and 9.6 billion in 2040.
It prints no contribution rate.

## Which measure has which yardstick

Points of the contribution rate; the pension level is in the file. "Council" is the Council of Economic Experts.

| Measure | Sources | Size |
| --- | --- | --- |
| a. Higher retirement age | law of 2007; pension insurance 2007; government 2014; council (4); Bundesbank 2019, 2022; commissions of 2020 and 2026; EU | 65 to 67: -0.5 in 2030, level +0.6. Back to 65: +1.0 in 2060 and 2080 (council 2016). Two years more, 69 in 2060: -1.0, level +1. Tied to life expectancy: -0.2 in 2040, -0.7 in 2060, -1.1 to -1.2 in 2080 (council). Half a year more: -0.35 to -0.5 (commission 2026) |
| b. Level of 48% | laws of 2018 and 2025, bill of 2024; council (4); Bundesbank 2019, 2022; government 2010 for 46% | +1.3 in 2040 (bill of 2024), +2.0 in 2080 (council 2023), +3.2 in 2080 (council 2020), +4 to +5 in 2070 (Bundesbank). 46%: +0.7 in 2030 (2010). The law of 2025 costs federal money instead: 11.0 billion in 2031 |
| c. Highest rate | law of 2018; council (2); Bundesbank 2019. Together with a floor: also commission 2020, advisory board 2021 | 20% in 2025: 4.9 billion of federal money. 20% for good: level of 30% in 2070 (Bundesbank), 32% in 2080 (council 2020). With 48%: federal money of 7% of GDP in 2080 |
| d. Ageing factor | council (2); commission 2026; Bundesbank 2026 | 0.25 to 0.5: -0.9 in 2040, -1.9 in 2080. To 0.33: see below |
| e. Full pension after 45 years | pension insurance 2007; law of 2014; council 2020, 2026; commission 2026 | Ended: -0.3 in 2030 and in 2080, people retire a quarter of a year later (council 2020, measured). Full pension at 65 after 45 years when the regular age is 67: +0.1 to +0.2 and 2.1 billion euros in 2030 (pension insurance 2007). From 63 on: 3.1 billion in 2030 (prices of 2014). Ended without anybody working longer: 0.43 billion a year for each year's new pensioners, 1.3 to 1.7 billion in 2030 (council 2026) |
| f. Federal money | bill of 2024; pension insurance (second hand); council | One point is worth 19.2 billion euros (2024). One billion is 0.05 points (2027). 10 billion a year: -0.3 in 2040 |
| g. 100,000 migrants a year | council (4); finance ministry; EU (a third more or less) | -0.2 in 2035, -0.3 in 2060, +0.1 in 2080; in 2016 the council had -0.4 and +0.1 |
| h. More people at work | council (3); pension report 2026; EU | People retire at 67 instead of 66: -0.3 in 2035, -0.8 in 2080. 1.6 million employees more in 2040: -0.4 |
| i. Civil servants, self-employed | council (2); commission 2026; draft of 2026 | Civil servants: -0.4 in 2060, +0.1 in 2080. Self-employed: -0.2 (draft, 2050) to -0.5 (commission); all new ones -0.4 in 2060 and +0.2 in 2080 (council 2016). Both: -0.8 and +0.5 |
| j. Pensions follow prices | council (2). With a new start level: Bundesbank 2022, commission 2020 | -1.6 in 2035, -1.2 in 2080; dearer than the law if new pensions start at 48% |
| k. Mothers' pensions | laws of 2014, 2018, 2025; council 2020 | One year per child: 6.6 billion in 2020 (prices of 2014). Half a year: 3.8 billion (2019), 5.0 billion (2030). Both steps of 2014 and 2018 taken back: -0.5 in 2025, -0.4 in 2030, nothing in 2080 (measured) |

## Where sources do not fit together

- **Ageing factor of 0.33.** The commission writes that it lowers the rate by about half a point until 2040 (page 38). Its own figures 4 and 5 (page 76), read by eye, show a gap of only about 0.1 to 0.2 points between the
  packages with and without it. The Bundesbank finds a level only 0.4 points lower in 2050. The council gets -0.9 for a step to 0.5, three times as large. We would trust the Bundesbank and the council more. A journal article of November 2026 agrees with them, but it is not an official source and not
  in the file: -0.1 points on the rate in 2040, -0.2 in 2050, level -0.4 and -0.3 ([Wirtschaftsdienst 11/2026](https://www.wirtschaftsdienst.eu/inhalt/jahr/2026/heft/11/beitrag/simulationen-ausgewaehlter-empfehlungen-der-alterssicherungskommission.html),
  HTW Berlin and the union-linked institute WSI).
- **Self-employed.** Commission: 0.5 points in the medium term. Draft five months later: 0.2. The commission also counts people already in business who do not opt out.
- **Members of the Bundestag.** The draft insures them from the next term on (page 115). The key points of the same day leave it to a working group of the coalition that reports by the middle of 2027 (page 3).
- **When the retirement age starts to rise.** Fact paper and reasoning say 2032. By the wording of the draft, birth year 1968 is the first, and those people turn 67 in 2035. In 2032 the change reaches only early pensions.
- **The draft prints two versions of one table.** Spending with all measures is 465.2 and 478.6 billion euros in 2028 and 2029 on page 2, but 464.8 and 478.2 on page 120. We use page 2.
- **The 2% for the funded pension** apply from 2031 in the text of the law (page 23), "from 2032" in its introduction (page 4).
- **Later retirement raises the rate in 2029** by 0.1 points in the table for the age limits (page 122). The rate moves in steps; the draft does not explain it. Differences of 0.1 points mean little.
- **The council's Excel files and its table 24** differ by up to 0.1 points, from rounding. `change` holds the table, `without` and `with` the files.
- **Bundesbank against council.** The same guarantee of 48% costs 4 points in 2070 at the Bundesbank and about 1.3 to 2.0 at the council in 2023. The Bundesbank's base run falls much lower (40.5% instead of about 44.5%).
- **Commission of 2020.** Its text names a model "HL47", the tables call it HL46, a floor of 46%. We use 46%. All its models also hold the rate at 23%, so none of them tests one lever alone.
- **Council against council.** The same floor of 48% costs 3.2 points in 2080 in the report of 2020 and 2.0 in the one of 2023, because the later base run falls less (44% instead of 42%). Its retirement age of 2020 also
  ends the full pension after 45 years, so those rows are a `package`.
- **Unemployment.** The council's working paper of 2024 prints a lower pension level for lower unemployment (page 15). The next sentence says that pensioners gain too, so the sign is probably a slip. Do not test against it.
- **Ageing factor in 2016.** Working paper 05/2016 of the council gives 24.0% and 24.6% for the same base run (pages 8 and 12). We left its figures for the ageing factor out.
- **Average age in 2025.** In figure 112 of the council's report of 2020 the base run lies 0.1 years below the other runs in 2025, where it should be the same. We left that year out.

## Gaps

- No official estimate for the **number of pensioners** under any of these measures.
- No official effect on the **contribution rate** under the **law of today** for ending the full pension after 45 years. The council's figure is from 2020, the pension insurance's from 2007. A larger figure (9.5 billion a
  year) comes from a study of DIW for a foundation. The government answered in September 2026 that it does not adopt it (Bundestag paper 21/8182), so it is not in the file.
- Nothing on a retirement age **one full year** higher at once. There is the step from 65 to 67, one month a year up to 69 or 71, half a year, and the link to life expectancy.
- Nothing on the coalition's idea of **one year instead of two** before the regular age. Asked for the savings on 2 December, the ministry gave no figure.
- A report on reform scenarios by Werding and Läpple (FiFo-Berichte 31, 2022) could not be opened: the library's server did not answer. It may hold more yardsticks for the retirement age and for new groups of insured.
- The council's report of 2020 has no Excel files. We measured its figures 105 and 112 in the drawing; the values that the text prints fit.
- The statement of the pension insurance on the draft and the one of September 2026 behind "one billion is 0.05 points" could not be opened: its site was down for maintenance. The latter is quoted from an expert's paper for the Bundestag.
- The draft, the key points and the fact paper were not found on bmas.de. We read the copies of Portal Sozialpolitik, to which the chamber of commerce DIHK links as well. The Bundestag's lobby register confirms title and date of the draft.
- The curves in the figures of the commission of 2026 (pages 75 to 77) have no printed numbers. We did not measure them: they show the largest effect across several models, not one run.
- The EU paper counts civil servants' pensions too and prints spending against GDP only.
