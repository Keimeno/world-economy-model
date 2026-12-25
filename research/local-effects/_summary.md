# Regions, cities and districts: what it adds up to

**Two different questions get two different answers.** What a policy does to a place *compared with other places* can be
measured and applied down to the district. What the job figure of a single district *will be next year* cannot be derived
from the country and the sectors.

**Why our first test explained only a third.** That is a normal result:

- Even for 47 large European regions, 43% of the swings in job growth are the region's own
  (`country-and-own-share-of-regional-growth`).
- Extra sector terms did not improve forecasts for 326 German districts, and US states did no better than the national
  rate per occupation (`sector-terms-did-not-help-district-forecasts`, `us-state-occupation-projections-tested`).
- Small places hang on single companies. One employer with 20% of the jobs is enough to move a district by about 2 points
  a year (our arithmetic from `few-companies-drive-small-places`).
- Local figures are noisy. First job figures of US metro areas are corrected by 35% to 86% of the yearly change they
  report. Card payments and night lights follow the nation or the level of a place, but hardly its difference to others in
  a single year (`metro-job-figures-get-revised`, `card-data-weak-between-states`, `night-lights-miss-local-change`).

**What does better is the place's own recent path.** Repeating 70% of last year's gap to the national rate explains 44% of
the differences between about 150 German districts, the official method 60%, and 80% between federal states. These are
spring forecasts for the running year, so part of the outcome is already fixed; made in the pandemic year they explained
2%. Three past years explain 31% to 42% of the next three (`iab-district-forecasts-tested`,
`regional-trends-persist-three-years`).

## What is realistic at which level

| Level | Realistic | Not realistic |
| --- | --- | --- |
| Federal state, large region | Job growth within about 0.3 points in calm years; output within 1 to 2 points; effects of trade, subsidies and spending with a range | Turning points; exact output of the current year |
| Labour market region (200,000 jobs and more) | Job growth within about 0.4 points in calm years; all effect sizes in this folder | The year after a shock |
| District (Kreis, about 90,000 jobs) | "This policy hits here about twice as hard as on average", over 3 to 10 years, with a range; "if the largest employer cuts 1,000 jobs, then" | A job or income forecast for one year; a figure per occupation |
| Town, neighbourhood | Facts and exposure only | Any forecast. Even 25,000 new jobs had a clear effect in 1 of 195 New York neighbourhoods (`neighbourhood-models-overfit`) |

## Effect sizes worth using (rows are in the notes)

- Factory grants: 1 point of grant rate moves factory jobs by 1% within ten years. Outside money: 1.8 per unit spent.
- One lost export job takes 0.4 to 0.8 local jobs with it. A mass layoff doubles within four years.
- Import and export shocks last at least ten years, with little recovery.
- Minimum wage: jobs gain where the floor is near 53% of local average pay and fall above 64%. Rents: -0.2% per 1% more
  completions.
- Robots in Germany: factory jobs down, services up by as many, total unchanged.

## Where sources disagree

- **Is industry mix a sound method?** Two teams show that such studies rest on few industries and look far too certain;
  a third defends them when there are many independent industry shocks (`bartik-rests-on-few-industries`,
  `shift-share-false-precision`). Germany's official projection uses the method anyway and reports no accuracy
  (`qmore-german-regional-breakdown`).
- **Same shock, opposite sign.** Trade with the East cost the US jobs and gave Germany 442,000 to 493,000. Robots lowered
  local employment in the US and not in Germany.
- **Do places recover?** A leading model says mostly after 13 years. The measured US places had not after 18. Migration
  carries half of the adjustment in one study and almost none in others.
- **Extra local jobs per new job:** 1.6, 0.84, 0.64 or 0.4, depending on method and country.
- **EU funds:** the Commission's model finds 0.9% more jobs, a before-and-after study finds more income and no clear job
  effect (`rhomolo-eu-regional-model`).
- **AI:** cities are the most exposed places in a US measure for generative AI and the least exposed in the German measure
  for all technology (`automation-exposure-german-districts`).
- **Small or large areas?** Rents in Germany and the China shock in the US look smaller in smaller units; German trade,
  robot and grant effects hardly change.

## What we should do

1. Keep **baseline** and **effect** apart. Baseline of a place: national forecast plus a shrunken own trend. Effect:
   exposure of the place times a measured effect with its range.
2. Repeat our district test with (a) last year's own gap, (b) three-year windows, (c) at least 37 industries instead of
   six, (d) districts with a dominant employer shown separately. Sectors stay only if they beat (a).
3. Pass results down in steps (country, state, region, district) and force them to add up.
4. Give every district its own error band from its past misses and from the size of its largest employers.
5. Build a separate module for single events such as a plant closure or a new factory.
6. Show districts and labour market regions side by side. Publish nothing below the district.
7. Test policy effects on the part of the change that the policy drives, not on total change: a sound model can explain
   almost nothing of what happened (`dynamic-spatial-trade-model`, last section). The minimum wage study shows how: old
   data in, earlier local trends removed, then compare the pattern across places.

## What is missing

- Only one study we found set up a model with data from before a policy and then checked its pattern place by place
  (`minimum-wage-spatial-model-tested`), and it was done years later. The two big regional models (RHOMOLO, QMORE) publish
  no accuracy. Our own backtest would be new.
- Evidence is German, British and American. Southern and Eastern Europe appear only in the EU-wide sources.
- Household incomes by district are not covered here, only jobs, pay, rents and output.
- We have no source yet for the largest employers per district, which points 2 and 4 need.
- Closed to automated reading: the OECD report on generative AI by region, an IMF study of US commuting zones, all NBER
  papers, the full text on multipliers by area size (Upjohn). No tested result on generative AI and jobs by district.

The file `_iab-forecast-check.csv` holds the 1,319 pairs of forecast and outcome behind the IAB note.
