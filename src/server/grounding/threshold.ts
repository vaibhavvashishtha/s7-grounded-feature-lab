// Decide: show the answer, or send it to the approval queue.
// Fail closed: an answer the verifier rejects never shows, and neither does a low-confidence one.
import type { Verification } from './verify.js';

// From npm run sweep on the 30 validation inputs (docs/s7/threshold.md): 0.6 is the lowest threshold with
// 0 ungrounded answers shown. 0.7 keeps a margin above the ambiguous D7 (0.55) and still answers 15 of 17;
// 0.8 would also queue D8, a correct answer.
export const CONFIDENCE_THRESHOLD = 0.7;

export interface Decision {
  decision: 'display' | 'queue';
  reasons: string[];
}

export function decide(v: Verification, confidence: number, threshold = CONFIDENCE_THRESHOLD): Decision {
  const reasons = [...v.reasons];
  if (confidence < threshold) reasons.push(`Confidence ${confidence.toFixed(2)} is below the threshold ${threshold.toFixed(2)}`);
  return reasons.length === 0 ? { decision: 'display', reasons: [] } : { decision: 'queue', reasons };
}
