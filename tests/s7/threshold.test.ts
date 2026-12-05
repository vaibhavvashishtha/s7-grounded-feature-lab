import { describe, expect, it } from 'vitest';
import { CONFIDENCE_THRESHOLD, decide } from '../../src/server/grounding/threshold.js';

const ok = { ok: true, reasons: [] };

describe('decide', () => {
  it('queues a verified answer below the threshold', () => {
    expect(decide(ok, 0.55).decision).toBe('queue');
  });
  it('shows a verified answer at or above the threshold', () => {
    expect(decide(ok, CONFIDENCE_THRESHOLD).decision).toBe('display');
  });
  it('never shows an answer the verifier rejected, however confident', () => {
    expect(decide({ ok: false, reasons: ['bad'] }, 0.99).decision).toBe('queue');
  });
});
