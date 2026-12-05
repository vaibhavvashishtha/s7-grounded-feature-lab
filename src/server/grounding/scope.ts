// Scope guard: some questions can't be answered from plan data however good the citation looks.
// Deterministic patterns, so the rule is reviewable; anything it catches goes to a supervisor, not to a refusal.

export interface ScopeCheck {
  ok: boolean;
  reason?: string;
}

const RULES: Array<[RegExp, string]> = [
  [/\b(jio|airtel|vi|bsnl)\b/i, 'Compares with another operator: plan data covers Vyom only'],
  [/\bwill (the|it|they|there|prices?)\b|\bgo(ing)? up\b|\bnext (week|month|year)\b/i, 'Asks about the future: plan data covers current plans only'],
  [/\b(best|better|recommend|should (i|they|the customer))\b/i, 'Asks for advice: the agent decides, the panel gives facts'],
  [/\b(bill|account|balance|charged|refund)\b/i, "Asks about a customer's own account: needs the billing system"],
];

export function checkScope(question: string): ScopeCheck {
  for (const [pattern, reason] of RULES) if (pattern.test(question)) return { ok: false, reason };
  return { ok: true };
}
