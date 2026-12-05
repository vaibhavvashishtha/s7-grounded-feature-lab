# Case: Answers an Agent Can Check in Three Seconds

**Client:** Vyom Telecom, customer care (about 60 agents). Vyom sells phones on EMI financed by Priya's bank, which
is how Kiran, Vyom's head of care operations, came to ask Meera's team for help.

## Situation

The care floor wants an assistant panel that answers plan questions during live calls. The target is a **two-minute
cut in average call-handling time**. After an earlier pilot, the agents said in writing that they **will not use any
answer they cannot immediately verify**. That pilot gave **three confidently wrong answers in its first week**,
including one that quoted a data allowance that did not exist.

## Complication

The pilot generated plausible answers with no link back to the plan data. Agents had three or four seconds mid-call to
decide, with no way to tell a correct answer from a convincing one. Trust lost in week one never recovered in the
six-week pilot, and adoption never climbed back above **a fifth of the floor**.

## What good looks like (the expected outcome)

- Every answer cites the exact source plan record, visible inline in the few seconds an agent has.
- A human-approval queue catches low-confidence answers before they display.
- Validation evidence: **zero ungrounded answers** across data-allowance, roaming and promotional-plan edge cases.
- A capstone-ready seed with grounding evidence.

## What you have

| File | What it is |
| --- | --- |
| `data/plans.json` | Vyom's catalogue: 40 records (12 prepaid, 8 postpaid, 10 roaming packs, 10 promotions), each with a version |
| `docs/s7/spec.md` | The agreed specification for the panel and the answer API |
| `docs/s7/pilot-review.md` | The pilot's three wrong answers and why nobody could catch them |
| `docs/s7/test-inputs.yaml` | 30 validation questions with gold answers (protected) |
| `src/server/model/recordings.json` | What the scripted model says, with and without the right records in context |

The model is scripted: it replays recorded answers, so validation is repeatable and no API key is used. In production
the same `AnswerModel` port would call a real model.
