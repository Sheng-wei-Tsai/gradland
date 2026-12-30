import { describe, it, expect } from 'vitest';
import {
  classifyLiveness, jobTokens, visibleText, closuresLookSane, mapWithConcurrency, workdayApiUrl, pickLinkCheckBatch, type LinkProbe,
} from '@/lib/jobs/liveness';
import { workdayJobUrl } from '../../scripts/sources/workday';

const GH = 'https://job-boards.greenhouse.io/canva/jobs/6123456';

function probe(p: Partial<LinkProbe>): LinkProbe {
  return { status: 200, url: GH, finalUrl: GH, body: '<html><body><h1>Software Engineer</h1><p>Apply now</p></body></html>', ...p };
}

describe('classifyLiveness', () => {
  it('treats a live ad as open', () => {
    expect(classifyLiveness(probe({}))).toBe('open');
  });

  it('treats 404 and 410 as closed', () => {
    expect(classifyLiveness(probe({ status: 404, body: '' }))).toBe('closed');
    expect(classifyLiveness(probe({ status: 410, body: '' }))).toBe('closed');
  });

  it('never treats blocks, rate limits, server errors or timeouts as closed', () => {
    for (const status of [401, 403, 429, 500, 502, 503]) {
      expect(classifyLiveness(probe({ status, body: '' }))).toBe('unknown');
    }
    expect(classifyLiveness(probe({ status: null, body: '' }))).toBe('unknown');
  });

  it('detects the Greenhouse ?error=true redirect', () => {
    expect(classifyLiveness(probe({ finalUrl: 'https://job-boards.greenhouse.io/canva?error=true' }))).toBe('closed');
  });

  it('detects a same-site redirect that drops the job id', () => {
    expect(classifyLiveness(probe({
      url: 'https://jobs.lever.co/atlassian/0f3c2a1e-1234-4abc-9def-1234567890ab',
      finalUrl: 'https://jobs.lever.co/atlassian',
    }))).toBe('closed');
  });

  it('ignores cross-site redirects (aggregator → employer site)', () => {
    expect(classifyLiveness(probe({
      url: 'https://www.adzuna.com.au/land/ad/4987654321?se=abc',
      finalUrl: 'https://careers.example.com.au/jobs/software-engineer',
    }))).toBe('open');
  });

  it('keeps same-site redirects that preserve the job id', () => {
    expect(classifyLiveness(probe({
      url: 'http://boards.greenhouse.io/canva/jobs/6123456',
      finalUrl: 'https://job-boards.greenhouse.io/canva/jobs/6123456?gh_src=1',
    }))).toBe('open');
  });

  it.each([
    'This job is no longer available.',
    'Sorry, this position has been filled.',
    'The job you are looking for is no longer open.',
    'Applications have closed for this role',
    'This posting could not be found',
    'This role has expired.',
    'This job is no longer accepting applications',
  ])('detects closed-ad copy: %s', text => {
    expect(classifyLiveness(probe({ body: `<main><p>${text}</p></main>` }))).toBe('closed');
  });

  it.each([
    'This position is no longer than 6 months with a view to extension.',
    'This role is closed to candidates without full Australian working rights.',
    'Our previous office is no longer used; we are hybrid from Sydney.',
  ])('does not mistake open-ad copy for a closure: %s', text => {
    expect(classifyLiveness(probe({ body: `<main><p>${text}</p></main>` }))).toBe('open');
  });

  it('ignores closed-ad phrases hidden inside scripts (SPA i18n bundles)', () => {
    const body = '<script>window.__i18n={"closed":"This job is no longer available"}</script><h1>Data Engineer</h1>';
    expect(classifyLiveness(probe({ body }))).toBe('open');
  });
});

describe('jobTokens', () => {
  it('extracts numeric ids, UUIDs and ATS requisition keys', () => {
    expect(jobTokens('https://x.wd3.myworkdayjobs.com/en-US/careers/job/Sydney/Engineer_JR123456')).toContain('jr123456');
    expect(jobTokens(GH)).toContain('6123456');
    expect(jobTokens('https://jobs.ashbyhq.com/acme/0F3C2A1E-1234-4ABC-9DEF-1234567890AB')).toContain('0f3c2a1e-1234-4abc-9def-1234567890ab');
  });

  it('returns nothing for invalid URLs or URLs without ids', () => {
    expect(jobTokens('not a url')).toEqual([]);
    expect(jobTokens('https://example.com/careers')).toEqual([]);
  });
});

