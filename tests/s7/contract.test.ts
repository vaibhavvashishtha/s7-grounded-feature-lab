import { describe, expect, it } from 'vitest';
import { AnswerPayload, AnswerRequest } from '../../src/shared/contract.js';

describe('answer contract', () => {
  it('accepts a request with a question and an ISO call date', () => {
    expect(AnswerRequest.safeParse({ question: 'Data on postpaid 599?', callDate: '2026-12-07' }).success).toBe(true);
  });
  it('rejects a call date that is not YYYY-MM-DD', () => {
    expect(AnswerRequest.safeParse({ question: 'Data on postpaid 599?', callDate: '7/12/26' }).success).toBe(false);
  });
  it('rejects a payload whose citation has no record version field', () => {
    const payload = {
      id: 'x', question: 'q', decision: 'display', text: 't', confidence: 0.9, reasons: [],
      citations: [{ recordId: 'PLAN-POST-599', field: 'data.monthlyGB', planName: 'Vyom Unlimited 5G' }],
    };
    expect(AnswerPayload.safeParse(payload).success).toBe(false);
  });
});
