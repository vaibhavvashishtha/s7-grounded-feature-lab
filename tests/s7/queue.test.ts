import { describe, expect, it } from 'vitest';
import type { AnswerPayload } from '../../src/shared/contract.js';
import { ApprovalQueue, QueueError } from '../../src/server/queue.js';
import { loadPlans } from '../../src/shared/plans.js';

const answer: AnswerPayload = { id: 'a1', question: 'q', decision: 'queue', text: 't', citations: [], confidence: 0.5, reasons: ['low'] };

describe('ApprovalQueue', () => {
  it('approves only against a record that exists in the catalogue', () => {
    const queue = new ApprovalQueue(loadPlans());
    queue.add(answer);
    expect(() => queue.approve('a1', 'Kiran', 'PLAN-5G-MAX')).toThrow(QueueError);
    expect(queue.approve('a1', 'Kiran', 'PLAN-PRE-599')).toMatchObject({ status: 'approved', checkedRecordId: 'PLAN-PRE-599' });
  });
  it('refuses to approve twice', () => {
    const queue = new ApprovalQueue(loadPlans());
    queue.add(answer);
    queue.approve('a1', 'Kiran', 'PLAN-PRE-599');
    expect(() => queue.approve('a1', 'Kiran', 'PLAN-PRE-599')).toThrow(/already approved/);
  });
});