describe('visibleText', () => {
  it('drops scripts, styles and tags', () => {
    expect(visibleText('<style>.a{}</style><p>Hello&nbsp;<b>World</b></p><script>x()</script>')).toBe(' hello world ');
  });
});

describe('visibleText with unusual end tags', () => {
  it('drops script text even when the end tag has spaces or attributes', () => {
    expect(visibleText('<p>Apply</p><script>"job has been closed"</script ><SCRIPT>expired</SCRIPT\n x="1"><p>now</p>').trim()).toBe('apply now');
  });
});

describe('closuresLookSane', () => {
  it('allows small samples and normal closure rates', () => {
    expect(closuresLookSane(10, 10)).toBe(true);
    expect(closuresLookSane(100, 30)).toBe(true);
  });
  it('refuses to trust a run where most links look closed', () => {
    expect(closuresLookSane(100, 51)).toBe(false);
  });
});

describe('mapWithConcurrency', () => {
  it('preserves order and respects the limit', async () => {
    let inFlight = 0, peak = 0;
    const out = await mapWithConcurrency([1, 2, 3, 4, 5, 6], 2, async n => {
      inFlight++; peak = Math.max(peak, inFlight);
      await new Promise(r => setTimeout(r, 5));
      inFlight--;
      return n * 2;
    });
    expect(out).toEqual([2, 4, 6, 8, 10, 12]);
    expect(peak).toBeLessThanOrEqual(2);
  });
});

describe('Workday links', () => {
  const T = { tenant: 'bigcommerce', wd: 'wd12', site: 'Commerce' };
  const PATH = '/job/Australia---Remote/Software-Engineer-II_JR102903';

  it('builds the public apply URL with the career-site segment (without it Workday 404s)', () => {
    expect(workdayJobUrl(T, PATH)).toBe('https://bigcommerce.wd12.myworkdayjobs.com/Commerce/job/Australia---Remote/Software-Engineer-II_JR102903');
  });

  it('maps a public posting URL to the JSON job endpoint', () => {
    const api = 'https://bigcommerce.wd12.myworkdayjobs.com/wday/cxs/bigcommerce/Commerce/job/Australia---Remote/Software-Engineer-II_JR102903';
    expect(workdayApiUrl(workdayJobUrl(T, PATH))).toBe(api);
    expect(workdayApiUrl('https://bigcommerce.wd12.myworkdayjobs.com/en-US/Commerce/job/Australia---Remote/Software-Engineer-II_JR102903')).toBe(api);
  });

  it('ignores non-Workday URLs and board pages', () => {
    expect(workdayApiUrl(GH)).toBeNull();
    expect(workdayApiUrl('https://bigcommerce.wd12.myworkdayjobs.com/Commerce')).toBeNull();
    expect(workdayApiUrl('https://evil.example.com/myworkdayjobs.com/Commerce/job/x')).toBeNull();
  });
});

describe('pickLinkCheckBatch', () => {
  const rows = Array.from({ length: 2200 }, (_, i) => ({ id: `job-${(i * 7919).toString(16)}` }));

  it('checks everything when it fits in the limit', () => {
    expect(pickLinkCheckBatch(rows.slice(0, 800), 800, new Date()).batch).toHaveLength(800);
  });

  it('reaches every row once across consecutive scheduled runs, even when they start late', () => {
    const seen: string[] = [];
    for (const start of ['2026-12-18T20:00:00Z', '2026-12-19T13:30:00Z', '2026-12-19T20:05:00Z']) {
      const { batch, groups } = pickLinkCheckBatch(rows, 800, new Date(start));
      expect(groups).toBe(3);
      expect(batch.length).toBeLessThan(1000);
      seen.push(...batch.map(r => r.id));
    }
    expect(seen).toHaveLength(rows.length);
    expect(new Set(seen).size).toBe(rows.length);
  });

  it('handles an empty backlog and a disabled check', () => {
    expect(pickLinkCheckBatch([], 800, new Date()).batch).toEqual([]);
    expect(pickLinkCheckBatch(rows, 0, new Date()).batch).toEqual([]);
  });
});
