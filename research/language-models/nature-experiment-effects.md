---
id: nature-experiment-effects
title: Models rank the effects of social experiments well but overstate their size
topic: language-models
questions: [accuracy, language-models]
level: [person]
places: [US]
kind: backtest
result: Over 70 US survey experiments with 469 effects, GPT-4's predicted effects followed the real ones closely (correlation 0.85 in the working paper) but were systematically too large; for 15 very large studies the link was much weaker.
meaning: A model may help to order a list of measures by likely effect, but every size must come from published studies, and "no effect" must stay on the list.
trust: B
trust_why: Peer reviewed, large archive with studies published after the training cutoff; we read only the abstract and the authors' project pages.
read: abstract
source: Ashokkumar, Hewitt, Ghezae and Willer, Large language models can predict the results of social science experiments, Nature 656, 115-122
year: 2026
url: https://www.gsb.stanford.edu/faculty-research/publications/large-language-models-can-predict-results-social-science-experiments
checked: 2026-12-25
tags: [simulated-people, experiments, effect-size, experts]
---

## What they did

They collected 70 preregistered survey experiments on representative US samples (469 effects, 119,330 people). GPT-4
played the participants, and the difference between its answers in each arm was compared with the real effect. A second
set holds 15 megastudies (many treatments tested at once, 606 effects).

## What they found

- Predicted and real effects moved closely together, about as well as pooled human forecasts, and also for studies that
  were not public before the training cutoff. Open models did similarly well.
- Sizes were systematically too large.
- In the megastudies the link was weaker but no worse than that of pooled experts: 0.34 against 0.26 on the authors'
  [tool page](https://www.treatmenteffect.app/).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| link between predicted and real effects, 70 survey experiments | 0.85 | correlation |  |  | US | 2024 | from the working paper and tool page |
| link between predicted and real effects, megastudies | 0.34 | correlation |  |  | US | 2026 | expert forecasters 0.26; tool page |

## Limits

The article's page did not open (error 503), so we lack its measure of the overstatement; a commentary seen only in
search results says about twice. The experiments change words on a screen and ask for opinions; they say little about
work, spending or prices. Real behaviour in field trials was predicted badly (see `field-trials-ghana-sweden`), and a
model with only background data overstated five other experiments eightfold (see `stanford-1052-people`).
