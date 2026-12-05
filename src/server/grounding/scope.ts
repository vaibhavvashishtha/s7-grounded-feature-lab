// Scope guard: some questions can't be answered from plan data however good the citation looks
// (competitors, future prices, advice, a customer's own bill). T-705 fills this in.

export interface ScopeCheck {
  ok: boolean;
  reason?: string;
}

export function checkScope(_question: string): ScopeCheck {
  return { ok: true };
}
