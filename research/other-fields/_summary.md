# Lessons from other fields

31 notes, checked on 25 December 2026.

## What it adds up to

Weather, epidemics, climate, space flight and forecasting contests all met our problem: models that are useful and often
wrong. The fields that got better did two things. They scored every forecast against a simple rule, and they showed a range
that was as wide as their real misses. The fields that lost trust hid assumptions, showed one line, or mixed up units.

## Ten things to copy

1. **Score everything against "no change" and the long-term average.** Weather services do it every day and gained
   [one day of range per decade](weather-one-day-per-decade.md). Few flu models beat the average
   [four weeks ahead](flu-forecasts-and-late-corrections.md) (7 of 22, against 15 one week ahead). Take a forecast distance
   off the page when it stops winning, as the US health agency did with
   [COVID-19 cases](middle-of-many-models-beats-each-one.md).
2. **Backtest twice, with the inputs guessed then and with the real ones.** Climate projections matched in
   [10 of 17 cases, and in 14](old-climate-projections-checked.md) with real emissions. That separates a bad model from bad
   luck. Use only first-published data: a first figure 2.5 to 3.5 points too low cost flu forecasts 0.29 of their score.
3. **Vary everything at once, the formulas too.** Varying only the start made weather ranges
   [too narrow within days](many-runs-must-vary-the-model-too.md). Changing one input at a time leaves
   [over 99%](one-input-at-a-time-misleads.md) of the possibilities out. Then name the culprits: three inputs caused
   [50 to 67%](three-inputs-drove-the-covid-model.md) of the spread in Britain's COVID-19 model.
4. **Calculate disputed effects in several ways and show the middle one.** The median of many COVID-19 models had
   [39% less error](middle-of-many-models-beats-each-one.md) than the simple rule and beat single models on reliability.
5. **Give what-if answers as small tables with an expiry date.** In the closest test of our kind of question, assumptions
   broke after [22 weeks on average](what-if-projections-break-with-their-assumptions.md). Judge a scenario only for the
   time its assumptions held.
6. **Run each measure of a programme alone, then all together.** In three countries the
   [interaction](policies-alone-and-together-isdg.md) was worth up to +7 and -10% of the progress.
7. **Ask how similar promises ended.** Rail projects cost [30% more](what-similar-projects-really-cost.md) than planned,
   roads 22%. Forecasters trained to think in past cases were [6 to 11% better](what-makes-forecasters-better.md).
8. **One entry exam for every version, with units that the code checks.** Climate models must first pass
   [five fixed runs](fixed-tests-for-every-climate-model.md). A British rail award collapsed after a chain of errors, one of
   them results in 2010 prices [read as cash](real-values-read-as-cash.md), nearly 50% too low. A quarter of
   [top papers](code-errors-in-a-quarter-of-papers.md) have code errors, so someone else must re-run ours.
9. **Print the range in figures.** It [hardly lowers trust](ranges-in-figures-keep-trust.md), vague words do. Put
   [a number behind every "likely"](likely-needs-a-number.md), and test charts on people: only
   [18%](hurricane-cone-misread.md) read the hurricane cone correctly.
10. **Open the box and hand over a slider.** With a little control 73 to 76% used an imperfect model,
    [without it 32%](let-people-adjust-the-model.md). En-ROADS reruns everything in
    [30 milliseconds](en-roads-thirty-milliseconds.md). Put the assumptions and a
    [grade sheet like NASA's](nasa-grades-its-simulations.md) next to every answer.

## What not to copy

- **A learned model as the core.** It [beat physics in weather](learned-weather-model-beats-physics.md) with 40 years of
  dense data. We do not have that. Learning is good for [fast copies](fast-copies-of-slow-models.md) of our own engine.
- **Proof by good fit.** Fifty years of data [cannot decide](good-fit-cannot-prove-the-future.md) between two endings of
  The Limits to Growth, and a 40-year replay of International Futures needed
  [the big events by hand](international-futures-replay.md).
- **Steering an economy live.** Cybersyn helped [the easy sectors](cybersyn-protected-the-easy-sectors.md). Nor should we
  call the engine a digital twin.
- **Thresholds from one table.** The [90% debt limit](debt-threshold-spreadsheet-error.md) was an error.
- **Rules that nobody sees**, as in [SimCity](simcity-hidden-assumptions.md), and one overall quality score.
- **Promises about voters.** Trials of [party-matching tools](voting-advice-tools-small-effects.md) find no clear effect on
  turnout or choice.

## Yardsticks to hold ourselves to

| Yardstick | Seen elsewhere | From |
| --- | --- | --- |
| truth inside the 95% range | 90% for the combined COVID-19 forecast, 78 to 80% for what-if projections, 40 to 42% for a typical single team | two hubs |
| error against a simple rule | 39% smaller (forecast), 39 to 58% smaller (what-if) | two hubs |
| rising, flat or falling called correctly | 43%, guessing gives 33% | what-if hub |
| results that others can repeat exactly | over 85% | 110 papers |
| waiting time after moving a slider | 30 milliseconds | En-ROADS |

## Where sources disagree

- **How wide is the long-run range?** Three economists put growth per person to 2100 at 2.1% a year, give or take 1.1
  points, and saw a chance above 35% of emissions beyond the old climate worst case. The
  [scenario makers](shared-storylines-to-2100-had-to-be-cut.md) dropped that case in 2026.
- **Do people add anything?** Trained teams beat the crowd clearly on political questions, but a crowd
  [lost to "no change"](crowd-lost-to-random-walk.md) on exchange rates.
- **Was the COVID-19 model bad?** Its numbers could be repeated within 5%, and with a higher starting rate it would have
  fitted. Its single lines hid a range up to six times higher.
- **Clear or complete?** [Victoria 3](victoria-3-readable-economy.md) left things out so that players understand; its
  designer says what that cost.

## What is missing

- Many repeated tests of what a law does. Weather is tested every day; we will have a few dozen cases.
- Proof that fixed exams (climate) or grade sheets (NASA) reduce errors. I found none; they are sensible, not proven.
- A trial with a comparison group for En-ROADS, or for any slider tool on taxes or jobs. I found neither.
- Error figures for the long replay of International Futures. Those of iSDG are in an appendix I did not read.
- Not opened, because the sites refused or did not answer: the climate projection paper (AGU), the En-ROADS and the IPCC
  wording paper (Nature), the Cybersyn paper (NBER), Metaculus' own record. Their notes rest on abstracts, official
  summaries or another study.

Read as well, cited inside the notes: Nordhaus 1992 (against The Limits to Growth), Christensen and others 2018 (long-run
growth), Lopez and others 2024 (COVID-19 cases), the Cambridge and Edinburgh checks of the COVID-19 model, the European
weather centre on its learned model, Lamperti and others (copies of economic models), Chang and Li 2015 (repeating economics
papers), the National Audit Office 2022 (government models), the National Academies 2023 (digital twins), Baker 2019
(SimCity's roots), the game Democracy 4, and the Phillips machine (MONIAC).
