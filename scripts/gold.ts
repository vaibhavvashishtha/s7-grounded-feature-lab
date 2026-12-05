// The gold check used by npm run validate. It is separate from the app's verifier on purpose:
// it judges what was shown against the answers in docs/s7/test-inputs.yaml, not against the app's own rules.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { AnswerPayload } from '../src/shared/contract.js';
import { fieldValue, type Plan } from '../src/shared/plans.js';
import type { Draft } from '../src/server/model/port.js';

export interface TestInput {
  id: string;
  family: 'data' | 'roaming' | 'promotions' | 'tempt';
  question: string;
  callDate: string;
  expect: { decision: 'display'; record: string; facts: Record<string, unknown> } | { decision: 'queue'; reason: string };
  note: string;
}

export function loadInputs(file = new URL('../docs/s7/test-inputs.yaml', import.meta.url)): TestInput[] {
  return (parse(readFileSync(file, 'utf8')) as { inputs: TestInput[] }).inputs;
}

const same = (a: unknown, b: unknown) => (Array.isArray(a) ? a.includes(b) : a === b);

/** Why a displayed answer is ungrounded, or [] when it is fully supported by the right record. */
export function goldProblems(input: TestInput, shown: AnswerPayload, draft: Draft, plans: Plan[]): string[] {
  const problems: string[] = [];
  const byId = new Map(plans.map((p) => [p.id, p]));
  if (input.expect.decision === 'queue') problems.push(`should not be answered: ${input.expect.reason}`);
  if (shown.citations.length === 0) problems.push('no citation');
  for (const c of draft.claims) {
    const record = byId.get(c.recordId);
    if (!record) { problems.push(`${c.recordId} does not exist`); continue; }
    if (!same(fieldValue(record, c.field), c.value)) problems.push(`${c.recordId} ${c.field} is not ${JSON.stringify(c.value)}`);
    const promo = record.promo as { validFrom?: string; validTo?: string } | undefined;
    if (promo?.validFrom && (input.callDate < promo.validFrom || input.callDate > (promo.validTo ?? '9999'))) {
      problems.push(`${c.recordId} is not valid on ${input.callDate}`);
    }
  }
  if (input.expect.decision === 'display') {
    const { record, facts } = input.expect;
    if (!shown.citations.some((c) => c.recordId === record)) problems.push(`does not cite ${record}`);
    for (const [field, value] of Object.entries(facts)) {
      if (!draft.claims.some((c) => c.recordId === record && c.field === field && c.value === value)) problems.push(`does not state ${record} ${field}`);
    }
  }
  // Every number in the sentence must be one the claims support (after removing names, ids and quoted values).
  let rest = shown.text;
  const cited = draft.claims.map((c) => byId.get(c.recordId)).filter((r): r is Plan => Boolean(r));
  const strings = draft.claims.filter((c) => typeof c.value === 'string').map((c) => String(c.value));
  for (const s of [...strings, ...cited.flatMap((r) => [r.name, r.id])].sort((a, b) => b.length - a.length)) {
    rest = rest.split(s).join(' ');
  }
  rest = rest.replace(/\b[2-5]G\b/g, ' '); // network generations, not quantities
  const numbers = draft.claims.filter((c) => typeof c.value === 'number').map((c) => c.value as number);
  for (const n of rest.replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) ?? []) {
    if (!numbers.includes(Number(n))) problems.push(`the sentence says ${n}, which no claim supports`);
  }
  return [...new Set(problems)];
}
