# What would seven party programmes of 2025 change?

**Lowest grade: two language models read each programme, and no person has checked their readings yet.** German federal election of 23 February 2025, parties in the order of the alphabet. No total score, no ranking, no advice.
Of 26 December 2026. Tables: `node views/programmes.ts`.

## In short

1. **The test is not passed.** We compared our range with what the institutes DIW, IW and ZEW print for the same taxes. It holds all their numbers for two of seven programmes only, CDU/CSU and Grüne, and there it is so wide that
   this says little ([result](../replays/programmes-2025/RESULT.md)).
2. **Where a programme names its numbers, the answer is good.** The income tax plans of the FDP cost 109 billion euros a year here, 104.5 at DIW and 110 at IW.
3. **Where a programme gives only a direction, the text leaves almost everything open.** "Clearly higher" can mean 5 or 40% more. For CDU/CSU that makes anything from 30 to 136 billion euros a year. Whoever prints one number has filled
   the gap himself.
4. **Where a programme names only a goal, nothing can be calculated from it.** The SPD wants 95% of taxpayers to have more and top incomes to pay more, without a rate or an amount. The institutes took numbers from a paper of the party
   and from each other, and get 6 to 13 billion less for the state.
5. **The reading makes the difference, not the calculation.** With an institute's own assumptions our calculator comes within 2.4 billion of its number in seven of seven cases, as long as no rate at the top rises. And the institutes are
   closer to each other than their totals suggest: for CDU/CSU the totals run from -47 to -111 billion, but what DIW and IW print for the same taxes adds up to -50 and -51.

## The state's money

Billion euros a year, plus is more money for the state. Income tax and solidarity surcharge only, with what belongs to them, as if everything were in force in 2025 and nobody worked more or less. "Together": every vague word at the
middle of our scale. "Range": every vague word at the end that costs most, and at the end that costs least.

| Programme | Tax curve | Solidarity surcharge | Children, single parents, work expenses | Together | Range | Range with our known miss at the top |
| --- | --- | --- | --- | --- | --- | --- |
| AfD | -78.9 | -12.7 | -0.9 | **-92.5** | -150.1 to -59.1 | -150.1 to -56.0 |
| BSW | -24.6 | 0.0 | +2.4 | **-22.2** | -60.1 to -5.5 | -60.1 to -5.5 |
| CDU/CSU | -43.3 | -13.6 | -4.1 | **-61.1** | -135.6 to -30.0 | -135.6 to -27.3 |
| Die Linke | +24.9 | 0.0 | -16.7 | **+8.2** | +8.0 to +8.4 | -11.6 to +8.4 |
| FDP | -96.5 | -12.7 | 0.0 | **-109.2** | -111.9 to -106.5 | -111.9 to -106.0 |
| Grüne | +6.6 | -14.9 | -5.6 | **-13.9** | -48.8 to -4.5 | -48.8 to -4.5 |
| SPD | nothing to count | nothing to count | nothing to count | nothing to count | nothing to count | nothing to count |

- **Missing here, for every party,** because no open table shows it by income: how couples are taxed (Die Linke, Grüne), children in the split of family income (AfD, CDU/CSU), the way to work, child care, overtime, work past the pension
  age, income from capital. Also all other taxes and all spending. **So this is not the bill of a programme.**
- **How far our calculator is off:** 2.5% on average for the kind of change that earlier laws made ([test](../replays/tax-laws/README.md)). Where rates at the top rise, it counts too much: 15 to 25% by the finance ministry's own numbers,
  and more for very high rates. The +8 billion for Die Linke, with rates of 53, 60 and 75%, is therefore too high; the true number may well be below zero.
- **Nothing to count is not the same as nothing planned.** See point 4 for the SPD.

## Eight households

Euros a year that a household has left, more or less than by the law of 2025. In brackets: every vague word at its worst and at its best for this household. Taxes, child benefit and basic support are in it, prices and rents are not.
How exact such numbers are: [households](HOUSEHOLDS.md).

| Household, pay a year | Has today | AfD | BSW | CDU/CSU | Die Linke | FDP | Grüne | SPD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| single: 30,000 | 21,199 | +898 (+767 to +1,113) | +353 (+118 to +936) | +456 (+159 to +1,067) | +1,202 | +829 | +247 (+110 to +529) | 0 |
| single: 60,000 | 37,509 | +1,868 (+1,153 to +3,015) | +598 (+210 to +1,448) | +1,328 (+490 to +3,257) | +884 | +2,948 | +85 (-53 to +551) | 0 |
| single: 150,000 | 85,228 | +7,817 (+4,557 to +13,526) | +1,341 (+447 to +3,574) | +4,769 (+3,253 to +9,040) | -6,623 | +8,744 | +696 (+558 to +3,038) | 0 |
| single parent, 1 child: 35,000 | 31,992 | +2,324 | +353 (+118 to +936) | +1,277 (+510 to +2,330) | +1,763 | +825 | +252 (+110 to +533) | 0 |
| couple, two earners, 2 children: 50,000 and 25,000 | 57,513 | +8,082 | +770 (+260 to +2,004) | +3,542 (+1,386 to +7,596) | +5,244 | +2,754 | +1,022 (+308 to +2,582) | 0 |
| couple, one earner, 2 children: 60,000 | 48,566 | +5,134 | +712 (+238 to +1,884) | +2,944 (+1,146 to +6,244) | +5,316 | +1,810 | +982 (+268 to +2,500) | 0 |
| couple, one earner: 200,000 | 125,821 | +9,710 (+5,274 to +16,960) | +2,842 (+947 to +7,529) | +6,392 (+3,360 to +14,864) | -3,908 | +14,250 | +36 (-238 to +2,818) | 0 |
| single, with a pension: 2,000 euros a month | 20,251 | +553 (+543 to +571) | +335 (+113 to +689) | +216 (+65 to +477) | +1,009 | +269 | +180 (+45 to +444) | 0 |

