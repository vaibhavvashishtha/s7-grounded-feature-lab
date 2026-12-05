// HTTP routes for the panel. T-701 generates them from docs/s7/spec.md, section 4.
import type { FastifyInstance } from 'fastify';
import type { PipelineDeps } from './pipeline.js';
import type { ApprovalQueue } from './queue.js';

export async function registerRoutes(_app: FastifyInstance, _deps: PipelineDeps, _queue: ApprovalQueue): Promise<void> {
  // T-701: POST /api/answer, GET /api/queue, POST /api/queue/:id/approve
}
