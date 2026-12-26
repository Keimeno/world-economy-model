# What does a programme or a law change for a household like mine?

**The calculator now answers for taxes, contributions and benefits together, one household at a time. The exam against ZEW is not passed.** One of five household types is less than 25 euros a year off
on average: couples without children (14 euros), and only because of two readings of ours ([below](#what-our-own-readings-are-worth)). The other four are 74 to 98 euros a year off, that is 6 to 8
euros a month. Most results fit: 128 of 175 lie within 25 euros a year. The misses are few and large. The lowest pay level, where benefits decide, is a fifth of the results and holds two fifths of the
whole gap.

So today's law can be relied on more than the programmes. For a programme the size is mostly right at middle and high pay. At low pay, and for single parents, read the list of gaps first.

```bash
node views/household.ts '{"adults":2,"pay":[3200,900],"children":[4,9],"rent":900,"heating":120,"rentLevel":4,"year":2027}'
node views/household.ts '{"adults":1,"pay":2100,"rent":520,"heating":90}' questions/de/programme-2025-spd.json
```

All amounts are euros a month. The first prints what comes in, every tax, contribution and benefit, what has to be applied for, and what is left. With a question file it also prints what changes.
Other fields: `maintenance` (from the other parent, one number per child), `pensions` with `pensionSince` (one year, or one for each pension), `insured33Years`, `ages` of the adults, `saxony`.
`rentLevel` is the level of the town in the law on housing benefit, 1 to 7; without it we take 3.

## What is left of 100 euros more pay

**About half at middle and high pay, much less at low pay, and at some points less than nothing.** There benefits fall as fast as pay rises, or faster. For families with children this reaches up to
3,000 or 4,000 euros. A benefit that ends can cost more than the pay brings: the couple with one earner and two children that goes from 1,260 to 1,360 euros has 40 euros less. Law of 2026, euros a
month, every benefit claimed. The columns are the pay of the first earner.

| Household | 1,000 | 1,500 | 2,000 | 2,500 | 3,000 | 4,000 | 5,000 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Single | 10 | 1 | 25 | 58 | 56 | 54 | 51 |
| Couple, the second earns half | 10 | 0 | 33 | 61 | 58 | 56 | 54 |
| Single parent, child of 5 | 10 | 36 | 35 | 0 | 58 | 55 | 54 |
| Couple, one earner, children of 5 and 9 | 10 | 49 | 53 | 52 | 12 | 6 | 39 |
| Couple, the second earns half, children of 5 and 9 | 45 | 44 | 13 | 8 | 5 | 57 | 55 |

Read it as steps, not as a law of nature: some amounts are paid in whole euros or end at a limit, so 100 euros from 2,450 can give another number than 100 euros from 2,500. Where the second earns
half, that is half of the column (1,000 and 500), and only the first gets 100 euros more.

## Typical households in 2026 and 2027

**Little changes by the law we know.** Families gain 8 to 18 euros a month, mainly from a higher child supplement and a higher advance on maintenance. People without children and with middle pay lose
7 to 10 euros, because the extra care contribution of people without children rises from 0.6% to 0.9%. Euros of each year, prices not taken out: if prices rise by 2%, 14 euros more on 3,900 euros are
a loss.

| Household | Pay or pension of the first adult | Left of it after tax and contributions, 2026 | Child benefit and other benefits, 2026 | Paid besides child benefit, 2026 | All together, 2026 | All together, 2027 | Difference |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Single | 2,000 | 1,477 | 100 | housing benefit | 1,577 | 1,572 | -5 |
| Single | 3,500 | 2,333 | 0 | nothing | 2,333 | 2,326 | -7 |
| Couple, the second earns half | 2,000 | 2,425 | 48 | housing benefit | 2,473 | 2,473 | +1 |
| Couple, the second earns half | 3,500 | 3,705 | 0 | nothing | 3,705 | 3,696 | -10 |
| Single parent, child of 5 | 2,000 | 1,559 | 958 | advance on maintenance, housing benefit and child supplement | 2,517 | 2,525 | +8 |
| Single parent, child of 5 | 3,500 | 2,449 | 486 | advance on maintenance | 2,935 | 2,946 | +11 |
| Couple, one earner, children of 5 and 9 | 2,000 | 1,582 | 1,819 | housing benefit and child supplement | 3,401 | 3,415 | +14 |
| Couple, one earner, children of 5 and 9 | 3,500 | 2,652 | 1,263 | housing benefit and child supplement | 3,915 | 3,929 | +14 |
| Couple, the second earns half, children of 5 and 9 | 2,000 | 2,443 | 1,651 | housing benefit and child supplement | 4,094 | 4,111 | +18 |
| Couple, the second earns half, children of 5 and 9 | 3,500 | 3,737 | 529 | child supplement | 4,266 | 4,282 | +16 |
| Single pensioner, 33 years insured | 1,200 | 1,045 | 390 | basic support in old age | 1,435 | 1,435 | 0 |

The law is that of 25 December 2026. Bills that had not passed are not in it: child benefit of 267 euros in 2027 (Bundesrat 507/26) and new amounts of basic support from April 2027 (747/26).

Our examples: rent without heating, and heating, are 500 and 90 euros for one person, 600 and 110 for two, 800 and 150 for four, in a town of rent level 3. These are examples and no averages.

## The exam: 25 households, seven programmes of 2025

ZEW Mannheim worked out in January 2025 what the programmes change for 25 households ([figures](../data/facts/zew-2025/README.md)). We asked the same questions ([files](../questions/de/),
`programme-2025-*.json`), and count every result. All parties are treated the same with one exception: of the programme of Grüne we leave out two rules that ZEW describes only in part. The table shows
how far we are off on average, in euros a year, without regard to the sign. Compared with: ZEW's printed changes. Pass mark, set beforehand: less than 25 euros.

| Household | SPD | CDU/CSU | Grüne | FDP | AfD | Die Linke | BSW | All seven | Without the lowest pay | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Single | 7 | 1 | 24 | 12 | 19 | 196 | 260 | **74** | 34 | **not passed** |
| Single parent, 1 child | 5 | 101 | 155 | 162 | 176 | 85 | 1 | **98** | 85 | **not passed** |
| Single parent, 2 children | 6 | 202 | 317 | 9 | 8 | 42 | 6 | **84** | 86 | **not passed** |
| Couple, one earner | 10 | 1 | 6 | 2 | 1 | 73 | 2 | **14** | 16 | passed, but only with two readings of ours |
| Couple, one earner, 2 children | 1 | 2 | 32 | 185 | 5 | 73 | 334 | **90** | 49 | **not passed** |

**Every gap of more than 100 euros a year**

| Household | Pay a year | Programme | ZEW | We | Gap | Reason |
| --- | --- | --- | --- | --- | --- | --- |
| Couple, one earner, 2 children | 40,000 | BSW | +1,005 | -662 | -1,667 | Unknown. With us the income tax ends and housing benefit falls by more than that. No rule on ZEW's page 12 explains a gain |
| Single | 20,000 | BSW | +914 | -383 | -1,297 | Unknown. With us the income tax ends and housing benefit falls by more than that. No rule on ZEW's page 12 explains a gain |
| Single parent, 2 children | 40,000 | Grüne | +1,665 | +602 | -1,063 | Known. The tax credit and the pay kept next to basic support are left out, see below |
| Couple, one earner, 2 children | 120,000 | FDP | +7,893 | +6,992 | -901 | Unknown. It may lie in the choice between child benefit and tax allowance |
| Single parent, 1 child | 40,000 | AfD | +2,676 | +3,549 | +873 | Unknown. With us no income tax is left after the split among the family |
| Single parent, 1 child | 80,000 | FDP | +5,134 | +4,328 | -806 | Unknown. It may lie in the choice between child benefit and tax allowance |
| Single parent, 1 child | 20,000 | Grüne | +1,131 | +356 | -775 | Known. The tax credit and the pay kept next to basic support are left out, see below |
| Single | 40,000 | Die Linke | +2,379 | +1,634 | -745 | Unknown. The same income in a couple (80,000 euros) is 69 euros off |
| Single parent, 2 children | 20,000 | Grüne | +9 | +504 | +495 | Known. The tax credit and the pay kept next to basic support are left out, see below |
| Single parent, 2 children | 60,000 | CDU/CSU | +1,256 | +1,004 | -252 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 2 children | 120,000 | CDU/CSU | +4,158 | +3,918 | -240 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 2 children | 40,000 | CDU/CSU | +698 | +458 | -240 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 2 children | 80,000 | CDU/CSU | +1,959 | +1,719 | -240 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 1 child | 20,000 | Die Linke | +2,233 | +1,996 | -237 | Probably known. Basic support and the other benefits are 1 euro a month apart here. We pay the others, basic support would bring the bonus for children on top |
| Couple, one earner, 2 children | 180,000 | Die Linke | -799 | -940 | -141 | Known in part. ZEW does not print where the second zone of the curve begins; our guess stands in the question file |
| Couple, one earner | 180,000 | Die Linke | -3,722 | -3,863 | -141 | Known in part. ZEW does not print where the second zone of the curve begins; our guess stands in the question file |
| Single parent, 1 child | 40,000 | CDU/CSU | +583 | +462 | -121 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 1 child | 60,000 | CDU/CSU | +1,128 | +1,008 | -120 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single parent, 1 child | 80,000 | CDU/CSU | +1,877 | +1,757 | -120 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Single | 20,000 | Grüne | +520 | +400 | -120 | Known. The tax credit and the pay kept next to basic support are left out, see below |
| Single parent, 1 child | 120,000 | CDU/CSU | +4,034 | +3,914 | -120 | Very likely: more child benefit lowers the advance on maintenance by law, and ZEW left that out. The gap is 10 euros a month for each child |
| Couple, one earner, 2 children | 120,000 | Die Linke | +5,184 | +5,070 | -114 | Known in part. ZEW does not print where the second zone of the curve begins; our guess stands in the question file |
| Couple, one earner | 120,000 | Die Linke | +2,158 | +2,046 | -112 | Known in part. ZEW does not print where the second zone of the curve begins; our guess stands in the question file |

- **Grüne, left out on purpose.** ZEW assumes a tax credit and says that people on basic support keep 30%, later 35%, of extra pay. It does not print the highest credit, how it works for families, or
  what happens to housing benefit and child supplement next to it. After we had seen ZEW's results we tried eight readings of the missing rules. Each misses some household by 1,200 to 8,100 euros,
  more than leaving the rules out (1,063). So they are left out. That is not right either, and the misses count against us.
- **CDU/CSU.** We follow the law (section 2 (2) UhVorschG): the advance is the least maintenance less child benefit. For Die Linke, who raise child benefit much more, ZEW's own results fit that rule.
- **Smaller gaps with a known reason.** At 20,000 euros a year we take more contributions off taxable income than ZEW does (tax of 517 euros instead of about 575). For two children we compare child
  benefit and tax allowance child by child, as the tax office does; ZEW's numbers fit a comparison for both at once (about 30 euros). SPD: up to 46 euros where the solidarity surcharge begins.

### What our own readings are worth

**ZEW does not print every rule, so we had to choose, and the choices matter more than the pass mark.** The table shows how far each type is off on average, in euros a year, with another reading. The
one pass is gone if the printed part of the rules of Grüne is counted, or if the second zone in the curve of Die Linke begins where it does today. No other reading makes a second type pass.

| Reading | Single | Single parent, 1 child | Single parent, 2 children | Couple, one earner | Couple, one earner, 2 children |
| --- | --- | --- | --- | --- | --- |
| As we calculate | 74 | 98 | 84 | 14 | 90 |
| Grüne: the printed 30% and 35% of extra pay kept are in, the tax credit stays out | 106 | 127 | 171 | 76 | 417 |
| Die Linke: the second zone begins where it does today | 171 | 190 | 172 | 180 | 248 |
| Die Linke: no floor of 1,400 euros | 101 | 98 | 84 | 14 | 90 |
| FDP: the child supplement ends with housing benefit | 74 | 104 | 154 | 14 | 206 |
| FDP: 25% of pay kept only up to today's 1,200 or 1,500 euros | 114 | 98 | 124 | 14 | 227 |
| CDU/CSU: the advance on maintenance does not fall | 74 | 83 | 56 | 14 | 90 |
| CDU/CSU and AfD: care and education come on top of the child allowance | 74 | 155 | 155 | 14 | 307 |
| AfD: only couples split income with their children | 74 | 695 | 1042 | 14 | 90 |
| Nobody gets the advance on maintenance | 74 | 281 | 558 | 14 | 90 |
| Single parent with 2 children: rent and heating as with 1 child | 74 | 98 | 129 | 14 | 90 |

- **Chosen because ZEW's results fit:** that single parents get the advance on maintenance (the paper on ZEW's model has it, the study does not name it); rent and heating of the single parent with two
  children (630 and 120 euros); that the child allowances of CDU/CSU and AfD are for both parents together and hold the part for care and education; that single parents with AfD split their income
  with the children; that the child supplement stays with FDP and 25% of pay is kept without an upper end; that two rules of Grüne are left out. So the exam is not blind.
- **Our own guess:** where the second zone begins with Die Linke (moved up by as much as the basic allowance), and that their 1,400 euros are a floor below which the standard need with rent cannot
  fall.
- **Kept although it fits worse:** the advance on maintenance with CDU/CSU, because the law is clear.

## How sure is it?

| Part | How sure |
| --- | --- |
| Tax and contributions of employees | Good: official examples to the euro |
| Benefits by today's law | Good for the rules: official examples. Whether an office accepts a rent or counts savings, only the office can say |
| Programmes, couples without children | Fair: 14 euros a year off on average, but 76 or 180 with another reading |
| Programmes, all others | Weak at the lowest pay and for single parents, fair for the rest: see the table |
| How people react | Not tested. All numbers are for the same pay, the same rent and the same home as before |

There is no range around most results, because nothing is drawn by chance. The exam shows the real uncertainty. If a question holds readings (low, middle, high), the calculator gives a range.

## What is missing

- **Many people do not claim what is due to them.** We count every benefit in full. Child benefit, child supplement, housing benefit, advance on maintenance and basic support all need an application.
- Savings, unemployment benefit, parental benefit, student aid, help with school costs, fees that are waived with basic support, church tax.
- The self-employed, civil servants, private health insurance, grown-up children at home, pensioners with children, a pension before or work after the regular retirement age, a pay next to a pension
  above a small job, and a pensioner with a partner of working age. The calculator refuses such households or does not ask.
- Minimum wage: three programmes raise it, but pay is given here, so it changes nothing.
- Who pays for a programme. A household that gains here may lose through other taxes, prices or cuts. Nobody can know that from a programme.

The tables are checked by tests: `node views/household.ts tables` and `PRINT=1 node --test cases/de/zew.test.ts` print them again.

## Checked by a second agent

On 26 December 2026 an agent that had built none of this tried to break it.

- **Two programs agree on the law.** A second one, written from the paragraphs with only the amounts shared, gave the same income to the cent for 19,717 random households and the law of 2024 to 2027. Of 20,000
  drawn, 283 were refused as not covered. Eleven others, picked by hand, stand as a test. Both programs could still misread the same paragraph in the same way: its writer had read the code before.
- **The exam is counted right.** The same program gave all 175 results again, none more than 12 euros a year (one euro a month) from ours. All 25 households, all seven parties and the lowest pay are
  in.
- **The exam was told too kindly.** The page did not say that the only pass hangs on two readings of ours, nor name every reading that was chosen because it fits. Both are here now, with what each is
  worth.
- **Wrong and now right:** a second rent or a second year of a pension was dropped without a word; people past the regular retirement age were treated as of working age; more than ten children, a
  missing question file and a household that 100 euros more would take outside the rules ended in a crash or no answer; "at some points nothing" was in truth up to 40 euros less.
- **Not settled:** the reasons called unknown stay unknown. Income tax at 20,000 euros is 58 euros a year lower here than ZEW's results suggest (see above).
