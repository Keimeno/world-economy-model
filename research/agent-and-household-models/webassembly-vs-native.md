---
id: webassembly-vs-native
title: Compiled code in a browser takes about one and a half times as long as outside it
topic: agent-and-household-models
questions: [build]
level: [world]
places: [world]
kind: estimate
result: Over 15 standard programs WebAssembly took 1.45 times as long as native code in Firefox and 1.55 times in Chrome, at worst 2.1 and 2.5 times.
meaning: The engine can run inside the visitor's browser; plan with twice the native time, keep one scenario under a second there, and leave thousands of runs to a server.
trust: B
trust_why: Careful peer-reviewed measurement with a standard program set, but the browsers are from 2019 and no newer study of the same quality was found.
read: part
source: Jangda, Powers, Berger and Guha, Not So Fast - Analyzing the Performance of WebAssembly vs. Native Code, USENIX Annual Technical Conference 2019
year: 2019
url: https://arxiv.org/abs/1901.09056
checked: 2026-12-25
tags: [speed, webassembly, browser, rust, c]
---

## What they did

WebAssembly is a compact machine code that all browsers run, and C, C++ or Rust can be translated into it. Earlier reports used very
small test programs. The authors made the large SPEC programs, the usual yardstick for processors, run in Chrome 74 and Firefox
66 and compared them with the same C and C++ code outside the browser.

## What they found

- Average time 1.45 times native in Firefox and 1.55 times in Chrome.
- On small numeric programs, closer to our kind of work, 13 of the tests came within 10% of native by May 2019, up from 7 in
  2017.
- Multiplying large tables took 2 to 3.4 times as long.
- Causes are fewer usable registers (the processor's fastest memory), and safety checks at each call. Some can be improved,
  some belong to the design.

## Limits

- Seven years old. Browsers have gained vector instructions and threads since, which the study does not cover.
- A master's thesis of 2025 (KTH Stockholm) finds larger gaps outside the browser with the runtime Wasmtime: 68% for Zig, a
  language close to C, and far more for languages with memory management
  ([Johansson](https://www.diva-portal.org/smash/get/diva2:1986484/FULLTEXT01.pdf)). Rust was not tested.
- For our own engine a direct measurement beats both.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Time of WebAssembly against native code, Firefox | 1.45 | times |  | 2.08 | world | 2019 | average of 15 programs, worst case in high |
| Time of WebAssembly against native code, Chrome | 1.55 | times |  | 2.5 | world | 2019 | average of 15 programs, worst case in high |