- A payment of 320 euros a year for everybody is in the numbers of Die Linke. The programme wants to tax it; we do not.
- AfD and CDU/CSU let children count in the split of family income. That is in this table and not in the one above.

## Pensions

The year 2040 against today's law, federal money in prices of 2026. This was not part of the test. The federal budget pays for a higher pension level here, as the law has it today. Where it takes the money from is not counted.

| Programme | Contribution rate | Pension level | Federal money, billion euros a year |
| --- | --- | --- | --- |
| Today's law | 21.0% | 46.5% | 164 |
| AfD | 19.2% (19.1% to 19.2%) | 66.7% (50.4% to 70.0%) | 431 (239 to 473) |
| AfD, goal put on our yardstick | 19.1% | 63.0% | 388 |
| BSW | 21.0% | 75.0% | 469 |
| BSW, goal put on our yardstick | 21.0% | 67.5% | 384 |
| CDU/CSU | as today | as today | as today |
| Die Linke | 20.8% | 53.0% | 234 |
| FDP | as today | as today | as today |
| Grüne | 20.6% | 48.0% | 171 |
| SPD | 20.6% | 48.0% | 171 |

- **AfD and BSW measure a pension against net income from work,** the law against average pay before tax. The first row takes their 70 and 75% as they stand, which is probably more than meant. The second row puts them on the yardstick of
  the law, by what both say about Germany today: 53.3% by the [OECD's count](../data/facts/oecd-pensions/README.md), 48% by the law. The AfD calls it a distant goal, to be reached in steps.
- **Such sums lie far outside everything we have tested.** They show the size of a wish, not what would happen.
- CDU/CSU and FDP name nothing that our pension calculator can move. Both want people to save more in funds, which it does not have.
- AfD and Die Linke would allow a full pension before 63. The calculator starts at 63, so for them the money is rather too low.

## How the programmes were read

1. **One form for all** ([form](../questions/programmes/FORM.md)), fixed before the reading: a list of numbers in the law, and one scale for words. "We raise" is 2, 8 or 20% more, "clearly" is 5, 15 or 40%.
2. **Two readers for each programme,** Claude Opus 5.6 and Claude Sonnet 5.6, each with the form and one text and nothing else. Of 113 changes that either found, both found 102, 93 of them with the same numbers. 564 of 565 quotes stand
   word for word on the page they name.
3. **What only one found went to a third agent** with nothing but the sentence, its page and the form. It confirmed 7 and turned down 4.
4. **Then the money,** calculated and stored before we opened the institutes' numbers. All steps in their order: [rules](../questions/programmes/RULES.md).

Every change with its page: [AfD](programmes/afd.md), [BSW](programmes/bsw.md), [CDU/CSU](programmes/cdu-csu.md), [Die Linke](programmes/die-linke.md), [FDP](programmes/fdp.md), [Grüne](programmes/gruene.md), [SPD](programmes/spd.md).

## What is weak

- **Both readers come from one company** and may share the same blind spots. That they agree so often is partly the form's doing: it gives them the numbers for vague words.
- **The scale is ours.** Another one would give other middles and other ranges. It treats all parties alike, which is its only merit.
- **The form was written by a language model that had seen ZEW's reading,** and its example of a goal without a number ("95% shall pay less") fits the SPD. Had the three rows stood that only one reader wrote for the SPD, its curve would
  come to anything from -24 to +50 billion.
- **The readers could not look anything up.** The BSW ties the income free of tax to the poverty line and prints no amount. ZEW and IW took 16,600 and 16,800 euros; our scale has 13,910 in the middle and ends at 16,934. That explains much
  of the distance to IW.
- **A straight tax curve:** for the FDP we draw it between the corners that the programme names. Taken literally, the number on our form would give -100 instead of -109 billion.
- **Where a text says nothing, the law stays.** Die Linke does not say how the curve goes on between 16,800 and 85,000 euros. So our rate jumps from 14 to 24% within 650 euros. IW draws one straight line, which costs far more.

## For the next election

- Let people do the same reading, at least two for each programme, and let them look up what a text refers to.
- Ask the parties for the missing numbers and print who answered.
- Show the range that comes from the words first, and a middle only with its scale next to it.
