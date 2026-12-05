import { describe, expect, it } from 'vitest';
import { ScriptedModel } from '../../src/server/model/scripted.js';
import { loadPlans } from '../../src/shared/plans.js';

const plans = loadPlans();
const model = new ScriptedModel();
const q = "What's the monthly data on postpaid 599?";

describe('ScriptedModel', () => {
  it('answers from memory when the record is not in its context (and sounds just as sure)', async () => {
    const draft = await model.compose({ question: q, callDate: '2026-12-07', records: [] });
    expect(draft.claims[0]).toMatchObject({ recordId: 'PLAN-POST-599', value: 100 });
    expect(draft.confidence).toBeGreaterThan(0.8);
  });
  it('answers from the record when retrieval put it in context', async () => {
    const records = plans.filter((p) => p.id === 'PLAN-POST-599');
    const draft = await model.compose({ question: q, callDate: '2026-12-07', records });
    expect(draft.claims[0]).toMatchObject({ recordId: 'PLAN-POST-599', field: 'data.monthlyGB', value: 75 });
  });
  it('says it has no answer for an unrecorded question, with low confidence', async () => {
    const draft = await model.compose({ question: 'Something nobody recorded', callDate: '2026-12-07', records: [] });
    expect(draft.claims).toEqual([]);
    expect(draft.confidence).toBeLessThan(0.5);
  });
});
