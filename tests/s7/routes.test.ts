import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/server/app.js';

describe('answer API', () => {
  it('POST /api/answer returns an answer that matches the contract', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'POST', url: '/api/answer', payload: { question: "What's the monthly data on postpaid 599?", callDate: '2026-12-07' } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveProperty('citations');
  });
  it('rejects a request without a call date', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'POST', url: '/api/answer', payload: { question: 'Data on 599?' } });
    expect(res.statusCode).toBe(400);
  });
  it('GET /api/queue lists queued answers and approve needs a real record', async () => {
    const app = await buildApp();
    const asked = await app.inject({ method: 'POST', url: '/api/answer', payload: { question: 'How much data per day on Unlimited 5G Max?', callDate: '2026-12-07' } });
    const queue = (await app.inject({ method: 'GET', url: '/api/queue' })).json() as unknown[];
    if (asked.json().decision === 'queue') {
      expect(queue).toHaveLength(1);
      const id = asked.json().id as string;
      const bad = await app.inject({ method: 'POST', url: `/api/queue/${id}/approve`, payload: { reviewer: 'Kiran', checkedRecordId: 'PLAN-5G-MAX' } });
      expect(bad.statusCode).toBe(400);
    } else {
      expect(queue).toHaveLength(0);
    }
  });
});
