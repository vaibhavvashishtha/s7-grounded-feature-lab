// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { QueueItem } from '../../src/shared/contract.js';
import { QueueView } from '../../src/web/QueueView.js';

afterEach(cleanup);
const item: QueueItem = {
  status: 'waiting', queuedAt: '2026-12-07T10:00:00Z',
  answer: { id: 'q1', question: 'How much data on the 599 plan?', decision: 'queue', text: 'Prepaid 599 gives 2 GB a day.', confidence: 0.55, reasons: ['Confidence 0.55 is below the threshold 0.70'],
    citations: [{ recordId: 'PLAN-PRE-599', field: 'data.perDayGB', version: 2, planName: 'Prepaid 599' }] },
};

describe('QueueView', () => {
  it('shows why an answer was queued', () => {
    render(<QueueView items={[item]} onApprove={() => {}} />);
    expect(screen.getByText(/below the threshold/)).toBeTruthy();
  });
  it('approves with the reviewer and the record they checked', () => {
    const onApprove = vi.fn();
    render(<QueueView items={[item]} onApprove={onApprove} />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Kiran' } });
    fireEvent.click(screen.getByText('Approve after checking the record'));
    expect(onApprove).toHaveBeenCalledWith('q1', 'Kiran', 'PLAN-PRE-599');
  });
});
