import { SKILL_CONTENT } from '@/lib/skill-content';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import Coach from '@/app/learn/[path]/Coach';
import { courseLessons } from '@/lib/learn/ai-course';
import { SKILL_PATHS } from '@/lib/skill-paths';

it('maps nine unique lessons to the sixth path in teaching order', () => {
  const path = SKILL_PATHS[5];
  expect(path.id).toBe('junior-ai-engineer');
  expect(path.phases.map(p => p.skills.length)).toEqual([3,3,3]);
  const ids = courseLessons.map(l => l.id);
  for (const id of ids) {
    expect(SKILL_CONTENT[id].topics.map(t => t.id)).toEqual(['trace', 'python', 'defend']);
    expect(SKILL_PATHS.slice(0,5).flatMap(p => p.phases.flatMap(ph => ph.skills.map(s => s.id)))).not.toContain(id);
  }
  expect(new Set(ids).size).toBe(9);
  expect(path.phases.flatMap(p => p.skills.map(s => s.id))).toEqual(ids);
});

it.each(courseLessons)('teaches $id through clues, alternatives and an independent retry', lesson => {
  const solve = vi.fn();
  const next = vi.fn();
  const {container} = render(<Coach lesson={lesson} onSolve={solve} next={next}/>);
  const click = (name:string) => fireEvent.click(screen.getByRole('button',{name}));
  const choices = container.querySelectorAll('.ai-choice');
  expect(container.textContent).not.toContain(lesson.hints[0]);
  click('Hint');
  expect(container.textContent).toContain(lesson.hints[0]);
  expect(container.textContent).not.toContain(lesson.hints[1]);
  click('Another hint');
  expect(container.textContent).toContain(lesson.hints[1]);
  choices.forEach((button,i) => {
    if (i === lesson.correct) return;
    fireEvent.click(button);
    expect(screen.getByRole('status').textContent).toContain(lesson.reasons[i]);
  });
  expect(container.querySelector('.ai-why')).toBeNull();
  click('See answer');
  expect(container.querySelector('.ai-why')?.textContent).toContain(lesson.choices[lesson.correct]);
  const compare = screen.getByRole('group',{name:'Compare outcomes'});
  const before = compare.textContent;
  fireEvent.click(container.querySelectorAll('section .lesson-actions button')[1]);
  expect(screen.getByRole('group',{name:'Compare outcomes'}).textContent).not.toBe(before);
  fireEvent.click(choices[lesson.correct]);
  expect(solve).not.toHaveBeenCalled();
  click('Try again');
  fireEvent.click(choices[lesson.correct]);
  expect(solve).toHaveBeenCalledOnce();
  click('Next decision →');
  expect(next).toHaveBeenCalledOnce();
});
