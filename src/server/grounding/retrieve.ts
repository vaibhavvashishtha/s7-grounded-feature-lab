// Retrieval: choose the catalogue records the model may use for this question.
// Structured lookup, not embeddings: 40 records with exact values (3 GB is not 30 GB).
import type { Plan } from '../../shared/plans.js';

// Places agents hear on calls, mapped to the country names in the roaming records.
const PLACES: Record<string, string> = {
  dubai: 'UAE', 'abu dhabi': 'UAE', bangkok: 'Thailand', phuket: 'Thailand', bali: 'Indonesia', london: 'United Kingdom',
  'new york': 'USA', riyadh: 'Saudi Arabia', jeddah: 'Saudi Arabia', paris: 'France', zurich: 'Switzerland', tokyo: 'Japan',
};

const has = (text: string, phrase: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(text);

export function retrieve(question: string, plans: Plan[]): Plan[] {
  const q = question.toLowerCase();
  const numbers = new Set((q.replace(/(\d),(\d)/g, '$1$2').match(/\d+/g) ?? []).map(Number));
  const category = has(q, 'prepaid') ? 'prepaid' : has(q, 'postpaid') ? 'postpaid' : undefined;
  const countries = new Set<string>();
  for (const [place, country] of Object.entries(PLACES)) if (has(q, place)) countries.add(country);

  return plans.filter((p) => {
    if (q.includes(p.id.toLowerCase())) return true;
    if (p.keywords.some((k) => has(q, k))) return true;
    if ((p.category === 'prepaid' || p.category === 'postpaid') && p.priceINR !== undefined && numbers.has(p.priceINR)) {
      return !category || p.category === category;
    }
    if (p.category === 'roaming') {
      const listed = (p.roaming as { countries: string[] }).countries;
      return listed.some((c) => countries.has(c) || has(q, c.toLowerCase()));
    }
    return false;
  });
}
