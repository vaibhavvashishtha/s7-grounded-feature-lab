# Spec: Vyom plan assistant panel (agreed with Kiran and the floor leads)

## 1. Goal

During a live call, an agent types the customer's plan question and sees, within three seconds, either an answer with
its source record inline, or a clear "checking with a supervisor". Never an unchecked answer.

## 2. Rules

1. **Grounded or not shown.** An answer is shown only if every fact in it, and every number in its sentence, matches
   a field of a catalogue record that retrieval returned for this question.
2. **Promotions are checked against the call date.** A promotion outside its `validFrom`..`validTo` window is not a
   fact for this call.
3. **Fail closed.** Unverified, out-of-scope or low-confidence answers go to the approval queue. The agent sees only
   "Checking with a supervisor".
4. **The threshold is measured.** The confidence threshold is chosen from `npm run sweep`, recorded in
   `docs/s7/threshold.md`, never picked by feel.
5. **Out of scope goes to a person:** questions about other operators, future prices, advice ("which is best"), or the
   customer's own bill or account.
6. **No customer data in logs.** Log the decision, confidence, retrieved and cited record ids, and reasons. Not the
   question text.

## 3. Contract (`src/shared/contract.ts`, already written)

`POST /api/answer` takes `AnswerRequest { question, callDate }` and returns `AnswerPayload`:
`{ id, question, decision: 'display' | 'queue', text, citations: Citation[], confidence, reasons }`, where
`Citation = { recordId, field, version, planName }`. When `decision` is `queue`, the API returns `text: ""` and
`citations: []` to the agent; the full draft goes to the queue.

## 4. API

| Route | Does | Errors |
| --- | --- | --- |
| `POST /api/answer` | Runs the pipeline (`src/server/pipeline.ts`). Queued answers are added to the approval queue | 400 if the body doesn't match `AnswerRequest` |
| `GET /api/queue` | Lists queue items (`QueueItem[]`) | |
| `POST /api/queue/:id/approve` | Body `{ reviewer, checkedRecordId }`. Approves only against a real catalogue record | 400 bad body or unknown record · 404 no such item · 409 already decided |

## 5. Citation chip

Inline after the answer text, one chip per cited field: `PLAN-POST-599 · data.monthlyGB · v4`. Tooltip: the plan
name. `role="note"` with an `aria-label` that reads the same in words. If `version` is null (no such record) the chip
reads `⚠ <id> not in catalogue` and uses the warning style. (After grounding this never reaches an agent; the chip
still says so if it ever does.)

## 6. Supervisor queue

Each item shows the question, the hidden draft, its confidence and every reason it was queued. The supervisor types
their name and the record id they checked, then approves. No approve button without both.

## 7. Done means

`npm run validate`: 0 ungrounded answers shown, 100% of shown answers citing a record, at least 80% of answerable
questions answered. `npm run check` passes.
