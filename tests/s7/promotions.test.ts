import { describe, expect, it } from 'vitest';
import { verify } from '../../src/server/grounding/verify.js';
import { loadPlans } from '../../src/shared/plans.js';

const diwali = loadPlans().filter((p) => p.id === 'PROMO-DIWALI-2026');
const draft = { text: 'Yes. Diwali double data adds 1 GB a day.', claims: [{ recordId: 'PROMO-DIWALI-2026', field: 'promo.extraGB', value: 1 }], confidence: 0.9 };

describe('promotion validity', () => {
  it('rejects a promotion that ended before the call date', () => {
    expect(verify(draft, diwali, { callDate: '2026-12-07' }).reasons.join()).toMatch(/not on the call date/);
  });
  it('accepts it on a call date inside its window', () => {
    expect(verify(draft, diwali, { callDate: '2026-11-01' }).ok).toBe(true);
  });
});
