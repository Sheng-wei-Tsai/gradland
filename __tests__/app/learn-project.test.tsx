import { statSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SKILL_PATHS } from '@/lib/skill-paths';
import { labs } from '@/lib/learn-labs';
import { guides } from '@/lib/learn-hiring';
import Project from '@/app/learn/[path]/Project';
import Practice from '@/app/learn/[path]/Practice';

it.each(SKILL_PATHS)('links every $id milestone to an existing phase with working media and feedback', path => {
  const role = path.id.replace(/^junior-/, '');
  const phaseIds = path.phases.map(phase => phase.id);
  const { container } = render(<Project role={role} phaseIds={phaseIds} />);
  const video = container.querySelector('video')!;
  for (const attr of ['src', 'poster']) {
    expect(statSync('public' + video.getAttribute(attr)).size).toBeGreaterThan(1024);
  }
  expect(container.querySelector('details p')?.textContent?.length).toBeGreaterThan(90);
  expect(guides[role].evidence.length).toBeGreaterThanOrEqual(2);
  expect(labs[role]).toHaveLength(phaseIds.length);
  labs[role].forEach((lab, i) => {
    expect(screen.getByRole('link', { name: new RegExp(lab.title) })).toHaveAttribute('href', '#' + phaseIds[i]);
    const practice = render(<Practice lab={lab} />);
    fireEvent.click(screen.getByText(lab.choices[(lab.correct + 1) % lab.choices.length]));
    expect(screen.getByRole('status')).toHaveTextContent('Try again.');
    fireEvent.click(screen.getByText(lab.choices[lab.correct]));
    expect(screen.getByRole('status')).toHaveTextContent('Correct.');
    expect(screen.getByRole('status')).toHaveTextContent(lab.explanation);
    practice.unmount();
  });
});
