# Reading party programmes: rules, fixed on 26 December 2026 before any programme was read for this test

**Test case.** The programmes of the seven parties for the German election of February 2025. Four institutes (ZEW, ifo, DIW, IW) turned the same texts into money ([overview](../../research/party-platforms/_summary.md)) and came out up to
200 billion euros a year apart. **Passed** if the range of our readings covers what the institutes print, counted over the same taxes, for every party.

1. **Two readers per programme, who do not see each other's work,** nor the institutes' papers, nor our notes about them. Each turns the text into changes: `lever, from, to, starts, page, quote` (at most 15 words). A number in the text is taken over. A vague
   sentence becomes low, middle and high with a reason. What has no number and no sensible range goes on a list "not counted".
2. **Joined by a rule, not by taste:** where both read the same number, it stands. Where they differ, low is the lower low, high the higher high, and the middle the average of the middles. A change that only one of them found is checked against the text by a third
   agent, who sees only that sentence.
3. **Money.** First only what can be calculated from open tables: income tax and solidarity surcharge on the taxpayers of the income tax statistics (by income class, single or joint), carried forward to 2025 with the growth of pay. Nobody works more or less, nobody
   moves income. Other taxes and benefits are counted only if an open table and our own rules carry them.
4. **Compared like with like:** next to each institute stands only the part of its number that belongs to the same taxes. If an institute does not print the parts, it is not compared, and the page says so.
5. The same template, order (alphabet) and length for every party. No total score, no ranking, no praise, no blame, no advice.
6. **Grade.** The readings come from a language model. Until a person has checked them, every answer built on them carries the lowest grade, and the first line of the page says so.

## Added on 26 December 2026, still before any programme was read for this test

