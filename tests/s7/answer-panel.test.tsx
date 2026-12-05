// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { AnswerPayload } from '../../src/shared/contract.js';
import { AnswerPanel } from '../../src/web/AnswerPanel.js';

afterEach(cleanup);
const base: AnswerPayload = { id: 'a', question: 'q', decision: 'display', text: 'Vyom Unlimited 5G gives 75 GB a month.', confidence: 0.9, reasons: [], citations: [] };

describe('AnswerPanel', () => {
  it('shows the answer text when the decision is display', () => {
    render(<AnswerPanel answer={base} />);
    expect(screen.getByText(/75 GB a month/)).toBeTruthy();
  });
  it('shows no answer text when the answer was queued', () => {
    render(<AnswerPanel answer={{ ...base, decision: 'queue' }} />);
    expect(screen.queryByText(/75 GB a month/)).toBeNull();
    expect(screen.getByText(/Checking with a supervisor/)).toBeTruthy();
  });
});
