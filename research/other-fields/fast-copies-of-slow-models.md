---
id: fast-copies-of-slow-models
title: A learned copy can run a slow simulation millions of times faster, if inputs are few and reactions smooth
topic: other-fields
questions: [build]
level: [world]
places: [world]
kind: estimate
result: Copies of ten scientific models, built from 39 to 14,000 runs each, were up to 110 million times faster on the same kind of processor and 2 billion times with a graphics card.
meaning: Build the exact engine first. Only if thousands of uncertainty runs are still too slow, train a fast copy with a handful of inputs, and use the real engine near thresholds such as tax brackets.
trust: B
trust_why: Peer-reviewed work on ten cases with test runs the copies had not seen; the largest speed-ups come from extremely slow models.
read: part
source: Kasim and others, Building high accuracy emulators for scientific simulations with deep neural architecture search, arXiv 2001.08055 (Machine Learning - Science and Technology 3)
year: 2021
url: https://arxiv.org/pdf/2001.08055v2.pdf
checked: 2026-12-25
tags: [emulator, surrogate, speed, neural-network, uncertainty]
---

## What they did

An emulator (a learned copy of a model) is shown inputs and results of the original and then predicts the result for new
inputs. The authors built one method and used it unchanged on ten models from physics, climate and astronomy with 3 to 14
inputs.

## What they found

- Slow models of minutes to days shrank to milliseconds or a few seconds on one processor core.
- A climate model that needs about 1,150 processor hours per run was copied from only 39 runs.
- Searches for the best inputs that had taken up to two days took under a second, with nearly the same accuracy.

## Limits

The copies are weak where a small change of input causes a big change of result, they are sometimes too sure, and they accept
only a few numbers as input. A country with thousands of tax rules is not that.

In economics the gains are smaller but real. [Lamperti, Roventini and Sani](https://ar5iv.arxiv.org/html/1703.10639) copied
two small agent models after 250 to 2,500 runs; the copies were 500 and 3,750 times faster, but sorted good from bad
settings with a score of only about 0.8 out of 1.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| speed-up of the climate model copy, same kind of processor | 110000000 | times |  |  | world | 2020 | from about 1,150 processor hours per run |
| speed-up of the climate model copy, graphics card | 2000000000 | times | 2000000000 |  | world | 2020 | more than |
| runs of the original used per copy | 14000 | runs | 39 | 14000 | world | 2020 | half for training, the rest for checks; fewest for the slowest model |
| inputs of the copied models | 14 | inputs | 3 | 14 | world | 2020 |  |
