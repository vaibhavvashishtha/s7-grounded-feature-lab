// Builds the Fastify app. Tests call buildApp() and use app.inject(); `npm run dev` listens on port 3070.
import Fastify from 'fastify';
import { loadPlans } from '../shared/plans.js';
import { ScriptedModel } from './model/scripted.js';
import type { PipelineDeps } from './pipeline.js';
import { ApprovalQueue } from './queue.js';
import { registerRoutes } from './routes.js';

export async function buildApp(opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  const plans = loadPlans();
  const deps: PipelineDeps = { model: new ScriptedModel(), plans, log: (entry) => app.log.info(entry) };
  const queue = new ApprovalQueue(plans);
  app.get('/api/health', async () => ({ ok: true, plans: plans.length }));
  await registerRoutes(app, deps, queue);
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = await buildApp({ logger: true });
  await app.listen({ port: Number(process.env.PORT ?? 3070), host: '127.0.0.1' });
}
