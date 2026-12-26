# What four institutes print about the party programmes of 2025

German federal election of 23 February 2025, seven parties, institutes ZEW, ifo, DIW and IW. Read on 26 December 2026. Billion euros a year for the state, plus means more money for the state.
Only printed numbers are in `institutes.csv`. Where this page adds up numbers, it says "our sum".

**The short answer**

- **Parts:** DIW (five parties) and IW (seven) print a number for each tax. ZEW and ifo print one total for each party and nothing else.
- **Curve plus surcharge:** a fair comparison is possible with DIW for five parties, with IW for some, but not with the printed surcharge: the 12.5 and 13 also hold what companies pay. Persons pay 7.8.
- **Income tax with surcharge and children:** best with IW, all seven parties, but only from the height of bars in a chart. For CDU/CSU the ZEW total is exactly this, for AfD nearly.
- **ifo:** the paper could not be opened. Totals come from articles and a copied chart. Its readings of the programmes are missing.

## Files

| File | What it holds |
| --- | --- |
| `institutes.csv` | 169 printed numbers (one without a number: ifo on Die Linke), latest edition of each institute |
| `iw-earlier.csv` | the first estimate of IW (December 2024, table replaced in January 2025), same columns. Never mix it with the one of February |
| `chart-read.csv` | bars without a printed number, measured by script. Not published numbers |
| `readings.csv` | how each institute turned a programme into numbers |
| `documents.csv` | the documents. `read_on` is empty for the one that could not be opened |
| `extract/check.test.ts` | do the parts add up to the printed total, are the names known, are quotes short |

**Columns of `institutes.csv`:** the ones asked for, plus two. `doc` names the document in `documents.csv`. `adds_up` keeps rows apart: `total`; `yes`, the parts that together make that total; `no`, a number that overlaps other rows or
comes on top. `page` is the page of the PDF as `tools/source.mjs` counts; ZEW and IW print one less on the page. In the DIW workbook it is sheet and row. An empty `law_compared` or `incomes_of` means: not said, or not read.

**Columns of `readings.csv`:** lever names are those of `questions/programmes/FORM.md` where one fits, others are ours (`..._rise`: the rise, not the new value). `variant` is I or II for the two readings IW has of BSW. For ZEW each
party has one row that points to `data/facts/zew-2025/assumptions.csv`.

## The institutes

**ZEW** (17 January 2025, totals added on 20 January)

1. In the total: income tax, surcharge, child benefit, basic support, housing benefit, minimum wage, climate payment, wealth tax. Only what can be put on single households.
2. Not in it: company tax, value added tax, carbon price, electricity, inheritance tax.
3. Law of July 2024, with the basic allowance that became law for 2024 in December. Incomes of a survey for 2018, carried to 2024. The state includes social insurance.
4. First effect only, nobody works more or less.
5. Programmes: AfD "Leitantrag" for the congress in Riesa and a motion in parliament of October 2024, Die Linke "Antrag Wahlprogramm", the others "Wahlprogramm"; also papers of the parties and estimates of DIW.

**ifo** (13 February 2025, with DIE ZEIT)

1. In the total, says the press release: central proposals on taxes and benefits. An article sums up the CDU/CSU part as income tax reform and end of the surcharge.
2. Which proposals exactly: only in the paper. The AfD complained that carbon price and its plans for basic support are missing.
3. Law and year of incomes: not read. Our earlier note says law of 2025.
4. Two results: without reactions, and after people change their working hours.
5. Programmes: not read. The AfD says that ifo asked it beforehand and that it sent its programme.

**DIW** (10 February 2025)

1. In the total: all tax proposals, also for companies, energy, property and inheritance, and a few benefits and contributions. The workbook has one row for each.
2. Not covered: BSW and Die Linke. No row for child allowance, child benefit or single parents at CDU/CSU, although the programme promises them.
3. "Estimated for 2025", in the long run. The law is not named; the basic allowance it starts from is that of 2025 (13296 less 1200).
4. First effect. Next to it a rough estimate of what comes back through work, spending, saving, investment and tax planning.
5. Programmes: footnote 2 names all five by title, not which draft. Judged by their addresses, the links lead to the final programmes of AfD and SPD, the long version of CDU/CSU and web pages of FDP and Grüne.

**IW** (19 February 2025)

1. In the total: all taxes, child benefit, climate payment, investment premium. Every plan at once and in full.
2. Not in it: pensions, other benefits, minimum wage, contributions.
3. "Geltendes Recht". The amounts are those of 2025. Incomes of 2025 in the chart, not said for the table.
4. First effect only.
5. Programmes: SPD as decided on 11 January 2025, Grüne the draft of the party's board, the other five by title without saying which version.

## Which comparisons are possible

**Income tax curve plus surcharge**

| Party | DIW: curve, surcharge | DIW, printed parts, our sum | DIW, persons only, our sum | IW: curve, surcharge | IW, persons only, our sum |
| --- | --- | --- | --- | --- | --- |
| CDU/CSU | -37.5, -12.5 | -50.0 | **-45.3** | -38 (iwd), -13 | **-45.8** |
| FDP | -92.0, -12.5 | -104.5 | **-99.8** | -97, -13 | **-104.8** |
| AfD | -24.0 (basic allowance only), -12.5 | -36.5 | **-31.8** | not separate | |
| SPD | -12.6 in one number | -12.6 | -12.6 | -5.2 (chart; the surcharge stays) | -5.2 |
| Grüne | -10.0, -1.7 | -11.7 | -11.7 | not separate | |
| BSW, Die Linke | not covered | | | not separate | |

