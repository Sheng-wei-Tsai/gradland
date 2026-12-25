import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import AIEngineerShell from '@/app/learn/ai-engineer/AIEngineerShell';

vi.mock('@/components/terminal/AIEngineerTerminal', () => ({ default: () => <div>Terminal mounted</div> }));
const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
beforeEach(() => localStorage.clear());

it('traces an answer back to the advert and saves completed labs separately from terminal missions', () => {
  localStorage.setItem('ai_engineer_lab_v1', 'preserved');
  const first = render(<AIEngineerShell />);
  expect(screen.getByText('5 days')).toBeVisible();
  click(/Question/);
  expect(screen.getByText(/How many days a week/)).toBeVisible();
  click(/Current advert/);
  expect(screen.getByText('2 days')).toBeVisible();
  click(/Next lab/);
  first.unmount();
  render(<AIEngineerShell />);
  expect(screen.getByText('1 / 3')).toBeVisible();
  expect(localStorage.getItem('ai_engineer_lab_v1')).toBe('preserved');
});

it('requires fresh approval after the user edits a draft', () => {
  render(<AIEngineerShell />);
  click(/Tool use/);
  click(/Approve draft/);
  click(/Change day/);
  click(/Simulate send/);
  expect(screen.getByText(/Blocked\. This draft/)).toBeVisible();
  expect(screen.queryByText(/Next lab/)).toBeNull();
  click(/Approve draft/);
  click(/Simulate send/);
  expect(screen.getByText(/Simulated reply sent for Friday/)).toBeVisible();
  click(/Reset/);
  expect(screen.queryByText(/Next lab/)).toBeNull();
});

it('rejects thresholds that admit a mistake or publish too few answers', () => {
  render(<AIEngineerShell />);
  click(/Evaluation/);
  const slider = screen.getByRole('slider');
  for (const value of [78, 88, 100, 0]) {
    fireEvent.change(slider,{target:{value}});
    expect(screen.queryByText('Finish lab')).toBeNull();
  }
  fireEvent.change(slider,{target:{value:87}});
  expect(screen.getByText(/2 correct · 0 incorrect · 4 for review/)).toBeVisible();
  click(/Finish lab/);
  expect(screen.getByText('1 / 3')).toBeVisible();
});
