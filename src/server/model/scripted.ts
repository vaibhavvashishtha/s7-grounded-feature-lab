// A model that replays recorded answers (recordings.json), so validation gives the same result every run
// and no API key is needed. Like a real model, it answers better when the right records are in its context,
// and it sounds just as sure when they aren't.
//
// A question nobody recorded (anything typed freely into the panel) gets a plain read-out of the records
// retrieval put in its context, with a claim for every number, so the verifier checks it like any answer.
// With no records in context (the pilot, before T-702) it can only say it has no answer.
import { readFileSync } from 'node:fs';
import type { Plan } from '../../shared/plans.js';
import type { AnswerModel, Claim, ComposeInput, Draft } from './port.js';

interface Recording {
  question: string;
  requires: string[];
  grounded: Draft;
  blind: Draft;
}

const normalise = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}₹]+/gu, ' ').trim();

// One sentence about one record. Every number in it comes with a claim on the field it was read from.
function describe(r: Plan): { sentence: string; claims: Claim[] } {
  const claims: Claim[] = [];
  const parts: string[] = [];
  const num = (field: string, value: unknown, say: (n: number) => string) => {
    if (typeof value !== 'number') return;
    claims.push({ recordId: r.id, field, value });
    parts.push(say(value));
  };
  const data = (r.data ?? {}) as Record<string, unknown>;
  const roaming = (r.roaming ?? {}) as Record<string, unknown>;
  const promo = (r.promo ?? {}) as Record<string, unknown>;

  num('priceINR', r.priceINR, (n) => `costs ₹${n}`);
  num('validityDays', r.validityDays, (n) => `lasts ${n} days`);
  num('data.perDayGB', data.perDayGB, (n) => `gives ${n} GB a day`);
  num('data.monthlyGB', data.monthlyGB, (n) => `gives ${n} GB a month`);
  num('data.totalGB', data.totalGB, (n) => `gives ${n} GB in total`);
  num('roaming.dataGB', roaming.dataGB, (n) => `gives ${n} GB of roaming data`);
  num('promo.extraGB', promo.extraGB, (n) => `adds ${n} GB`);
  num('promo.cashbackINR', promo.cashbackINR, (n) => `gives ₹${n} cashback`);
  if (typeof r.fiveG === 'boolean') {
    claims.push({ recordId: r.id, field: 'fiveG', value: r.fiveG });
    parts.push(r.fiveG ? 'includes 5G' : 'has no 5G');
  }
  const list = parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  return { sentence: parts.length ? `${r.name} ${list}.` : `${r.name} is in the catalogue.`, claims };
}

export function readOut(records: Plan[]): Draft {
  if (records.length === 0) return { text: "I don't have a recorded answer for that question.", claims: [], confidence: 0.2 };
  const shown = records.slice(0, 3).map(describe);
  const text = shown.map((s) => s.sentence).join(' ');
  // One record: a direct read-out. Several: the question was ambiguous, so it stays below the threshold
  // and goes to a supervisor, like D7 ("the 599 plan") in the validation set.
  const confidence = records.length === 1 ? 0.8 : 0.55;
  return { text, claims: shown.flatMap((s) => s.claims), confidence };
}

export class ScriptedModel implements AnswerModel {
  private readonly byQuestion = new Map<string, Recording>();

  constructor(file = new URL('./recordings.json', import.meta.url)) {
    const { answers } = JSON.parse(readFileSync(file, 'utf8')) as { answers: Recording[] };
    for (const r of answers) this.byQuestion.set(normalise(r.question), r);
  }

  /** The recorded questions, so the panel can offer them as examples. */
  questions(): string[] {
    return [...this.byQuestion.values()].map((r) => r.question);
  }

  async compose({ question, records }: ComposeInput): Promise<Draft> {
    const rec = this.byQuestion.get(normalise(question));
    if (!rec) return readOut(records);
    const inContext = new Set(records.map((r) => r.id));
    return structuredClone(rec.requires.every((id) => inContext.has(id)) ? rec.grounded : rec.blind);
  }
}
