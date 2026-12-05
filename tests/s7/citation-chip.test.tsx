// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CitationChip } from '../../src/web/CitationChip.js';

afterEach(cleanup);

describe('CitationChip', () => {
  it('shows record id, field and version inline', () => {
    render(<CitationChip citation={{ recordId: 'PLAN-POST-599', field: 'data.monthlyGB', version: 4, planName: 'Vyom Unlimited 5G' }} />);
    expect(screen.getByRole('note').textContent).toBe('PLAN-POST-599 · data.monthlyGB · v4');
  });
  it('warns when the cited record is not in the catalogue', () => {
    render(<CitationChip citation={{ recordId: 'PLAN-5G-MAX', field: 'data.perDayGB', version: null, planName: '(no such record)' }} />);
    expect(screen.getByRole('note').textContent).toMatch(/not in catalogue/);
  });
});
