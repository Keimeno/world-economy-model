# Standards

A rule only counts if a machine checks it. Most of sections 1 and 2 is built and part of `npm run check`: types, who may use what, figures, add-only, tests.
**Not built yet:** run records, the short list in `effects/`, a machine check for rule 3 (who takes inflation out), and the nightly run of section 7. The rules were first tried in throwaway versions with 33 typical mistakes
planted on purpose ([trial](prototypes/standards-trial/README.md)), and against real tax and population data ([checks](backtests/README.md)).

Add-only covers `data/facts`, `DECISIONS.md`, every published table in `predictions/` (an empty `outcome` may be filled in once) and the locked results in `replays/` and `experiments/`.
`packages/money` is used so far where countries or euros of different years are put side by side (`cases/xx`, `views/countries.ts`, `views/pension-lives.ts`, `cases/de/reforms.ts`). The German rules and the yearly loop still pass plain numbers.

## 1. Structure

| Part | What it holds | May use |
| --- | --- | --- |
| `data/` | official figures as dated copies ([how](data/README.md)) | nothing |
| `packages/money` | labels for amounts, price indexes; the only place that takes inflation out | data |
| `packages/records` | figures with two dates; run records are still to come | data |
| `packages/questions` | checks a question and says why it is refused; joins what two readers found in a text | nothing |
| `packages/lives` | the form in which one working life is handed to the pension law of any country | nothing |
| `packages/runner` | runs a question with and without the change on the same draws, makes ranges, scores replays | nothing |
| `rules/<country>/` | the law of one country: its own code, its numbers as dated data | money |
| `blocks/` | people, work, pensioners, pension money, tax money | money, the rules it is handed |
| `cases/<country>/` | puts the parts together for one country: reads its figures, names it | records, money, runner, blocks, the law of that country, files |
| `paths/` | yearly paths of pay, jobs, prices, interest, migration: official, low, high, or from an experiment | data, no code |
| `experiments/` | one folder per experiment on the economy and the world; writes paths | effects, data, its own code |
| `effects/` (not there yet) | short checked list of effect sizes: range, situation, link to the notes. Until then the scenarios in `paths/` name their studies one by one | data, no code |
| `questions/`, `timeline/` | what changes, by how much, from which source ([format](timeline/HOW-TO-ADD.md)); `questions/programmes/`: form, rules and readings of party programmes | data, no code |
| `replays/` | the calculators put back to a past day or held against published results: rules first, locked part run once | everything |
| `views/` | pages for readers (household, country, reform, programme) and the scripts that print their tables | everything |

Laws differ in structure, not only in numbers: a German tax curve is a formula, Swedish pensions are accounts. So each country's law is its own code. No block and no runner knows a country
by name.

**A question holds no code.** Every change names its source. The columns are those of a change in the timeline, so an event can be turned into a question ([format](questions/README.md)):

```json
{
  "format": 1, "id": "DE-retirement-age-68", "question": "What if the regular retirement age rose by one more year, to 68?",
  "made": "2026-12-26", "place": "DE", "known": "2026-12-25", "until": 2060,
  "changes": [{ "lever": "retirement_age", "place": "DE", "from": 67, "to": 68, "unit": "years", "starts": "2032-01-01", "full from": "2044-01-01", "ends": "", "moves": "", "source": "commission" }],
  "sources": { "commission": { "what": "...", "published": "2026-06-24", "url": "https://..." } }
}
```

What a country's calculator can move is one file per lever in `cases/<country>/levers/`.

A new wish starts at the first of these steps:

1. **A number,** as one value or low, middle, high.
2. **A table,** such as a tax curve or a list of who is covered.
3. **A variant** of a rule, for example a pension system that includes civil servants. It has a name, lives in the country's code and can be used by any question.
4. **A new block,** only when the mechanism does not exist yet.

The runner never gets a special case. What no question uses goes out, but not while a saved result needs it. A question names the version of its format, and a result names the version of the calculator, so
a new one does not make old questions invalid.

## 2. Rules now

| | Rule | Checked by |
| --- | --- | --- |
| 1 | An amount carries currency, price basis, per month, per year or at year end, per person or total, place and year. Different labels cannot be added | compiler; data check on loading |
| 2 | A figure has a unit, the area its source counts, a source and two dates, and says whether it is "as published then", "revised since" or "unknown" | data check on loading |
| 3 | Only `packages/money` takes inflation out | import check |
| 4 | A block uses no other block, file, clock, dice, network or country by name | import check, lint |
| 5 | Every question runs twice on the same draws, with and without the change. The order of its lines changes nothing | test |
| 6 | Low and high are the 10% and 90% points. Every answer shows its range with values drawn separately and with values moving together | runner |
| 7 | Limits between values are checked too: a top rate cannot begin before the zone below it | question check |
| 8 | No amounts in the code. Numbers of laws are dated data, and each says how it moves on: with prices, with pay, by decision, or not at all | lint, times-ten test, data check |
| 9 | Within the first calculator money and people add up every year. What comes from outside has a named account: employers, federal budget, abroad; births, deaths, migration | runner stops the run |
| 10 | Figures, decisions, predictions and run records are only added to | comparison with the last published version |
| 11 | A changed result fails until it is accepted with a reason | saved results |
| 12 | A check that cannot run counts as failed | planted mistakes for every check |

Rule 9 does not apply to effect sizes from studies. "A cut of 1% lowers output by 1%" does not say who pays whom, so experiments report a path and never touch the books.

## 3. Rules later, each with its trigger

