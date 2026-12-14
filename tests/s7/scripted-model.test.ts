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

describe('ScriptedModel, a question nobody recorded', () => {
  it('reads out the one record retrieval found, with a claim for every number', async () => {
    const records = plans.filter((p) => p.id === 'PLAN-PRE-399');
    const draft = await model.compose({ question: 'What does the 399 prepaid plan give?', callDate: '2026-12-14', records });
    expect(draft.text).toBe('Prepaid 399 costs ₹399, lasts 28 days, gives 2.5 GB a day and includes 5G.');
    expect(draft.claims).toContainEqual({ recordId: 'PLAN-PRE-399', field: 'data.perDayGB', value: 2.5 });
    expect(draft.confidence).toBeGreaterThanOrEqual(0.7);
  });
  it('stays below the threshold when the question matches several records', async () => {
    const records = plans.filter((p) => p.priceINR === 399);
    const draft = await model.compose({ question: 'Tell me about the 399 plan', callDate: '2026-12-14', records });
    expect(draft.claims.map((c) => c.recordId)).toEqual(expect.arrayContaining(['PLAN-PRE-399', 'PLAN-POST-399']));
    expect(draft.confidence).toBeLessThan(0.7);
  });
  it('lists its recorded questions for the panel', () => {
    expect(model.questions()).toHaveLength(30);
  });
});
