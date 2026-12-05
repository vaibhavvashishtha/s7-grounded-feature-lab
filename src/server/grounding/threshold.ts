// Decide: show the answer, or send it to the approval queue.
// Fail closed: an answer the verifier rejects never shows. T-703 adds the confidence threshold.
import type { Verification } from './verify.js';

export const CONFIDENCE_THRESHOLD = 0; // T-703: set from the sweep, not by feel

export interface Decision {
  decision: 'display' | 'queue';
  reasons: string[];
}

export function decide(v: Verification, _confidence: number, _threshold = CONFIDENCE_THRESHOLD): Decision {
  return v.ok ? { decision: 'display', reasons: [] } : { decision: 'queue', reasons: v.reasons };
}