- **Use "persons only" for a calculator of persons.** It takes 7.8 for the surcharge instead of the printed 12.5 or 13. The finance ministry expects 13.0 billion euros of surcharge on all taxes in 2025 (`bmf-2026`, page 12), and
  counts 1.493 + 6.334 = 7.8 on the income tax of persons under the law of 2025 (page 66). The other 5.2 is paid on corporation tax and on capital income taxed at the flat rate. So the 12.5 and 13 are nearly certainly the whole
  surcharge, although neither institute says so.
- **The IW chart confirms it.** It counts the surcharge on income tax only (page 16). FDP: 97 + 7.8 = 104.8, the bar shows 104.1; with 13 it would be 110. CDU/CSU: 38 + 7.8 = 45.8, the bar shows 47.0 with children and
  single parents on top; with 13 the curve and surcharge alone would be 51, more than the bar.
- "Persons only" is our own sum of two sources. The ministry counted the 7.8 at the end of 2025, the institutes at its beginning, and a lower curve also makes the surcharge on it a little smaller. So it may be off by about 1 billion, our guess.
- DIW has a separate row of -5.5 for a curve that follows prices (CDU/CSU, FDP, AfD). It is not in the sums above. A calculator that compares with the law of the same year should leave it out.
- FDP at DIW: the words of the row (21%, top rate from 80000 euros) fit neither the programme (96600) nor the amount. It is probably a copying error of DIW, so the number can be used, the reading cannot.
- ZEW and ifo: not possible.

**Income tax with surcharge and children**

| Party | IW chart, about | IW table, our sum of two rows | ZEW total | What to know |
| --- | --- | --- | --- | --- |
| CDU/CSU | -47.0 | -59 | -47 | same contents at ZEW, but law and incomes of 2024 |
| FDP | -104.1 | -110 | no | ZEW has housing benefit, basic support and climate payment inside |
| AfD | -100.4 | -108 | -97 | ZEW includes work expenses and saver allowance; IW lowers the top rate to 40%, ZEW does not |
| SPD | -5.2 | -6 | no | nothing for children |
| Grüne | -19.2 | -20 | no | |
| BSW | -70.9 or -10.5 | -73 | no | the first without, the second with a top rate of 55% |
| Die Linke | -37.6 | -37 | no | child benefit of 350 euros, couples taxed one by one with a transfer |

- **The chart is the better target.** It counts what IW's list of assumptions names and what a calculator can copy. The table also has overtime, tax-free pension amounts and the commuter allowance (page 16), and about 5 billion
  of surcharge that companies and flat-taxed capital income pay (CDU/CSU, FDP, AfD).
- ZEW's totals also hold changes of housing benefit and child supplement that follow from the tax change.
- DIW: only in part. AfD: -24.0, -12.5 and -21.0 for the split among family members, our sum -57.5, or -52.8 with the 7.8 that persons pay. For CDU/CSU the children are missing.
- ifo: contents unknown, so no.

**Totals must not be compared across institutes.** For AfD they run from -97 to -181, for BSW from +4 to -199, mostly because of what is inside and how the programme was read.

## How it was read and checked

- **IW table:** read from the text and from the picture of the page. All seven columns add up to the printed total. The earlier table is a picture; it was compared with a second copy in the AfD paper (page 17): all numbers agree, all columns add up.
- **DIW workbook:** read by script and rounded to one decimal, as it is shown. Where a cell holds more, the note says so. All five sheets add up, and the totals are those of the paper. SHA-256 of the file read:
  `bdb2547a2ba5a4e4d1a3f60c732cb0255384c330cdf8a30a7a7936ce9de86b40`.
- **ZEW totals:** a chart with numbers, read twice; the press release confirms them in words.
- **Charts:** the IW bars are drawn as lines in the PDF, so their height is exact apart from the drawing. The ifo chart is a small copied picture: bars of about 1 billion cannot be read and are left empty. `may_be_off_by` is our own guess.
- All 20 quotes were looked up by script on the named page.
- **Second reader, 26 December 2026:** wrote down all totals, the whole IW table and the readings of the tax curve from the papers before opening the files, then compared. All 169 rows agree in number, sign, party and part: 81 with the
  second reading, 72 with the DIW workbook by script, 16 by their quotes. The IW bars were measured again from the picture of the page: none differs by more than 0.1. Changed: the notes on the surcharge (see above), two
  missing readings of IW on the surcharge (BSW, Die Linke: not mentioned).

## Gaps

1. **ifo paper and ifo press page:** the site answers with a browser check, on ifo.de and cesifo.org alike, and so does the library EconStor, where a copy might be. We did not go around it. RePEc has only the abstract. Missing: exact numbers for Die Linke and after reactions, and all readings.
   `in_our_ifo_note` in `chart-read.csv` repeats what `research/party-platforms/ifo-2025-german-plans-and-work.md` says; the bars fit it, but nobody confirmed it here.
2. **There is no breakdown by ifo.** Asked by the AfD, the author answered on 13 February 2025: "Eine detaillierte Aufstellung wie das IW Köln haben wir nicht" (`afd-letter`, page 16). The letter is published by the party, not by ifo.
3. **Sources of the ifo totals are second hand:** AFP and an article after zeit.de. The numbers for CDU/CSU and FDP agree with the press release (97 and 142).
4. **ZEW** prints no part of any total. The 108 (Die Linke) and 6 (Grüne) for wealth taxes are taken over from others.
5. **IW** prints no table value for single elements such as basic allowance, child benefit or couples' splitting, and does not say which BSW reading stands in the table.
6. **DIW** prints no curve after the reform for Grüne and SPD in full: where the top rate begins and which rates follow from the built-in surcharge are missing.
