import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import InterviewPrepClient from '@/app/interview-prep/InterviewPrepClient';
import { PostInterviewToolkit } from '@/app/interview-prep/[role]/InterviewSession';
import LearnPageClient from '@/app/learn/LearnPageClient';
import { getLevelFromXp, INTERVIEW_ROLES } from '@/lib/interview-roles';
import { SKILL_PATHS } from '@/lib/skill-paths';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));

it('makes each role directly actionable and keeps company links outside the role link', () => {
  const { container } = render(<InterviewPrepClient />);
  for (const role of INTERVIEW_ROLES) {
    const link = container.querySelector(`a[href="/interview-prep/${role.id}"]`)!;
    expect(link).toHaveTextContent(role.title);
    expect(link.closest('article')?.querySelector('details a[href^="https://"]')).toBeTruthy();
    expect(role).not.toHaveProperty('demand');
    expect(role).not.toHaveProperty('salaryRange');
  }
  expect(container.querySelector('a a')).toBeNull();
  expect(container.textContent).not.toMatch(/\bXP\b|unlock|very high demand|Interview Ready/i);
});

it('offers the five skill paths before optional tools and saves the selected path', () => {
  const { container } = render(<LearnPageClient paths={SKILL_PATHS} />);
  expect(screen.getAllByRole('button')).toHaveLength(5);
  for (const path of SKILL_PATHS) {
    expect(path).not.toHaveProperty('avgSalary');
    expect(path).not.toHaveProperty('demand');
    expect(screen.getByText(path.title).closest('button')).toHaveTextContent(`${path.phases.flatMap(p => p.skills).length} skills`);
  }
  expect(container.querySelector('a a, button a, a button')).toBeNull();
  expect(screen.getByText('More study tools').closest('details')).not.toHaveAttribute('open');
  fireEvent.click(screen.getByText(SKILL_PATHS[0].title));
  expect(push).toHaveBeenCalledWith(`/learn/${SKILL_PATHS[0].id}`);
  expect(JSON.parse(localStorage.getItem('techpath_enrolled_paths')!)).toEqual([SKILL_PATHS[0].id]);
});

it('keeps the saved role actionable and all six tools reachable from the disclosure', () => {
  const saved = SKILL_PATHS[1];
  localStorage.setItem('techpath_enrolled_paths', JSON.stringify([saved.id]));
  render(<LearnPageClient paths={SKILL_PATHS} />);
  const resume = screen.getByRole('button', { name: /Continue/i });
  expect(resume).toHaveTextContent(saved.title);
  expect(resume).toHaveTextContent(saved.timeline);
  expect(screen.getByRole('link', { name: /Practise an interview/i })).toHaveAttribute('href', '/interview-prep');

  const disclosure = screen.getByText('More study tools').closest('details')!;
  const summary = disclosure.querySelector('summary')!;
  disclosure.scrollIntoView = vi.fn();
  // Do not add a fragment to the history before visiting a course. Back must restore the index.
  expect(fireEvent.click(screen.getByRole('link', { name: 'Study tools' }))).toBe(false);
  expect(disclosure.scrollIntoView).toHaveBeenCalled();
  expect(summary).toHaveFocus();
  expect(disclosure).toHaveAttribute('open');
  const destinations = within(disclosure).getAllByRole('link').map(link => link.getAttribute('href'));
  expect(destinations.sort()).toEqual([
    '/learn/ai-engineer', '/learn/claude-code', '/learn/claude-lab',
    '/learn/diagrams', '/learn/github', '/learn/youtube',
  ]);
  fireEvent.click(summary);
  expect(disclosure).not.toHaveAttribute('open');
  fireEvent.click(resume);
  expect(push).toHaveBeenLastCalledWith(`/learn/${saved.id}`);
  expect(JSON.parse(localStorage.getItem('techpath_enrolled_paths')!)).toEqual([saved.id]);
});

it('counts only current checklist items and keeps reading-only paths out of progress totals', async () => {
  localStorage.setItem('skill_topics_checked', JSON.stringify({
    'junior-frontend:html-basics:document-structure': true,
    'junior-frontend:html-basics:retired-topic': true,
    'junior-data-engineer:old-skill:retired-topic': true,
  }));
  render(<LearnPageClient paths={SKILL_PATHS} />);
  const frontend = screen.getByRole('button', { name: /Junior Frontend Developer/ });
  expect(await within(frontend).findByText(/1 of \d+ checklist items done/)).toBeVisible();
  for (const name of [/Junior Data Engineer/, /Junior DevOps/]) {
    const path = screen.getByRole('button', { name });
    expect(path).toHaveTextContent(/\d+ reading topics/);
    expect(path).not.toHaveTextContent('checklist items done');
  }
});

it('reports inaccessible progress without blocking the path', async () => {
  localStorage.setItem('skill_topics_checked', 'invalid');
  render(<LearnPageClient paths={[SKILL_PATHS[0]]} />);
  expect(await screen.findByText(/Progress unavailable/)).toBeVisible();
  expect(screen.getByRole('button', { name: /Start/ })).toBeEnabled();
});

it('reports the practice denominator, excluding missing scores and retaining genuine zeroes', () => {
  const { container } = render(<PostInterviewToolkit role={INTERVIEW_ROLES[0]} sessionXp={120}
    levelInfo={getLevelFromXp(7000)} onPracticeAgain={vi.fn()}
    questionScores={[{ text: 'First', score: 90 }, { text: 'Second', score: null }, { text: 'Third', score: 0 }]} />);
  expect(screen.getByText('45')).toBeVisible();
  expect(screen.getByText('2/3')).toBeVisible();
  expect(screen.getByText('Unscored')).toBeVisible();
  expect(container.textContent).not.toMatch(/\bXP\b|Interview Ready/);
});

it('keeps hardcoded colour values out of preparation views and role data', () => {
  for (const path of ['app/learn/LearnPageClient.tsx', 'app/interview-prep/InterviewPrepClient.tsx',
    'app/interview-prep/[role]/InterviewSession.tsx', 'lib/interview-roles.ts', 'lib/skill-paths.ts']) {
    expect(readFileSync(path, 'utf8')).not.toMatch(/#[a-f0-9]{3,8}\b|rgba?\(/i);
  }
});

it('does not teach invented employer interview schedules or present the coach as a former employee', () => {
  const copy = ['lib/interview-roles.ts', 'app/interview-prep/[role]/InterviewSession.tsx', 'app/api/interview/mentor/route.ts']
    .map(path => readFileSync(path, 'utf8')).join('\n');
  expect(copy).not.toMatch(/ex-Atlassian|COMPANY_INTEL|insider tip|interviewLength|interviews follow this process/i);
  expect(copy).toContain('AI practice coach');
});
