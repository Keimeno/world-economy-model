---
id: centaur-cannot-act
title: A model that predicts people's next choice well can still behave unlike people when it plays on its own
topic: language-models
questions: [accuracy, language-models]
level: [person]
places: [world]
kind: critique
result: Centaur, tuned on 160 psychology experiments, predicted the next choice well but failed to reproduce human behaviour when left to play three learning tasks by itself.
meaning: Test any simulated agent by letting it run freely over the full horizon, not by how well it guesses one step ahead.
trust: C
trust_why: Three small tasks in a preprint, with results shown mainly in figures; the critics test a well-known published model.
read: part
source: Namazova, Brondetta, Strittmatter, Nassar and Musslick, Not Yet AlphaFold for the Mind - Evaluating Centaur as a Synthetic Participant, arXiv 2508.07887
year: 2025
url: https://arxiv.org/html/2508.07887v1
checked: 2026-12-25
tags: [simulated-people, centaur, psychology, validation]
---

## What they did

Centaur (Nature, 2025) is a language model tuned on data from 160 experiments to stand in for human participants. The
critics tested it in two ways on three tasks: predicting a person's next choice from the real history, and playing the
whole task alone, with its own choices as history. Yardsticks were the untuned model and simple rule-based models of
learning.

## What they found

- Next choice: Centaur did well on two of the tasks, better than the untuned model or level with the rule-based one.
- On its own: it adapted erratically when rewards were reversed; some runs never changed their choice at all.
- It missed the human habit of exploring more when more rounds remain, although it had been trained on that very task.
- In a card-sorting test it had not seen, it repeated wrong answers more often than the 375 students, and a small
  rule-based model was better in both ways of testing.

## Limits

No tables with exact error sizes in the text. Three tasks from the psychology lab say little about spending or work. We
could not open the Nature article itself; its authors report that Centaur also carries over to new tasks, and other
critics suspect that it learned shortcuts in the test data ([press
report](https://www.livescience.com/technology/artificial-intelligence/can-ai-really-simulate-human-thinking-research-casts-doubt-on-an-influential-study-suggesting-an-advanced-model-was-just-really-good-at-memorizing-patterns),
seen in search results only).
