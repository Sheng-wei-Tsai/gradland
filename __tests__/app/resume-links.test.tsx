import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import manifest from '@/app/manifest';
import ResumePage from '@/app/resume/page';

describe('resume analyser links', () => {
  it('the app shortcut "Resume analyser" opens the analyser, not the owner CV', () => {
    const shortcut = manifest().shortcuts?.find(s => s.name === 'Resume analyser');
    expect(shortcut?.url).toBe('/dashboard/resume-analyser');
  });
});

describe('/resume job match widget', () => {
  // The widget scores the owner's own CV (lib/resume-data.ts), not the visitor's.
  it("says it scores Henry's resume, not the visitor's", () => {
    render(<ResumePage />);
    expect(screen.queryByText(/scores your resume/i)).toBeNull();
    expect(screen.getByText(/scores Henry's resume/i)).toBeTruthy();
  });

  it('points visitors to the analyser for their own resume', () => {
    render(<ResumePage />);
    const link = screen.getAllByRole('link').find(a => a.getAttribute('href') === '/dashboard/resume-analyser');
    expect(link).toBeTruthy();
  });
});
