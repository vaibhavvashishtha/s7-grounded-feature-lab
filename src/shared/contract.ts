// The contract between the answer API and the panel (docs/s7/spec.md, section 3).
// Server and web both import these schemas, so a citation can't go missing between the layers.
import { z } from 'zod';

export const AnswerRequest = z.object({
  question: z.string().min(3).max(500),
  callDate: z.iso.date(), // the day of the call: promotions are checked against it
});
export type AnswerRequest = z.infer<typeof AnswerRequest>;

export const Citation = z.object({
  recordId: z.string(), // e.g. PLAN-POST-599
  field: z.string(), // e.g. data.monthlyGB
  version: z.number().int().nullable(), // the record version the answer was checked against; null = no such record
  planName: z.string(),
});
export type Citation = z.infer<typeof Citation>;

export const AnswerPayload = z.object({
  id: z.string(),
  question: z.string(),
  decision: z.enum(['display', 'queue']),
  text: z.string(), // shown to the agent only when decision is display
  citations: z.array(Citation),
  confidence: z.number().min(0).max(1),
  reasons: z.array(z.string()), // why it was queued (empty when displayed)
});
export type AnswerPayload = z.infer<typeof AnswerPayload>;

export const QueueItem = z.object({
  answer: AnswerPayload,
  status: z.enum(['waiting', 'approved', 'rejected']),
  reviewer: z.string().optional(),
  checkedRecordId: z.string().optional(), // the record the supervisor checked before approving
  queuedAt: z.string(),
});
export type QueueItem = z.infer<typeof QueueItem>;

export const ApproveRequest = z.object({
  reviewer: z.string().min(1),
  checkedRecordId: z.string().min(1),
});
export type ApproveRequest = z.infer<typeof ApproveRequest>;
