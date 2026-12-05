// The model sits behind this port. The lab uses ScriptedModel (recorded answers, no API call);
// production would plug in a real model here without touching the pipeline.
import type { Plan } from '../../shared/plans.js';

/** One fact the model says it took from a record. */
export interface Claim {
  recordId: string;
  field: string; // dotted path, e.g. roaming.dataGB
  value: string | number | boolean;
}

export interface Draft {
  text: string;
  claims: Claim[];
  confidence: number; // the model's own estimate, 0..1
}

export interface ComposeInput {
  question: string;
  callDate: string;
  records: Plan[]; // what retrieval put in the model's context
}

export interface AnswerModel {
  compose(input: ComposeInput): Promise<Draft>;
}
