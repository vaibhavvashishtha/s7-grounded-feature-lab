// The verifier: deterministic code that checks the draft against the records retrieval returned.
// The model's own citations are claims to check, never evidence. Promotions must be valid on the call date.
import { fieldValue, type Plan } from '../../shared/plans.js';
import type { Draft } from '../model/port.js';

export interface Verification {
  ok: boolean;
  reasons: string[]; // one line per failed check, shown in the approval queue
}

export function verify(draft: Draft, records: Plan[], ctx: { callDate: string }): Verification {
  const reasons: string[] = [];
  const byId = new Map(records.map((r) => [r.id, r]));
  if (draft.claims.length === 0) reasons.push('The answer cites no record');

  for (const c of draft.claims) {
    const record = byId.get(c.recordId);
    if (!record) {
      reasons.push(`${c.recordId} was not retrieved for this question (or does not exist)`);
      continue;
    }
    const actual = fieldValue(record, c.field);
    if (actual === undefined) reasons.push(`${c.recordId} has no field ${c.field}`);
    else if (Array.isArray(actual) ? !actual.includes(c.value) : actual !== c.value) {
      reasons.push(`${c.recordId} ${c.field} is ${JSON.stringify(actual)}, not ${JSON.stringify(c.value)}`);
    }
    const promo = record.promo as { validFrom: string; validTo: string } | undefined;
    if (promo && (ctx.callDate < promo.validFrom || ctx.callDate > promo.validTo)) {
      reasons.push(`${c.recordId} is valid ${promo.validFrom} to ${promo.validTo}, not on the call date ${ctx.callDate}`);
    }
  }

  // Every number in the sentence must be backed by a claim: the agent reads the sentence, not the claims.
  let rest = draft.text;
  const cited = draft.claims.map((c) => byId.get(c.recordId)).filter((r): r is Plan => Boolean(r));
  const strings = draft.claims.filter((c) => typeof c.value === 'string').map((c) => String(c.value));
  for (const s of [...strings, ...cited.flatMap((r) => [r.name, r.id])].sort((a, b) => b.length - a.length)) {
    rest = rest.split(s).join(' ');
  }
  rest = rest.replace(/\b[2-5]G\b/g, ' '); // network generations, not quantities
  const supported = draft.claims.filter((c) => typeof c.value === 'number').map((c) => c.value as number);
  for (const n of rest.replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) ?? []) {
    if (!supported.includes(Number(n))) reasons.push(`The sentence says ${n}, which no checked claim supports`);
  }

  return { ok: reasons.length === 0, reasons: [...new Set(reasons)] };
}
