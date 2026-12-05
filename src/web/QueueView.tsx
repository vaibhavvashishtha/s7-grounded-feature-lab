// The supervisor's view of answers waiting for approval. Approve only after checking a catalogue record.
import { useState } from 'react';
import type { QueueItem } from '../shared/contract.js';

type OnApprove = (id: string, reviewer: string, recordId: string) => void;

export function QueueView({ items, onApprove }: { items: QueueItem[]; onApprove?: OnApprove }) {
  if (items.length === 0) return <p>No answers waiting.</p>;
  return (
    <ul aria-label="Approval queue">
      {items.map((item) => (
        <QueueRow key={item.answer.id} item={item} onApprove={onApprove} />
      ))}
    </ul>
  );
}

function QueueRow({ item, onApprove }: { item: QueueItem; onApprove?: OnApprove }) {
  const [reviewer, setReviewer] = useState('');
  const [recordId, setRecordId] = useState(item.answer.citations[0]?.recordId ?? '');
  const { answer } = item;
  return (
    <li>
      <p><strong>{answer.question}</strong></p>
      <p>Draft: {answer.text || '(hidden from the agent)'} · confidence {answer.confidence.toFixed(2)}</p>
      <ul aria-label="Why it was queued">
        {answer.reasons.map((r) => <li key={r}>{r}</li>)}
      </ul>
      <p>Status: {item.status}</p>
      {item.status === 'waiting' && onApprove && (
        <form onSubmit={(e) => { e.preventDefault(); onApprove(answer.id, reviewer, recordId); }}>
          <input aria-label="Your name" value={reviewer} onChange={(e) => setReviewer(e.target.value)} required />
          <input aria-label="Record you checked" value={recordId} onChange={(e) => setRecordId(e.target.value)} required />
          <button type="submit">Approve after checking the record</button>
        </form>
      )}
    </li>
  );
}
