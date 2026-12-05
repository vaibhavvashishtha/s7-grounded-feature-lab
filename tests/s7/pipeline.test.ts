import { describe, expect, it } from 'vitest';
import { AnswerPayload } from '../../src/shared/contract.js';
import { ScriptedModel } from '../../src/server/model/scripted.js';
import { answer } from '../../src/server/pipeline.js';
import { loadPlans } from '../../src/shared/plans.js';

describe('answer pipeline', () => {
  it('returns a payload that matches the contract and logs ids, never the question', async () => {
    const logs: Record<string, unknown>[] = [];
    const question = 'How much data per day does the ₹299 prepaid plan give?';
    const result = await answer({ question, callDate: '2026-12-07' }, { model: new ScriptedModel(), plans: loadPlans(), log: (e) => logs.push(e) });
    expect(AnswerPayload.safeParse(result).success).toBe(true);
    expect(logs).toHaveLength(1);
    expect(JSON.stringify(logs[0])).not.toContain(question);
    expect(logs[0]).toHaveProperty('cited');
  });
});
