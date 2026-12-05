// Browser client for the answer API. Parses every response with the shared contract.
import { AnswerPayload, QueueItem } from '../shared/contract.js';

export async function askQuestion(question: string, callDate: string): Promise<AnswerPayload> {
  const res = await fetch('/api/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question, callDate }),
  });
  if (!res.ok) throw new Error(`Answer API returned ${res.status}`);
  return AnswerPayload.parse(await res.json());
}

export async function fetchQueue(): Promise<QueueItem[]> {
  const res = await fetch('/api/queue');
  if (!res.ok) throw new Error(`Queue API returned ${res.status}`);
  return QueueItem.array().parse(await res.json());
}

export async function approve(id: string, reviewer: string, checkedRecordId: string): Promise<QueueItem> {
  const res = await fetch(`/api/queue/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ reviewer, checkedRecordId }),
  });
  if (!res.ok) throw new Error(((await res.json()) as { message?: string }).message ?? `Approve returned ${res.status}`);
  return QueueItem.parse(await res.json());
}
