import { describe, expect, it } from 'vitest';
import { retrieve } from '../../src/server/grounding/retrieve.js';
import { verify } from '../../src/server/grounding/verify.js';
import { loadPlans } from '../../src/shared/plans.js';

const plans = loadPlans();
const ids = (q: string) => retrieve(q, plans).map((p) => p.id);
const ctx = { callDate: '2026-12-07' };

describe('retrieve', () => {
  it('finds a plan by price and category', () => {
    expect(ids("What's the monthly data on postpaid 599?")).toEqual(['PLAN-POST-599']);
  });
  it('finds roaming packs by city', () => {
    expect(ids('Which roaming pack covers Dubai for a week?')).toContain('ROAM-UAE-7');
  });
  it('returns nothing for a plan that does not exist', () => {
    expect(ids("What's the data on the Vyom Gold plan?")).toEqual([]);
  });
});

describe('verify', () => {
  const asia = plans.filter((p) => p.id === 'ROAM-ASIA-10');
  it('rejects a country the pack does not cover', () => {
    const v = verify({ text: 'Yes, Asia 10-day pack covers Japan.', claims: [{ recordId: 'ROAM-ASIA-10', field: 'roaming.countries', value: 'Japan' }], confidence: 0.9 }, asia, ctx);
    expect(v.ok).toBe(false);
  });
  it('rejects a number in the sentence that no claim supports', () => {
    const v = verify({ text: 'Asia 10-day pack gives 5 GB.', claims: [{ recordId: 'ROAM-ASIA-10', field: 'roaming.dataGB', value: 3 }], confidence: 0.9 }, asia, ctx);
    expect(v.reasons.join()).toMatch(/says 5/);
  });
  it('rejects a record retrieval did not return', () => {
    const v = verify({ text: 'Unlimited 5G Max gives 3 GB a day.', claims: [{ recordId: 'PLAN-5G-MAX', field: 'data.perDayGB', value: 3 }], confidence: 0.94 }, [], ctx);
    expect(v.ok).toBe(false);
  });
  it('accepts an answer whose every claim and number checks out', () => {
    const v = verify({ text: 'Asia 10-day pack gives 3 GB for 10 days.', claims: [{ recordId: 'ROAM-ASIA-10', field: 'roaming.dataGB', value: 3 }, { recordId: 'ROAM-ASIA-10', field: 'validityDays', value: 10 }], confidence: 0.9 }, asia, ctx);
    expect(v).toEqual({ ok: true, reasons: [] });
  });
});
