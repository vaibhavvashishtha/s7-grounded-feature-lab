# CLAUDE.md

Lab repo for "Build a Grounded AI Feature" (Studio S3): Vyom Telecom's plan-assistant panel for about 60 care agents.
Node 22, TypeScript run with `tsx`, Fastify (`src/server`), React with Vite (`src/web`), zod (`src/shared/contract.ts`),
vitest with Testing Library and jsdom. The model is scripted (`src/server/model/scripted.ts`): no API key, no network.

- Work on one task card at a time. Run `npm run task -- <id>` first; change only the files in its `scope:`.
- The spec is `docs/s7/spec.md`. The contract in `src/shared/contract.ts` is agreed: don't change it.
- Grounding rules: an answer shows only if every claim and every number in its sentence matches a record that
  retrieval returned. The model's own citations are claims to check, never evidence. Fail closed.
- Never edit `docs/s7/test-inputs.yaml`, `data/plans.json` or `src/server/model/recordings.json` to make validation pass.
- Don't log question text or anything about a customer: ids, decisions, confidence and reasons only.
- Before you finish: `npm run check`, `npm run scope` and `npm run validate` (or the family the task names).
- Imports use `.js` suffixes, also from `.tsx` files.
