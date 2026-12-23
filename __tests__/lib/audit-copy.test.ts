import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

function read(rel: string) {
  return readFileSync(join(process.cwd(), rel), 'utf8');
}

describe('audit copy regressions', () => {
  it('removes unsubstantiated interview and networking claims', () => {
    const interview = read('app/interview-prep/[role]/InterviewSession.tsx');
    expect(interview).not.toMatch(/top 10% of candidates/);
    expect(interview).not.toMatch(/likely to pass most interviews/);
    expect(interview).not.toMatch(/40–60 roles/);
    expect(interview).not.toMatch(/20–30% more applications/);
    expect(interview).not.toMatch(/about 30% of AU companies/);

    const networking = read('app/interview-prep/networking/page.tsx');
    expect(networking).not.toMatch(/highest-leverage/);
    expect(networking).not.toMatch(/removes friction for recruiters/);
    expect(networking).not.toMatch(/high acceptance rate/);
    expect(networking).not.toMatch(/worth more than 10 LinkedIn messages/);
    expect(networking).toMatch(/\/network/);
  });

  it('keeps directory grants off owner ids and undisclosed visas', () => {
    const sql = read('supabase/044_network_career_help.sql');
    expect(sql).toMatch(/public_visa_type/);
    expect(sql).toMatch(/revoke select \(user_id, visa_type\)/);
    expect(sql).not.toMatch(/grant select on public\.anonymous_profiles/);
    expect(sql).not.toMatch(/grant select on public\.network_success_stories to anon/);
  });

  it('removes resume shortlisting and ATS pass claims', () => {
    expect(read('app/dashboard/resume-analyser/ReportView.tsx')).not.toMatch(/affects getting shortlisted/);
    expect(read('app/api/resume-match/route.ts')).not.toMatch(/likely to pass ATS/);
  });

  it('rewrites the community network referral claim', () => {
    const spec = read('features/community-network.md');
    expect(spec).not.toMatch(/40–60%/);
    expect(spec).toMatch(/Internal moves and an external candidate being recommended are different events/);
  });

  it('keeps skill-path copy free of unsourced demand percentages named in the audit', () => {
    const paths = read('lib/skill-paths.ts');
    expect(paths).not.toMatch(/9 out of 10 frontend job listings/);
    expect(paths).not.toMatch(/listed in ~60% of React job postings/);
    expect(paths).not.toMatch(/sets you apart from 80%/);
    expect(paths).not.toMatch(/required in ~70% of full stack/);
    expect(paths).not.toMatch(/mentioned in 30% of full stack/);
    expect(paths).not.toMatch(/mentioned in 50% of backend job listings/);
  });
});