| What | Comes when |
| --- | --- |
| Converting currencies, purchasing power | **has come on 26 December 2026** with Sweden and Denmark: `packages/money/currencies.ts`, rates in `data/facts/oecd-pensions/` |
| A store for results: column files on disk, read with DuckDB | the results of one question no longer fit comfortably into memory, or a run takes longer than a minute |
| Runs repeat by themselves after a correction | more than about 20 saved results depend on shared figures; until then the run records list what has to run again |
| An invented country with its own currency | **has come on 26 December 2026** with the second country: [XX](cases/xx/README.md). It tests runner, money and blocks; laws are tested with official examples |
| Blocks repeat within a year until nothing moves | a replay shows that feedback makes results better |
| Answers calculated in advance for sliders | an experiment is joined and too slow to run live |

## 4. Money

| Kind | Counts in | Rounds |
| --- | --- | --- |
| **Law** | the smallest unit of the country's own currency (cents), prices of that day | only where the law says so |
| **Economy** | the country's own currency, prices of that year | never |
| **Answers** | today's prices, or purchasing power between countries | for reading; never used to calculate on |

**Inflation**

- Stored are amounts at the prices of their year, and price indexes. Values without inflation are always worked out, never stored.
- The index is always named: consumer prices for households, GDP prices for output, pay for the pension level.
- Past inflation is data. Future inflation belongs to the run: one path for pay, pensions, tax thresholds and "today's euros".
- **Growth of a total** is worked out as the offices do: the growth of each part in the prices of the year before, weighted with its share. Amounts without inflation are never added up.
- **Output is not income.** In 2022 Germany's output grew by 1.9%, what the country could buy with it by 0.3%, because imports became dearer. Both are kept as separate figures.
- Interest is not inflation. A present value names its interest rate.

**Currencies**

- From the start every amount carries its currency, and mixing is refused. Converting comes in three named ways (`packages/money/currencies.ts`): yearly average rate (pay, trade), year-end rate (debt, savings), purchasing power
  (only to compare living standards).
- "Euro" is not enough as a label: prices in France and Germany differ, so the place counts too.
- Old currencies are converted once, on loading, at the official rate (1 euro = 1.95583 DM). The original figure is kept. Such amounts are right within one country only: comparing or adding up countries before
  the euro needs the exchange rate of the year.
- Shares are stored as 0.186. A change in a share is given in points.

**Tests on the whole calculator**

- **Ten times:** multiply all money by ten; results divided by ten may differ by one euro, because laws round. On the real German tax code this [found](backtests/design-checks/times_ten.mjs) a cap of 1,900 euros
  written into the code.
- **Inflation:** 0% against 5%, in a simplified mode in which every amount follows prices at once and nothing is rounded. Real results must not move. Real laws are not neutral: interest is taxed before
  inflation, and pensions follow pay a year late.
- **Bookkeeping:** every payment arrives, inside or in a named account.

## 5. Ranges and scores

- A range has tails beyond low and high. Only real limits cut it off: a share stays between 0 and 1.
- **Moving together:** one common factor per theme, for example "AI gets strong", pushes all its values in the same direction. The two ranges show both ends. Where data shows how strongly values hang together, that range is
  shown first.
- **Score for an 80% range:** its width, plus ten times the distance if the outcome lies outside. Smaller is better. It is compared with the range a simple rule would have given from its own past misses.
- Next to the score stands how often the ranges held, by group. Cases that share one shock, such as many countries in 2020, count as one.
- What matters most is measured by ranks.

## 6. Records

- **Two dates, two questions.** The date published says what the world knew then: replays use it. The date entered says what we had then: an old run can be repeated exactly, mistakes included.
- **Marks.** Many offices do not keep old editions. A replay on figures "revised since" is allowed, says so and counts as weaker evidence. True old editions exist for the IMF, the World Bank and parts of the OECD.
- **A figure** is either a new edition, and the old one stays, or our own correction, with the number of the old entry and the reason.
- **Second source.** Key inputs are compared with another source. A gap above the limit needs a written explanation.
- **What came.** Every replay names in advance which edition counts as the outcome.
- **Decisions** are in [DECISIONS.md](DECISIONS.md): reason, evidence, what would change our mind.
- **Runs:** question, data and calculator version, seed, figures used, result.
- **Predictions:** rows are never changed. Outcomes go into a file of their own.
- **Where:** small files in the repository. Raw copies stay outside git, each listed with its checksum, and need a second place. One run lives in memory.

## 7. Tests

- **On every push,** aim under a minute: types, lint, imports, planted mistakes, official examples to the cent, every question with ten draws.
- **Every night** (not set up yet): all replays and questions with all draws. A worse score needs a reason. Locked parts are never run again.
- **Only what is in git.** GitHub has no `data/raw/`, no `data/model.db` and no `data/` folder of an experiment. A test that needs them fails there, even if it passes on the Mac. Before a merge, run the check in a fresh clone.
- Replays call the calculators. They do not rebuild them in another language.
- Languages: strict TypeScript for rules and people, Python to fetch and explore data, Rust where an experiment needs it.

## 8. What the trials taught

- The obvious TypeScript version of "add two amounts" lets euros plus dollars through. The second argument needs `NoInfer`.
- The first version of the add-only check said "allowed" when it had nothing to compare with. Hence rule 12.
- The first sketch accepted impossible tax brackets and then gave a take-home pay 7,700 euros too high. Hence rule 7.
- One label per column of numbers costs no time, one label per number is about 20 times slower.
- Writing a million numbers takes 0.5 ms and 8 MB as a column file, 235 ms and 22 MB in an ordinary database (SQLite). DuckDB itself is not tried yet.
- The same country can mean different areas: for Cyprus, two official sources are about 40% apart ([check 8](backtests/README.md)). Hence "area" in rule 2.
- A pension test looked 3 points wrong for 2026 because one pay figure was provisional. With the final figure it was 0.1 points off.
