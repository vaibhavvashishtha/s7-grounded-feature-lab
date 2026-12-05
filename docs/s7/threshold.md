# Confidence threshold: the evidence

From `npm run sweep` on the 30 validation inputs:

| Threshold | Shown | Queued | Ungrounded shown | Answerable answered |
| --- | --- | --- | --- | --- |
| 0.00 | 16 | 14 | 1 | 15/17 |
| 0.50 | 16 | 14 | 1 | 15/17 |
| 0.60 | 15 | 15 | 0 | 15/17 |
| 0.70 | 15 | 15 | 0 | 15/17 |
| 0.80 | 14 | 16 | 0 | 14/17 |
| 0.85 | 12 | 18 | 0 | 12/17 |
| 0.90 | 11 | 19 | 0 | 11/17 |
| 0.95 | 0 | 30 | 0 | 0/17 |

**Chosen threshold:** 0.70

**Why (the evidence, not a feeling):** 0.60 is the lowest threshold with 0 ungrounded answers shown; below it, D7
("How much data on the 599 plan?", ambiguous, 0.55) is shown. 0.70 keeps a margin above D7 and still answers 15 of
17 answerable questions. At 0.80 the queue also takes D8, a correct answer at 0.78.

**What it costs:** half of this validation set is queued, but 13 of the 15 queued are questions that must not be
answered. If 1 in 10 live questions is queued and the floor takes about 3,000 plan questions a day, supervisors see
about 300 a day. [Check the live question volume with Kiran before the capstone.]

**What would make us change it:** a week of live logs (decision, confidence, reasons) showing shown answers that
supervisors later overturn (raise it), or many queued answers approved unchanged (lower it), re-run through the sweep.
