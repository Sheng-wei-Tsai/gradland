import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import AIExperiment from '@/app/learn/[path]/AIExperiment';

const move = (value:number) => fireEvent.change(screen.getByRole('slider'),{target:{value:String(value)}});

it('keeps the unseen sample fixed while the apparent accuracy rises', () => {
  render(<AIExperiment lab="split"/>);
  expect(screen.getByText(/9\/10 correct/)).toHaveTextContent('90.0%');
  move(0);
  expect(screen.getByText(/3\/4 correct/)).toHaveTextContent('75.0%');
  move(2);
  expect(screen.getByText(/5\/6 correct/)).toHaveTextContent('83.3%');
  expect(screen.getByText(/New jobs alone/)).toHaveTextContent('1 missed');
});

it('skips oversized chunks, filters before packing, and cites only when D fits', () => {
  const {container} = render(<AIExperiment lab="retrieval"/>);
  const [all,current] = container.querySelectorAll('.audit-pack');
  for (const [n,expected,answer] of [
    [100,'E',false],[109,'E',false],[110,'D',true],[139,'D',true],
    [140,'C',false],[230,'C + E',false],[249,'C + E',false],
    [250,'C + D',true],[340,'C + D + E',true],
  ] as const) {
    move(n);
    expect(current).toHaveTextContent(expected+' ·');
    expect(current).toHaveTextContent(answer?'D supports 2 days':'No D → abstain');
  }
  for (const n of [289,290,299,300]) {
    move(n);
    expect(all.textContent?.includes('Conflicting policies')).toBe(n===290 || n===299);
    expect(current).not.toHaveTextContent('Conflicting policies');
  }
  fireEvent.click(screen.getByRole('button',{name:'250'}));
  expect(all).toHaveTextContent('A · 180/250 tokens');
  expect(all).toHaveTextContent('abstain');
  expect(current).toHaveTextContent('C + D · 250/250 tokens');
});

it('requires every release gate, including latency at the boundary', () => {
  render(<AIExperiment lab="release"/>);
  expect(screen.getByText('Hold the release')).toBeVisible();
  expect(screen.getByText(/Unsupported answers/)).toHaveTextContent('1/100 · Fail');
  expect(screen.getByText(/Missing-source subset/)).toHaveTextContent('1/8');
  fireEvent.click(screen.getByRole('button',{name:'Fix one unsupported answer'}));
  expect(screen.getByText(/Missing-source subset/)).toHaveTextContent('0/8');
  expect(screen.getByText(/Accuracy/)).toHaveTextContent('97/100');
  move(2000);
  expect(screen.getByText('Eligible for rollout')).toBeVisible();
  move(2050);
  expect(screen.getByText('Hold the release')).toBeVisible();
  fireEvent.click(screen.getByRole('button',{name:'Restore original answer'}));
  move(1000);
  expect(screen.getByText('Hold the release')).toBeVisible();
});

it('at 100 tokens only the contact fits and it cannot support an answer', () => {
  const {container} = render(<AIExperiment lab="retrieval"/>);
  move(100);
  for (const row of container.querySelectorAll('.audit-pack')) {
    expect(row).toHaveTextContent('E · 90/100 tokens · 10 free');
    expect(row).toHaveTextContent('No D → abstain');
  }
});
