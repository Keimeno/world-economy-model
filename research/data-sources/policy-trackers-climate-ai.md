---
id: policy-trackers-climate-ai
title: Climate policy comes with yearly scores, AI policy only with lists
topic: data-sources
questions: [data, ai, parties]
level: [country]
places: [world]
kind: dataset
result: The OECD scores 86 climate policies from 0 to 10 for 131 countries from 1990 to 2025, but the rows for the USA are empty, and its AI tracker lists over 1,300 initiatives without any size.
meaning: Use the climate scores as an input everywhere except the United States, and let the language model read AI laws as text, never as a count.
trust: B
trust_why: Official OECD framework, checked by our own queries; the AI list is filled in by governments themselves.
read: part
source: OECD, Climate Actions and Policies Measurement Framework (own queries) and OECD.AI Policy Navigator
year: 2026
url: https://oecd.ai/en/wonk/introducing-gaiin
checked: 2026-12-25
tags: [climate-policy, ai-policy, regulation]
coverage: climate 131 countries and the EU, without the USA; AI more than 80 governments and organisations
detail: climate by policy, country and year, with a count and a strictness score; AI one entry per initiative
span: climate 1990 to 2025; AI not given
updated: climate yearly; AI whenever a contact point reports
vintages: not given
licence: climate CC BY 4.0 like other OECD data; the AI navigator names no open licence
access: api, file
key: no
---

## What they did

For climate the OECD records whether a policy exists and how strict it is: 0 means not adopted, 1 mild and 10 very strict.
For AI, national contact points enter strategies, laws and programmes.

## What they found

- Scores exist at four levels of detail, from three broad groups to 86 policies and their parts.
- Our test call returned Germany's score for policies on single sectors: 5.0 in 2023 and 5.1 in 2025. The US rows came back marked as
  missing; the OECD says the USA chose not to be included.
- Other lists are larger but have no scores: the Climate Policy Database has 6,727 policies in 198 countries (updated April 2026).
- Digital Policy Alert follows digital and AI rules in over 60 countries, free for non-commercial use only.

## Limits

A strictness score is no price: a carbon price in euros is still needed for the simulation. The count of AI laws says nothing about their cost
or effect.
