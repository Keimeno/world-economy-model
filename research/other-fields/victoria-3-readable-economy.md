---
id: victoria-3-readable-economy
title: The game Victoria 3 simulates up to 100,000 groups of people by starting each step afresh, and gave up realism for clarity
topic: other-fields
questions: [build, scale]
level: [world, country, region, household]
places: [world]
kind: method
result: The model covers more than 700 regions and up to 100,000 population groups; only wealth is carried from one step to the next, which ended the slow build-up of errors that broke the economy of the game before it.
meaning: Carry as few stocks as possible from year to year, and let users try one change on a frozen copy of the economy first, with the slow knock-on effects shown as a second step.
trust: C
trust_why: First-hand account by the lead designer; it is a game, so nothing was checked against real data.
read: part
source: Andersson, Deep Dive - modeling the global economy in Victoria 3, Game Developer
year: 2023
url: https://www.gamedeveloper.com/design/deep-dive-modeling-the-global-economy-in-victoria-3
checked: 2026-12-25
tags: [games, victoria-3, democracy-4, design, explainability, prices]
---

## What they did

The lead designer explains why the team threw away the closed money system of Victoria II and what replaced it.

## What they found

- **What broke before.** Goods and a nearly fixed amount of money went round in circles. Small surpluses and gaps grew with
  every step, money drained away, and late in the game the economy often failed.
- **The fix.** Each step, buildings and people place orders to buy and sell. The balance sets prices, prices steer trade,
  and then the slate is wiped. Only cash and wealth stay.
- **Try before you act.** Adding a planned factory to a copy of the price step shows its effect on prices and profit at
  once, even while the game is paused. Effects on wages, migration or rivals are not shown, because they take time.
- **Price paid.** No stocks of goods, no seasons, no quality, no fixed prices, so a planned economy cannot be shown well.
  The team preferred an economy that players understand.

## Limits

No speed figures. Stable and clear is not the same as right.

A second example is Democracy 4: every policy is an icon, and arrows show what it moves. A
[review by Germany's civic education agency](https://www.bpb.de/lernen/games/gzpb/546072/democracy-4/) praises that and
warns that parliament, courts, coalitions and public debate are missing, so governing looks like moving sliders. The
[designer](https://www.positech.co.uk/cliffsblog/?p=6168) himself calls wins with 80 to 90% of the vote unrealistic.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| population groups simulated | 100000 | groups |  | 100000 | world | 2023 | upper limit, on a home computer |
| regions simulated | 700 | regions | 700 |  | world | 2023 | more than |
