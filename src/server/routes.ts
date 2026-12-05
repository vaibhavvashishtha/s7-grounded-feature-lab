// HTTP routes for the panel, from docs/s7/spec.md, section 4. Every body is checked with the shared contract.
import type { FastifyInstance } from 'fastify';
import { AnswerRequest, ApproveRequest } from '../shared/contract.js';
import { answer, type PipelineDeps } from './pipeline.js';
import { QueueError, type ApprovalQueue } from './queue.js';

export async function registerRoutes(app: FastifyInstance, deps: PipelineDeps, queue: ApprovalQueue): Promise<void> {
  app.post('/api/answer', async (req, reply) => {
    const body = AnswerRequest.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ message: 'Expected { question, callDate (YYYY-MM-DD) }' });
    const result = await answer(body.data, deps);
    if (result.decision === 'queue') {
      queue.add(result);
      // The agent never sees an unchecked answer: only the decision goes back.
      return { ...result, text: '', citations: [] };
    }
    return result;
  });

  app.get('/api/queue', async () => queue.list());

  app.post<{ Params: { id: string } }>('/api/queue/:id/approve', async (req, reply) => {
    const body = ApproveRequest.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ message: 'Expected { reviewer, checkedRecordId }' });
    try {
      return queue.approve(req.params.id, body.data.reviewer, body.data.checkedRecordId);
    } catch (err) {
      if (err instanceof QueueError) return reply.code(err.statusCode).send({ message: err.message });
      throw err;
    }
  });
}
