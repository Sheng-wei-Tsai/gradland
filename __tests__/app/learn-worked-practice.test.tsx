import { labs } from '@/lib/learn-labs';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import PathTracker from '@/app/learn/[path]/PathTracker';
import { SKILL_PATHS } from '@/lib/skill-paths';
import { SKILL_CONTENT } from '@/lib/skill-content';

vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/components/MermaidDiagram', () => ({ default: () => null }));

it.each(SKILL_PATHS.filter(path => path.id !== 'junior-ai-engineer'))('wraps long worked examples on $id when signed out', path => {
  const { container } = render(<PathTracker path={path} project={null} milestones={labs[path.id.replace(/^junior-/, '')]} />);
  const skills = path.phases.flatMap(phase => phase.skills).filter(skill =>
    SKILL_CONTENT[skill.id]?.topics.some(topic => topic.id === 'worked-practice'));
  expect(skills.length).toBeGreaterThanOrEqual(3);
  for (const skill of skills) {
    fireEvent.click(screen.getByText(skill.name, { selector: '.learn-phase span' }));
    const lab = container.querySelector<HTMLElement>('.worked-lab')!;
    const ui = within(lab);
    const choices = lab.querySelectorAll('.lesson-actions button[aria-pressed]');
    expect(choices).toHaveLength(2);
    fireEvent.click(ui.getByText('Hint'));
    expect(lab.querySelector('.ai-hint')?.textContent?.length).toBeGreaterThan(25);
    fireEvent.click(ui.getByText('See answer'));
    expect(ui.getByText('What goes wrong with the other option?')).toBeVisible();
    fireEvent.click(ui.getByText('Try again'));
    const outcomes = Array.from(choices, button => {
      fireEvent.click(button);
      return ui.getByRole('status').textContent;
    });
    expect(outcomes.filter(message => message?.includes('That works.'))).toHaveLength(1);
    expect(outcomes.filter(message => message?.includes('Try again.'))).toHaveLength(1);
    fireEvent.click(ui.getByText('Walk through the solution'));
    expect(ui.getByText('Portfolio artefact')).toBeVisible();
    expect(lab.querySelectorAll('pre')).toHaveLength(3);
  }
});
