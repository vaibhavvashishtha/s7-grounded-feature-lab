// The verifier: deterministic code that checks the draft against the records retrieval returned.
// T-702 replaces this stub. T-704 adds promotion validity against the call date.
import type { Plan } from '../../shared/plans.js';
import type { Draft } from '../model/port.js';

export interface Verification {
  ok: boolean;
  reasons: string[]; // one line per failed check, shown in the approval queue
}

export function verify(_draft: Draft, _records: Plan[], _ctx: { callDate: string }): Verification {
  return { ok: true, reasons: [] }; // the pilot: whatever the model says is shown
}
