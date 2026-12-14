// Browser client for the answer API. Parses every response with the shared contract.
import { AnswerPayload, QueueItem } from '../shared/contract.js';

export async function askQuestion(question: string, callDate: string): Promise<AnswerPayload> {
  const res = await fetch('/api/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question, callDate }),
  });
  if (res.status === 404) {
    throw new Error('The answer route is not built yet: POST /api/answer is task T-701. Run the demo, or switch to origin/s7/solution to see the finished panel.');
  }
  if (res.status === 502 || res.status === 503) {
    throw new Error(`The answer API is not running (${res.status}). Stop and run npm run dev from the repo root; check curl localhost:3070/api/health.`);
  }
  if (!res.ok) throw new Error(`Answer API returned ${res.status}`);
  return AnswerPayload.parse(await res.json());
}

/** The questions the scripted model has recorded answers for. Empty if the API can't be reached. */
export async function fetchExamples(): Promise<string[]> {
  try {
    const res = await fetch('/api/examples');
    if (!res.ok) return [];
    const body: unknown = await res.json();
    return Array.isArray(body) ? body.filter((q): q is string => typeof q === 'string') : [];
  } catch {
    return [];
  }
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
