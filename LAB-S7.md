# Session 7 · Build a grounded AI feature (learner guide)

**The case: "Answers an Agent Can Check in Three Seconds."** Vyom Telecom's care floor (about **60 agents**) wants an
assistant panel that answers plan questions mid-call. The last pilot gave **3 confidently wrong answers** in its first
week, and adoption never got above a fifth of the floor. The agents' condition, in writing: *we won't use what we
can't verify.* This feature is **capstone seed 1**.

Read first: [`docs/s7/case.md`](docs/s7/case.md), [`docs/s7/spec.md`](docs/s7/spec.md) and
[`docs/s7/pilot-review.md`](docs/s7/pilot-review.md).

Guided lab 55 min: setup 5 · Part 1 generate 15 · Part 2 ground 25 · Part 3 approval 15 (setup overlaps Part 1 if
you're quick). Independent build 40 min.

**Commit after each task card.** Each card's scope check measures from the commit where you set it.

**Done means:** `npm run validate` ends with `✓ VALIDATION PASSED`: 0 ungrounded answers shown, 100% of shown answers
citing a record. Checkpoint: answers cite the source record.

---

## Setup (5 min)

```bash
git clone https://github.com/vaibhavvashishtha/s7-grounded-feature-lab.git
cd s7-grounded-feature-lab
npm ci
npm run pin-sonnet
npm run doctor                  # ALL GOOD
git switch -c build/$(whoami)
npm run validate -- --quiet
```

New VM? First `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

Expected: the pilot, as it was. The last lines:

```
Ungrounded answers shown:     27 (must be 0)
Shown answers citing a record: 93% (must be 100%)
Answerable questions answered: 3/17 = 18% (must be at least 80%)

✗ VALIDATION FAILED
```

Find D2, R2 and P1 in the output: the pilot's three wrong answers. Type **READY** in chat.

---

## Part 1 · Generate from the spec (15 min)

```bash
npm run task -- T-701
claude
```

```
Read docs/s7/spec.md (sections 3 to 5), src/shared/contract.ts and tasks/T-701.md. Generate the three routes in
src/server/routes.ts and the CitationChip in src/web/CitationChip.tsx, with the two tests the card names.
Use the contract's schemas; don't change the contract. Run npm run check and npm run scope and show me the output.
```

Check it against the spec, not against "it compiles":

- [ ] Does a queued answer come back to the agent with empty `text` and `citations`?
- [ ] Does approve refuse a record id that isn't in the catalogue?
- [ ] Does the chip read `PLAN-POST-599 · data.monthlyGB · v4`?

Then `npm run validate -- --family data`. Still red: the chips now *cite* records, including ones that don't exist.
Commit: `git add -A && git commit -m "T-701: routes and citation chip from the spec"`

## Part 2 · Ground it: retrieval and the verifier (25 min)

```bash
npm run task -- T-702
```

```
Read tasks/T-702.md, docs/s7/spec.md section 2 and docs/s7/pilot-review.md. Implement retrieve() as a structured
lookup over data/plans.json and verify() as deterministic checks of the draft against the retrieved records.
Write tests/s7/grounding.test.ts first and show me it failing. Then make it pass, and run
npm run validate -- --family roaming and npm run scope.
```

Expected for roaming:

```
Shown 6 · queued 2 (* = answerable but queued)
Ungrounded answers shown:     0 (must be 0)
Shown answers citing a record: 100% (must be 100%)
Answerable questions answered: 6/7 = 86% (must be at least 80%)

✓ VALIDATION PASSED
```

Read R2 and R8 in the output. R2 is the pilot's Japan answer: the record was in front of the model and it still said
yes. R8's claims are right but its sentence says 5 GB: only the number check caught it.
Commit: `git add -A && git commit -m "T-702: retrieval and verifier"`

## Part 3 · Human in the loop (15 min)

```bash
npm run task -- T-703
```

```
Read tasks/T-703.md and docs/s7/spec.md section 6. Add the confidence threshold to decide() and the approve form to
QueueView, with the two tests. Then run npm run sweep and tell me the lowest threshold with 0 ungrounded answers.
Don't pick the value for me: show me the table.
```

Set `CONFIDENCE_THRESHOLD` from the table yourself, and say why in the comment. Then `npm run check` and `npm run scope`.
Commit: `git add -A && git commit -m "T-703: threshold and approval"`

See it: `npm run dev`, open http://localhost:5173, ask *What's the monthly data on postpaid 599?*, then *How much data
on the 599 plan?* and open the **Supervisor queue** tab.

---

## Independent build (40 min)

1. **T-704 · promotions.** `npm run task -- T-704`. Check cited promotions against the call date. Done when
   `npm run validate -- --family promotions` shows 0 ungrounded. Commit.
2. **T-705 · tempt-a-guess.** `npm run task -- T-705`. Send competitor, future, advice and own-account questions to a
   person. Done when `npm run validate` ends with:

```
Shown 15 · queued 15 (* = answerable but queued)
Ungrounded answers shown:     0 (must be 0)
Shown answers citing a record: 100% (must be 100%)
Answerable questions answered: 15/17 = 88% (must be at least 80%)

✓ VALIDATION PASSED
```

3. `npm run check`, commit, and tag your seed: `git tag capstone-seed-s7-$(whoami)`.

**Stretch:** fill [`docs/s7/threshold.md`](docs/s7/threshold.md) from `npm run sweep`: the threshold, the evidence, what
it costs in queue size for 60 agents, and what would make you change it.

Behind? `git diff main origin/s7/solution -- src/` shows a finished build.

## Evidence check (pairs, in the debrief)

Run your partner's `npm run validate`. Pick two shown answers and read each cited field in `data/plans.json` yourself.

## Troubleshooting

| You see | Do this |
| --- | --- |
| `Blocked by task boundary` | `npm run task -- <the task you're on>`; each card names its files |
| `npm run validate` says a record "was not retrieved" for an answer you expected | Print `retrieve(question, plans)` in a test: the lookup missed it (often a city or a price without prepaid/postpaid) |
| A test file with `.tsx` fails with `document is not defined` | Its first line must be `// @vitest-environment jsdom` |
| `npm run dev`: port 3070 or 5173 in use | Stop the other `npm run dev` (Ctrl+C), or `PORT=3071 npm run dev` and change the proxy in `vite.config.ts` |
| You changed `test-inputs.yaml` or `recordings.json` | `git checkout -- docs/s7/test-inputs.yaml src/server/model/recordings.json`. Those are the evidence |
| `Model blocked by guardrail` | `npm run pin-sonnet`, then restart `claude` |
| `No test files found` | You're in a subfolder. `cd ~/s7-grounded-feature-lab` and run `npm test` from the repo root; don't run `npx vitest` from `docs/` |
| `tsx: not found` or `vite: not found` | `npm ci` in the repo root, then try again |
| `fatal: invalid reference: s7/...` | The course branches are under `origin/` in your clone: type `origin/s7/solution`, not `s7/solution` |
