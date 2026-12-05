// Agent panel plus the supervisor's queue, one page for the lab.
import { useState } from 'react';
import type { AnswerPayload, QueueItem } from '../shared/contract.js';
import { AnswerPanel } from './AnswerPanel.js';
import { approve, askQuestion, fetchQueue } from './api.js';
import { QueueView } from './QueueView.js';

const today = () => new Date().toISOString().slice(0, 10);

export function App() {
  const [view, setView] = useState<'agent' | 'supervisor'>('agent');
  const [question, setQuestion] = useState('');
  const [callDate, setCallDate] = useState(today());
  const [answer, setAnswer] = useState<AnswerPayload | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [error, setError] = useState('');

  async function onAsk(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      setAnswer(await askQuestion(question, callDate));
    } catch (err) {
      setError(String(err));
    }
  }

  async function showQueue() {
    setView('supervisor');
    setQueue(await fetchQueue());
  }

  async function onApprove(id: string, reviewer: string, recordId: string) {
    try {
      await approve(id, reviewer, recordId);
      setQueue(await fetchQueue());
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <main>
      <h1>Vyom plan assistant</h1>
      <div className="tabs">
        <button aria-pressed={view === 'agent'} onClick={() => setView('agent')}>Agent</button>{' '}
        <button aria-pressed={view === 'supervisor'} onClick={showQueue}>Supervisor queue</button>
      </div>
      {view === 'agent' ? (
        <>
          <form onSubmit={onAsk}>
            <input type="text" aria-label="Customer question" value={question} onChange={(e) => setQuestion(e.target.value)} />
            <input type="date" aria-label="Call date" value={callDate} onChange={(e) => setCallDate(e.target.value)} />
            <button type="submit">Ask</button>
          </form>
          {answer && <AnswerPanel answer={answer} />}
        </>
      ) : (
        <QueueView items={queue} onApprove={onApprove} />
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