7. **Texts.** One document for each party, the programme that stands on its own site: [AfD](https://www.afd.de/wp-content/uploads/2025/02/AfD_Bundestagswahlprogramm2025_web.pdf) (177 pages),
   [BSW](https://bsw-vg.de/wp-content/themes/bsw/assets/downloads/BSW%20Wahlprogramm%202025.pdf) (45), [CDU/CSU](https://www.cdu.de/app/uploads/2025/01/km_btw_2025_wahlprogramm_langfassung_ansicht.pdf) (82),
   [Die Linke](https://www.die-linke.de/fileadmin/user_upload/Wahlprogramm_Langfassung_Linke-BTW25_01.pdf) (60), [FDP](https://www.fdp.de/sites/default/files/2024-12/fdp-wahlprogramm_2025.pdf) (52),
   [Grüne](https://cms.gruene.de/uploads/assets/20250205_Regierungsprogramm_DIGITAL_DINA5.pdf) (160), [SPD](https://www.spd.de/fileadmin/Dokumente/Beschluesse/Programm/2025_SPD_Regierungsprogramm.pdf) (68). Other
   papers of a party do not count, such as the FDP's 102 pages of additional decisions of 13 January 2025. In the CDU/CSU file bold words come out with every letter twice; a script put that right before the reading. The
   institutes may have worked with earlier drafts.
8. **One form for all,** [FORM.md](FORM.md): the levers, today's values, and one scale for words of size such as "clearly" or "slightly". It was written by a language model that had seen how ZEW read the programmes
   and the four totals. The readers are not shown them.
9. **Readers.** Two different language models of the same company (Claude Opus 5.6 and Claude Sonnet 5.6), a fresh one for each programme, with the form and one text and nothing else. They may remember press reports about
   the institutes from their training; nobody can rule that out. A script checks that every quote stands on its page. If not, the third agent checks that row too.
10. **Joining.** The same lever in both lists counts as found by both. For words instead of numbers (how couples are taxed) the third agent decides where they differ.
11. **Law and year.** Compared with the law of 1 January 2025 and the incomes of 2025, everything in force at once and in full. Where an institute says that it compares with the law of another year, our number for that
    comparison uses that law and the incomes of that year.
12. **The range of a programme** runs from all changes at the reading that costs the state most to all at the reading that costs it least. In the middle all stand at their middle.
13. **What is counted in the test:** the curve, the surcharge, and those levers of list A for which the open tables print how many people they concern, by income. The rest is named and left out on both sides.
14. **The money calculator is tested before it meets a programme,** on what the finance ministry printed for earlier laws that changed the curve, the surcharge or the flat deduction (effect in a full year). Laws passed up to 2020
    may be used to make choices. Laws passed from 2021 on are locked and scored once. **Usable if** the average miss of the locked ones is at most 10% and none is above 20%. Otherwise the page says so before any number.
15. **The range that is marked** is that of rule 12, widened on both sides by the average miss of rule 14, because a programme with clear numbers has no range of readings and no two calculators agree to the euro. The narrower
    range of readings alone is printed next to it.
16. **Passed** if for every party every number that can be compared lies in that range. A party with fewer than two institutes to compare counts as not testable, and then the whole test cannot be passed, only partly.
    The width of our range stands next to the distance between the institutes: if it is more than three times as wide, covering them says little, and the page says so.
17. **Pensions and benefits** (lists B and C) go through the calculators that exist. They are shown on the page and are not part of the test.
18. **Order of work:** this text and the form are committed first. Then the readings. The institutes' parts are collected by an agent that does not see our readings, and our numbers are calculated and committed before the two are put side by side.

## Added on 26 December 2026, after the readings and before any money was calculated

The 14 readings stand unchanged in [readings/](readings/), the 13 sentences for the third agent in [readings/third.csv](readings/third.csv). 564 of 565 quotes stand word for word on the page they name; the one that does not is on the second list of a
reader and moves nothing. Three points turned up that the rules above leave open. They are settled here before anybody has seen a sum:

19. **A straight line stays a straight line.** The form gives 0.167 for a curve that is made straight, worked out with today's corners. Where a programme moves the corners too, the straight line runs between its own corners. The first reader of the FDP
    programme pointed this out himself. The page shows what 0.167 taken literally would change.
20. **A rule that is replaced by something without an amount is not counted at all,** neither what ends nor what comes. Otherwise the end of the commuter allowance (Die Linke, FDP) or of housing benefit (FDP) would look like a tax rise or a cut that nobody
    promised.
21. **A goal without a lever stays a goal.** Where a text says that top incomes shall pay more or 95% shall pay less, and names no rate, amount or bracket, nothing is counted. The institutes put numbers in there. If our range misses theirs for that
    reason, it is a miss, and the page says so.

## Added on 26 December 2026, after the test of the money calculator and before any programme was calculated

The calculator is usable by rule 14: on laws passed from 2021 on, which it had not seen, it misses the printed effects by 2.5% on average and 7.9% at most ([test](../../replays/tax-laws/README.md)). A second agent worked it out again with a program
of its own.

22. **The mark stays as fixed, with 2.5% as our own miss (rule 15). But that test held no change of a tax rate,** because no law since 2010 changed one. Against the ministry's rules of thumb and its draft of September 2026, higher rates at the top and an
    end of the solidarity surcharge come out 15 to 25% too large here. So the page shows a second range next to the one that is marked: the same, with the share that comes from the top rate, the highest rate, further steps and the surcharge up to a
    quarter smaller. It is for information and not for the mark.
23. **What the open tables carry (rule 13):** the curve, the surcharge, child benefit and child allowance, relief for single parents, the flat deduction for work expenses. Not carried, and left out on both sides: how couples are taxed, children in
    the split of family income, the way to work, child care, overtime, work past the pension age, income from capital.

## After the comparison, 26 December 2026

24. **The readings stay as they are.** Two more agents read the programmes against them. What they found wrong or uncertain stands in [readings/second-look.csv](readings/second-look.csv) and on the page of each party, with what hangs on it. No mark
    changes, and no number of the test is calculated again with it.
25. **Households are not part of the test,** so one gap was closed afterwards: where a programme ends joint taxation for every couple, each partner is taxed alone in the table of households.
