import { expect, it } from 'vitest';
import { render } from '@testing-library/react';
import * as profiles from '@/app/au-insights/companies/data';
import CompanyPage from '@/app/au-insights/companies/[slug]/page';
import { GRAD_PROGRAMS, workRightsNote } from '@/app/au-insights/data/grad-programs';

it('keeps all 11 dated profiles without a ranking, salary bands or employer scores', async () => {
  expect(profiles).not.toHaveProperty('SPONSORSHIP_RANKINGS');
  expect(profiles.COMPANIES).toHaveLength(11);
  expect(new Set(profiles.COMPANIES.map(c => c.slug)).size).toBe(11);
  for (const company of profiles.COMPANIES) {
    const { slug, verifiedAt, sourceUrl, sourceLabel } = company;
    expect(verifiedAt).toBe('2026-12-24');
    expect(sourceLabel).toBeTruthy();
    expect(sourceUrl).toMatch(/^https:\/\//);
    expect(company).not.toHaveProperty('tier');
    expect(JSON.stringify(company)).not.toMatch(/glassdoor|compensation|sponsors482|\$\d|rating|tierLabel/i);
    const program = GRAD_PROGRAMS.find(entry => entry.slug === slug);
    if (program) expect(company.workRights).toBe(workRightsNote(program));
    else expect(sourceUrl).toBe('https://mitti.com/careers');
    const { container, unmount } = render(await CompanyPage({ params: Promise.resolve({ slug }) }));
    expect(container.querySelector(`a[href="${sourceUrl}"]`)).toBeTruthy();
    expect(container).toHaveTextContent('24 December 2026');
    expect(container).toHaveTextContent(company.practice);
    expect(container.textContent).not.toMatch(/Glassdoor|\/ 5|sponsorship ranking|\$\d/);
    unmount();
  }
});
