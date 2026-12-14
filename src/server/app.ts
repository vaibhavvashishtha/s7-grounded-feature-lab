// Builds the Fastify app. Tests call buildApp() and use app.inject(); `npm run dev` listens on port 3070.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import { loadPlans } from '../shared/plans.js';
import { ScriptedModel } from './model/scripted.js';
import type { PipelineDeps } from './pipeline.js';
import { ApprovalQueue } from './queue.js';
import { registerRoutes } from './routes.js';

export async function buildApp(opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  const plans = loadPlans();
  const model = new ScriptedModel();
  const deps: PipelineDeps = { model, plans, log: (entry) => app.log.info(entry) };
  const queue = new ApprovalQueue(plans);
  app.get('/api/health', async () => ({ ok: true, plans: plans.length }));
  app.get('/api/examples', async () => model.questions()); // the recorded questions, offered in the panel
  await registerRoutes(app, deps, queue);
  return app;
}

// Run directly (npm run dev)? Compare real paths, not URLs: a folder name with a space is %20 in a URL.
const runDirectly = (() => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
})();

if (runDirectly) {
  const app = await buildApp({ logger: true });
  await app.listen({ port: Number(process.env.PORT ?? 3070), host: '127.0.0.1' });
}
