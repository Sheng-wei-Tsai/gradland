import { expect, it, vi } from 'vitest';
import { render, within } from '@testing-library/react';
import GradPrograms from '@/app/au-insights/grad-programs/GradPrograms';
import { GRAD_PROGRAMS, applicationTiming, workRightsNote } from '@/app/au-insights/data/grad-programs';

vi.mock('@/components/CompanyLogo', () => ({ default: () => null }));

// Offline checks pin the hosts and the observed block list. Recheck with GET
// when updating the directory. Do not infer vacancy status from HTTP status.
const hosts = new Map(Object.entries({
  atlassian: 'www.atlassian.com', canva: 'www.lifeatcanva.com', 'google-au': 'www.google.com',
  'amazon-aws': 'atoz.amazon', cba: 'www.commbank.com.au', accenture: 'www.accenture.com',
  'deloitte-digital': 'www.deloitte.com', 'ibm-au': 'www.ibm.com', optiver: 'www.optiver.com',
  tcs: 'www.tcs.com', westpac: 'www.westpac.com.au', anz: 'www.anz.com.au', nab: 'www.nab.com.au',
}));

it('lists all 13 reviewed employers with direct official URLs and visible checks', () => {
  const { container } = render(<GradPrograms />);
  const cards = container.querySelectorAll<HTMLElement>('.insights-programs > li');
  expect(cards).toHaveLength(13);
  expect(new Set(GRAD_PROGRAMS.map(entry => entry.slug))).toEqual(new Set(hosts.keys()));
  GRAD_PROGRAMS.forEach((entry, i) => {
    for (const url of [entry.sourceUrl, entry.eligibilityUrl]) {
      if (url === undefined) continue;
      const { origin, pathname } = new URL(url);
      expect(origin).toBe(`https://${hosts.get(entry.slug)}`);
      expect(pathname).not.toMatch(/^\/$|students-graduates|tcs-nqt|internships-for-students|404|error\.html/i);
      expect(cards[i].querySelector(`a[href="${url}"]`)).toBeTruthy();
    }
    expect(entry.verifiedAt).toBe('2026-12-24');
    expect(cards[i]).toHaveTextContent('24 December 2026');
    expect(cards[i]).toHaveTextContent(workRightsNote(entry));
    expect(cards[i]).toHaveTextContent(applicationTiming(entry));
    expect(applicationTiming(entry).startsWith('Estimated')).toBe(entry.applicationWindow.kind === 'typical');
    const blocked = ['canva', 'tcs'].includes(entry.slug);
    expect(entry.httpStatus).toBe(blocked ? 403 : 200);
    expect(!!within(cards[i]).queryByText(/blocked \(403\)/)).toBe(blocked);
  });
});

it('keeps work rights separate from visa subclasses and program dates separate from start dates', () => {
  const bySlug = (slug: string) => GRAD_PROGRAMS.find(entry => entry.slug === slug)!;
  for (const slug of ['anz', 'cba', 'nab', 'westpac']) {
    expect(workRightsNote(bySlug(slug))).toMatch(/Australian or New Zealand citizen, or Australian permanent resident/);
  }
  expect(applicationTiming(bySlug('nab'))).toContain('February to March 2027');
  expect(workRightsNote(bySlug('optiver'))).toMatch(/evidence of full working rights/);
  expect(GRAD_PROGRAMS.filter(entry => /485/.test(workRightsNote(entry))).map(entry => entry.slug)).toEqual(['deloitte-digital']);
  expect(bySlug('deloitte-digital').eligibilityUrl).toMatch(/how-we-hire/);
  expect(GRAD_PROGRAMS.filter(entry => !entry.workRights)).toHaveLength(7);
});
