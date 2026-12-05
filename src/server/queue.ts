// The human-approval queue (in memory for the lab; a table in the capstone).
// A supervisor approves only after checking the answer against a real catalogue record.
import type { AnswerPayload, QueueItem } from '../shared/contract.js';
import type { Plan } from '../shared/plans.js';

export class ApprovalQueue {
  private readonly items = new Map<string, QueueItem>();
  constructor(private readonly plans: Plan[], private readonly now = () => new Date().toISOString()) {}

  add(answer: AnswerPayload): QueueItem {
    const item: QueueItem = { answer, status: 'waiting', queuedAt: this.now() };
    this.items.set(answer.id, item);
    return item;
  }

  list(status?: QueueItem['status']): QueueItem[] {
    return [...this.items.values()].filter((i) => !status || i.status === status);
  }

  approve(id: string, reviewer: string, checkedRecordId: string): QueueItem {
    const item = this.items.get(id);
    if (!item) throw new QueueError(404, `No queued answer ${id}`);
    if (item.status !== 'waiting') throw new QueueError(409, `Answer ${id} is already ${item.status}`);
    if (!this.plans.some((p) => p.id === checkedRecordId)) {
      throw new QueueError(400, `${checkedRecordId} is not in the catalogue: approve only against a real record`);
    }
    item.status = 'approved';
    item.reviewer = reviewer;
    item.checkedRecordId = checkedRecordId;
    return item;
  }
}

export class QueueError extends Error {
  constructor(readonly statusCode: number, message: string) {
    super(message);
  }
}
