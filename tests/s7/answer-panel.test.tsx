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

describe('AnswerPanel, queued', () => {
  it('tells the agent why the answer went to a supervisor', () => {
    render(<AnswerPanel answer={{ ...base, decision: 'queue', reasons: ['Confidence 0.55 is below the threshold 0.70'] }} />);
    expect(screen.getByText(/below the threshold/)).toBeTruthy();
  });
});
