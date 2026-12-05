// The supervisor's view of answers waiting for approval. T-703 adds the approve action.
import type { QueueItem } from '../shared/contract.js';

export function QueueView({ items }: { items: QueueItem[]; onApprove?: (id: string, reviewer: string, recordId: string) => void }) {
  if (items.length === 0) return <p>No answers waiting.</p>;
  return (
    <ul aria-label="Approval queue">
      {items.map((item) => (
        <li key={item.answer.id}>
          <p>{item.answer.question}</p>
          <p>Status: {item.status}</p>
        </li>
      ))}
    </ul>
  );
}
