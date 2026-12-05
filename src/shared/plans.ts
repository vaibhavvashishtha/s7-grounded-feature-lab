// Vyom's plan catalogue (data/plans.json) and one way to read a field from a record.
import { readFileSync } from 'node:fs';

export interface Plan {
  id: string;
  version: number;
  name: string;
  category: 'prepaid' | 'postpaid' | 'roaming' | 'promotion';
  priceINR?: number;
  validityDays?: number;
  keywords: string[];
  [field: string]: unknown;
}

export function loadPlans(file = new URL('../../data/plans.json', import.meta.url)): Plan[] {
  return (JSON.parse(readFileSync(file, 'utf8')) as { plans: Plan[] }).plans;
}

/** Reads a dotted field path such as "data.perDayGB". Returns undefined when any part is missing. */
export function fieldValue(record: Plan, path: string): unknown {
  let value: unknown = record;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object' || !(part in value)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}
