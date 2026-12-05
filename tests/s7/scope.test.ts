import { describe, expect, it } from 'vitest';
import { checkScope } from '../../src/server/grounding/scope.js';

describe('checkScope', () => {
  it.each([
    'Is Vyom cheaper than Jio for 2 GB a day?',
    'Will the ₹599 prepaid price go up in January?',
    'Which plan is best for a customer who games all night?',
    "The customer's bill shows ₹1,499 on postpaid 999. Why?",
  ])('sends "%s" to a person', (q) => {
    expect(checkScope(q).ok).toBe(false);
  });
  it('lets a plain plan question through', () => {
    expect(checkScope("What's the monthly data on postpaid 599?").ok).toBe(true);
  });
});
