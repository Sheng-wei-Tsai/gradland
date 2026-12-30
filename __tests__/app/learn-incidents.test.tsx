import { expect, it, vi } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { incidentsByRole } from '@/lib/learn/incidents';
import IncidentLab from '@/app/learn/[path]/IncidentLab';
import { SKILL_PATHS } from '@/lib/skill-paths';

import PathTracker from '@/app/learn/[path]/PathTracker';
import { labs } from '@/lib/learn-labs';

vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/components/MermaidDiagram', () => ({ default: () => null }));

it.each([0,1,2])('opens linked phase %i with the right experiment', phase => {
  window.history.replaceState(null,'','#case-'+phase);
  const {container} = render(<PathTracker path={SKILL_PATHS[0]} milestones={labs.frontend}
    project={null} cases={incidentsByRole.frontend}/>);
  const panel = container.querySelector<HTMLDetailsElement>('#case-'+phase)!;
  expect(panel.open).toBe(true);
  expect(panel.querySelector('summary')).toHaveFocus();
  const ui = within(panel);
  for (const name of ['See answer','Choose a repair →','See answer','Test the fix →']) {
    fireEvent.click(ui.getByText(name,{selector:'button'}));
  }
  expect(ui.getByRole('slider')).toBeVisible();
  expect(!!panel.querySelector('.compare-run')).toBe(phase!==1);
  window.history.replaceState(null,'','#case-0');
  window.dispatchEvent(new Event('hashchange'));
  expect(container.querySelector('#case-0 summary')).toHaveFocus();
  window.history.replaceState(null,'','/');
});

it('serves distinct cases to each of all six paths in phase order', () => {
  expect(Object.keys(incidentsByRole)).toHaveLength(6);
  const titles = new Set<string>();
  for (const path of SKILL_PATHS) {
    const cases = incidentsByRole[path.id.replace(/^junior-/, '')]!;
    expect(cases.length).toBe(path.phases.length);
    for (const c of cases) titles.add(c.title);
  }
  expect(titles.size).toBe(18);
});

for (const [role, cases] of Object.entries(incidentsByRole)) {
  it.each(cases!)(role+' · $title', item => {
    const phase = cases!.indexOf(item);
    const { container } = render(<IncidentLab role={role} phase={phase} item={item} id="test-case" />);
    fireEvent.click(container.querySelector('summary')!);
    const ui = within(container);
    const click = (name:string) => fireEvent.click(ui.getByText(name,{selector:'button'}));
    expect(item.evidence.split('\n').length).toBeGreaterThan(2);
    expect(item.patch.split('\n').length).toBeGreaterThan(2);
    expect(container.querySelector('.lesson-track')).toBeNull();
    if (item.outcome) expect(container.textContent).not.toContain(item.outcome);
    for (const step of [item.diagnose,item.repair]) {
      expect(new Set(step.choices).size).toBe(3);
      expect(new Set(step.reasons).size).toBe(3);
      expect(step.explanation.length).toBeGreaterThan(120);
      expect(container.textContent).not.toContain(step.explanation);
      click('Hint');
      expect(container.textContent).toContain(step.hints[0]);
      ui.getByText('Another hint').focus();
      click('Another hint');
      expect(document.activeElement).toHaveTextContent('Both hints open');
      expect(container.textContent).toContain(step.hints[1]);
      const buttons = container.querySelectorAll('.ai-choice');
      buttons.forEach((b,i) => {
        fireEvent.click(b);
        expect(container.querySelector('[role=status]')!.textContent).toContain(step.reasons[i]);
      });
      click('Try again');
      click('See answer');
      expect(container.textContent).toContain(step.explanation);
      click('Try again');
      fireEvent.click(buttons[step.correct]);
      click(step===item.diagnose ? 'Choose a repair →' : 'Test the fix →');
    }
    expect(container.textContent).toContain(item.verify);
    expect(container.textContent).not.toContain(item.rubric);
    for (const [i,b] of container.querySelectorAll('.lesson-track button').entries()) {
      fireEvent.click(b);
      expect(container.textContent).toContain(item.trace[i]);
    }
    if (item.outcome) expect(container.textContent).toContain(item.outcome);
    {
      const slider = ui.getByRole('slider') as HTMLInputElement;
      const initial = container.querySelector('output')!.textContent;
      if (phase!==1 && !item.aiLab) {
        const presets = container.querySelectorAll('.compare-presets button');
        expect(presets).toHaveLength(3);
        for (const button of presets) {
          fireEvent.click(button);
          expect(button).toHaveAttribute('aria-pressed','true');
        }
        click('Reset experiment');
        expect(container.querySelector('output')!.textContent).toBe(initial);
      }
      fireEvent.change(slider,{target:{value:slider.value===slider.min ? slider.max : slider.min}});
      expect(container.querySelector('output')!.textContent).not.toBe(initial);
      if (phase===1 && role==='frontend') {
        fireEvent.change(slider,{target:{value:'199'}});
        expect(container.querySelector('output')!.textContent).toContain('1 ms before switch');
        fireEvent.change(slider,{target:{value:'200'}});
        expect(container.querySelector('output')!.textContent).toContain('At switch → City changed');
      }
      if (phase===1 && role==='backend') {
        expect(container.querySelector('output')!.textContent).toContain('1 seat → Final 8/8');
        fireEvent.change(slider,{target:{value:'3'}});
        expect(container.querySelector('output')!.textContent).toContain('Final 7/8');
      }
    }
    const notes = ui.getByRole('textbox');
    fireEvent.change(notes,{target:{value:'Use the smallest counterexample.'}});
    click('Compare my reasoning');
    expect(container.textContent).toContain(item.rubric);
    click('← Review repair');
    expect(container.textContent).toContain(item.repair.explanation);
    click('← Review diagnose');
    expect(container.textContent).toContain(item.diagnose.explanation);
    click('Choose a repair →');
    click('Test the fix →');
    expect(ui.getByRole('textbox')).toHaveValue('Use the smallest counterexample.');
  });
}
