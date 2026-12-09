# Instructor demo guide: Priya on data-allowance questions (30 min)

Run from the repo root on the VM. Each move has a fallback branch, so a stuck step costs ten seconds.

In a fresh clone the demo branches exist only as `origin/s7/...`. Always type the `origin/` prefix: `git switch -C live-s7 s7/demo-0-start` fails with `invalid reference`.

| # | Move | Command | What the room sees | Fallback |
| --- | --- | --- | --- | --- |
| 0 | Start | `git switch -f -C live-s7 origin/s7/demo-0-start` · `npm run validate -- --family data` | 8 shown, **7 ungrounded** (only D6 happens to be right), including D2 "Unlimited 5G Max gives 3 GB a day" | |
| 1 | Generate from the spec | `npm run task -- T-701` · `claude`, then the T-701 prompt | Routes and the chip appear; `npm test` green | `git switch -f -C live-s7 origin/s7/demo-1-generated` |
| 2 | Validate: still red | `npm run validate -- --family data` | Still 7 ungrounded: the chips now *cite* PLAN-5G-MAX with "⚠ not in catalogue". A citation is not a check | |
| 3 | Retrieve and verify | `npm run task -- T-702` · prompt · `npm run validate -- --family data` | **1 ungrounded** (D7, the ambiguous "599 plan"). D5 queued: the model said 90 days, the record says 84 | `git switch -f -C live-s7 origin/s7/demo-2-grounded` |
| 4 | Threshold and queue | `npm run task -- T-703` · prompt · `npm run validate -- --family data` | **0 ungrounded**; D7 queued at 0.55; 5 of 6 answerable shown | `git switch -f -C live-s7 origin/s7/demo-3-queue` |
| 5 | Show it | `npm run dev` → http://localhost:5173 · ask "What's the monthly data on postpaid 599?" then "How much data on the 599 plan?" | Chip `PLAN-POST-599 · data.monthlyGB · v4`; the second goes to the Supervisor queue tab | |

Reset after rehearsal: `git switch -f main && git branch -D live-s7 2>/dev/null; rm -f .current-task; git status` → working tree clean.
