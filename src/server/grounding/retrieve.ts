// Retrieval: choose the catalogue records the model may use for this question.
// T-702 replaces this stub with a structured lookup (ids, prices with prepaid/postpaid, keywords, countries).
import type { Plan } from '../../shared/plans.js';

export function retrieve(_question: string, _plans: Plan[]): Plan[] {
  return []; // the pilot: the model answers from memory
}
