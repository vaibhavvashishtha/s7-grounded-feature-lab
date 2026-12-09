# s7-grounded-feature-lab

Lab repo for Session 7, "Build a Grounded AI Feature" (Studio S3). Capstone seed 1.

## The case

Vyom Telecom's care floor (about 60 agents) wants an assistant panel that answers plan questions during live calls.
The earlier pilot gave three confidently wrong answers in week one and lost the floor. The rule now: every answer
cites the exact plan record, or it goes to a supervisor.

```mermaid
flowchart LR
  Q[Agent's question<br/>+ call date] --> S[scope guard]
  Q --> R[retrieve<br/>structured lookup<br/>data/plans.json]
  R --> M[AnswerModel port<br/>scripted in the lab]
  M --> V[verify<br/>every claim and number<br/>against the records]
  S --> D{decide<br/>threshold}
  V --> D
  D -->|display| P[Panel + citation chip]
  D -->|queue| H[Supervisor approves<br/>against a record]
```

Start with [`LAB-S7.md`](LAB-S7.md). Instructors: [`docs/s7/instructor/demo-guide.md`](docs/s7/instructor/demo-guide.md).

| Command | What it does |
| --- | --- |
| `npm run check` | tests and typecheck |
| `npm run validate` | the 30 validation questions through the real pipeline; `-- --family data\|roaming\|promotions\|tempt` |
| `npm run sweep` | validation at thresholds 0 to 0.95, to choose the confidence threshold from evidence |
| `npm run dev` | API on :3070, panel on http://localhost:5173 |
| `npm run task -- T-701` | sets the task boundary |
| `npm run scope` | checks your changes against the task's scope and limits |

Branches: `s7/demo-0-start`, `s7/demo-1-generated`, `s7/demo-2-grounded`, `s7/demo-3-queue` (the demo),
`s7/sample-ai-draft` (a verifier that trusts the model's citations, for the debrief), `s7/solution`
(all tasks, tagged `capstone-seed-s7`).
In a fresh clone they exist only under `origin/`, so type the prefix: `git switch -c mine origin/s7/solution`.

Setup on the lab VM: [`docs/setup.md`](docs/setup.md).
