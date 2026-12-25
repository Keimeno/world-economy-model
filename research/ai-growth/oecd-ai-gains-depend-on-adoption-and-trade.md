---
id: oecd-ai-gains-depend-on-adoption-and-trade
title: AI gains differ tenfold between OECD countries, mostly because of adoption, and imports bring at most about half of the gain
topic: ai-growth
questions: [ai, build, scale]
level: [world, country, sector]
places: [world, US, GB, DE, FR, IT, JP, CA, CH, LU, KR, IE, IL, MX, CO, IN, CN, ID, ZA]
kind: scenario
result: Over ten years AI adds 0.1 to 0.95 points a year to real income per person in the central case; a country that does not adopt gains only about 0.03 points from others.
meaning: Build our country and sector model on the same frame (76 economies, 45 sectors, trade tables, these elasticities) and test it by reproducing this ranking.
trust: B
trust_why: OECD staff with a fully described method and sources for every parameter; future adoption is an assumption and nothing is tested against outcomes.
read: part
source: Filippucci, Gal, Laengle, Schief and Yildirim, AI Meets Trade, OECD AI Papers 57 and Harvard Growth Lab Working Paper 272
year: 2026
url: https://growthlab.hks.harvard.edu/wp-content/uploads/2026/08/2026-03-glwp-272-AI-meets-trade.pdf
checked: 2026-12-25
tags: [ai, trade, input-output, adoption, countries, sectors]
---

## What they did

For each country and sector: gain per task (30%) x share of tasks AI can do x rise in adoption over ten years. These
sector gains go into a world model with trade and input-output links (who buys what from whom). Adoption follows the
path of electricity (23% of firms after ten years), computers and the internet (40%) or mobile phones (60%).

## What they found

- Central case 0.1 to 0.95 points a year; slow 0.03 to 0.4; fast 0.2 to 1.2.
- The United States, Switzerland and Luxembourg gain 0.4 to 1.2 across the three cases, Mexico and Colombia 0.03 to 0.2,
  Indonesia and South Africa 0.05 to 0.25, India and China 0.4 to 1 if their adoption is high.
- In 2034 adoption reaches 30% to 60% in the United States, Korea, Ireland and Israel, but 2% to 10% in Mexico and
  Colombia. With US adoption, even the weakest country would gain about 0.7 points of labour productivity instead of 0.1.
- Cheaper imports give about half of the gain in Central Europe and Latin America. But if a country does not adopt, lost
  sales eat this up. For the United Kingdom and Israel this effect alone costs about 0.2 points a year.
- Productivity over ten years rises about 1% in farming and over 10% in finance, IT and professional services.
- The team's 2025 study of the G7 gave 0.4 to 1.3 points for the United States and the United Kingdom and 0.2 to 0.8 for
  Italy and Japan ([brief](https://www.suerf.org/wp-content/uploads/2025/10/SUERF-Policy-Brief-1283_Filippucci-Gal-Laengle-Schief.pdf)).

## Limits

Employment is held fixed, robots and new tasks are left out, and investment is a flat multiplier of 1.5. Trade data are
from 2019. Adoption outside Europe and North America is estimated, not measured. An earlier OECD paper warns of the Baumol
effect: if gains stay in a few sectors, prices there fall and spending moves to sectors without gains, so the total rises
less ([summary](https://oecdecoscope.blog/2024/11/26/miracle-or-myth-assessing-the-macroeconomic-productivity-gains-from-artificial-intelligence/)).

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AI adoption | medium path, central case | real income per person |  | percentage points per year | 0.1 | 0.95 | OECD | 10 years | lowest and highest OECD country |
| AI adoption | slow path | real income per person |  | percentage points per year | 0.03 | 0.4 | OECD | 10 years | lowest and highest OECD country |
| AI adoption | fast path | real income per person |  | percentage points per year | 0.2 | 1.2 | OECD | 10 years | lowest and highest OECD country |
| AI adoption | slow to fast path | real income per person |  | percentage points per year | 0.4 | 1.2 | US | 10 years | same range for CH and LU |
| AI adoption | slow to fast path | real income per person |  | percentage points per year | 0.03 | 0.2 | MX | 10 years | same range for CO |
| AI adoption | slow to fast path | labour productivity growth |  | percentage points per year | 0.4 | 1.3 | US | 10 years | 2025 study of the G7; same range for GB |
| AI adoption | slow to fast path | labour productivity growth |  | percentage points per year | 0.2 | 0.8 | IT | 10 years | 2025 study of the G7; same range for JP |
| AI adoption abroad only | country itself does not adopt | real income per person | 0.03 | percentage points per year |  |  | world | 10 years | median OECD country |
| AI adoption abroad only | country itself does not adopt | real income per person | -0.2 | percentage points per year |  |  | GB | 10 years | effect of lost competitiveness alone; same for IL |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| firms using the technology ten years after it became easy to use | 23 | % |  |  | US | electricity |  |
| firms using the technology ten years after it became easy to use | 40 | % |  |  | US | computers and internet |  |
| people using the technology ten years after it became easy to use | 60 | % |  |  | US | mobile phones | individuals, not firms |
| tasks AI can do, IT services | 52 | % |  |  | world | 2023 AI | average of OECD and G20 countries |
| tasks AI can do, finance | 48 | % |  |  | world | 2023 AI | average of OECD and G20 countries |
| tasks AI can do, professional services | 45 | % |  |  | world | 2023 AI | average of OECD and G20 countries |
| tasks AI can do, construction |  | % | 10 | 20 | world | 2023 AI | range across countries |
| elasticity between intermediate inputs |  | elasticity | 0.05 | 0.2 | world | model input | from Baqaee and Farhi and others |
| elasticity between labour and capital | 0.6 | elasticity |  |  | world | model input | from Oberfield and Raval |
| elasticity between inputs and value added | 0.6 | elasticity |  |  | world | model input | from Atalay |
