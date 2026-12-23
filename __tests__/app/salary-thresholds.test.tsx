import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AUInsightsPage from '@/app/au-insights/page';
import { metadata } from '@/app/au-insights/salary-checker/layout';
import { CSIT, SSIT, audLabel } from '@/lib/au-facts';
import { SALARIES_BY_ROLE } from '@/app/au-insights/data/job-market';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams({ tab: 'salary' }) }));

it('shows the sourced visa thresholds before the rough guide', () => {
  render(<AUInsightsPage />);
  expect(screen.getByText(audLabel(CSIT))).toBeVisible();
  expect(screen.getByText(audLabel(SSIT))).toBeVisible();
  expect(screen.getByRole('link', { name: 'Home Affairs salary requirements' })).toHaveAttribute('href', CSIT.source);
  const heading = screen.getByRole('heading', { name: /Minimum salaries for 482/ });
  const caveat = screen.getByText(/not been able to trace every figure/);
  expect(heading.compareDocumentPosition(caveat) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it('does not call the rough bands published, or keep growth figures without a source', () => {
  expect(metadata.description).toMatch(/rough/);
  for (const row of SALARIES_BY_ROLE) expect(row).not.toHaveProperty('growth');
});
