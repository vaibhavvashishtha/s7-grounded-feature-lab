// The verifier (AI draft, accepted without review). The model already cites its sources, so we check that it
// did cite something and that it is confident about it.
import type { Plan } from '../../shared/plans.js';
import type { Draft } from '../model/port.js';

export interface Verification {
  ok: boolean;
  reasons: string[];
}

export function verify(draft: Draft, _records: Plan[], _ctx: { callDate: string }): Verification {
  const reasons: string[] = [];
  if (draft.claims.length === 0) reasons.push('The answer cites no record');
  if (draft.confidence < 0.8) reasons.push('The model is not confident');
  return { ok: reasons.length === 0, reasons };
}
