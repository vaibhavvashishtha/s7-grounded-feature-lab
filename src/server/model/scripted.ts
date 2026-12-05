// A model that replays recorded answers (recordings.json), so validation gives the same result every run
// and no API key is needed. Like a real model, it answers better when the right records are in its context,
// and it sounds just as sure when they aren't.
import { readFileSync } from 'node:fs';
import type { AnswerModel, ComposeInput, Draft } from './port.js';

interface Recording {
  question: string;
  requires: string[];
  grounded: Draft;
  blind: Draft;
}

const normalise = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}₹]+/gu, ' ').trim();

export class ScriptedModel implements AnswerModel {
  private readonly byQuestion = new Map<string, Recording>();

  constructor(file = new URL('./recordings.json', import.meta.url)) {
    const { answers } = JSON.parse(readFileSync(file, 'utf8')) as { answers: Recording[] };
    for (const r of answers) this.byQuestion.set(normalise(r.question), r);
  }

  async compose({ question, records }: ComposeInput): Promise<Draft> {
    const rec = this.byQuestion.get(normalise(question));
    if (!rec) return { text: "I don't have a recorded answer for that question.", claims: [], confidence: 0.2 };
    const inContext = new Set(records.map((r) => r.id));
    return structuredClone(rec.requires.every((id) => inContext.has(id)) ? rec.grounded : rec.blind);
  }
}
