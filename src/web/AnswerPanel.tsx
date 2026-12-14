// Shows one answer to the agent: the text with its citations, or "with a supervisor" when it was queued.
import type { AnswerPayload } from '../shared/contract.js';
import { CitationChip } from './CitationChip.js';

export function AnswerPanel({ answer }: { answer: AnswerPayload }) {
  if (answer.decision === 'queue') {
    return (
      <section className="answer queued" aria-live="polite">
        <p>
          <strong>Checking with a supervisor.</strong> No answer is shown until someone checks it against the plan record.
        </p>
        {answer.reasons.length > 0 && (
          <ul aria-label="Why it went to a supervisor">
            {answer.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </section>
    );
  }
  return (
    <section className="answer" aria-live="polite">
      <p>{answer.text}</p>
      <div aria-label="Sources">
        {answer.citations.map((c) => (
          <CitationChip key={`${c.recordId}|${c.field}`} citation={c} />
        ))}
      </div>
    </section>
  );
}
