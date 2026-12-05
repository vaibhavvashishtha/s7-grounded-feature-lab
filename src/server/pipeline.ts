// The answer pipeline: retrieve → compose → verify → decide. One place, so validation runs exactly
// what the API runs.
import { randomUUID } from 'node:crypto';
import { AnswerPayload, type AnswerRequest, type Citation } from '../shared/contract.js';
import type { Plan } from '../shared/plans.js';
import { retrieve } from './grounding/retrieve.js';
import { checkScope } from './grounding/scope.js';
import { decide } from './grounding/threshold.js';
import { verify } from './grounding/verify.js';
import type { AnswerModel } from './model/port.js';

export interface PipelineDeps {
  model: AnswerModel;
  plans: Plan[];
  threshold?: number; // validation and the sweep override it; the API uses the default
  log?: (entry: Record<string, unknown>) => void; // decision, confidence, cited ids: never customer data
  newId?: () => string;
}

export async function answer(req: AnswerRequest, deps: PipelineDeps): Promise<AnswerPayload> {
  const records = retrieve(req.question, deps.plans);
  const draft = await deps.model.compose({ question: req.question, callDate: req.callDate, records });
  const scope = checkScope(req.question);
  const verification = scope.ok
    ? verify(draft, records, { callDate: req.callDate })
    : { ok: false, reasons: [scope.reason ?? 'Out of scope for plan data'] };
  const { decision, reasons } = decide(verification, draft.confidence, deps.threshold);

  const byId = new Map(deps.plans.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const citations: Citation[] = [];
  for (const c of draft.claims) {
    const key = `${c.recordId}|${c.field}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const record = byId.get(c.recordId);
    citations.push({ recordId: c.recordId, field: c.field, version: record?.version ?? null, planName: record?.name ?? '(no such record)' });
  }

  deps.log?.({
    event: 'answer',
    decision,
    confidence: draft.confidence,
    retrieved: records.map((r) => r.id),
    cited: [...new Set(citations.map((c) => c.recordId))],
    reasons,
  });

  return AnswerPayload.parse({
    id: (deps.newId ?? randomUUID)(),
    question: req.question,
    decision,
    text: draft.text,
    citations,
    confidence: draft.confidence,
    reasons,
  });
}
