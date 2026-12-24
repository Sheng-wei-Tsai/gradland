import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import SectionIntro from '@/components/SectionIntro';
import { longDate } from '@/lib/au-facts';
import { COMPANIES } from '../data';

export function generateStaticParams() {
  return COMPANIES.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const company = COMPANIES.find(c => c.slug === slug);
  if (!company) return {};
  return pageMetadata({
    title: `${company.name} — AU Company Guide`,
    description: `Gradland’s guide to ${company.name} in Australia for IT job seekers: roles, interviews and career notes to check before you apply.`,
    path: `/au-insights/companies/${slug}`,
  });
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = COMPANIES.find(c => c.slug === slug);
  if (!company) notFound();

  return (
    <div className="guide-page insights-page">
      <SectionIntro title={company.name} scene="sail">
        {company.sourceLabel} · Checked {longDate(company.verifiedAt)}
      </SectionIntro>
      <div className="insights-sections">
        <section>
          <h2>Before you apply</h2>
          <p>{company.timing}</p>
          <p><strong>Work rights</strong> · {company.workRights}</p>
          <p className="insights-limit">
            These notes cover the linked page only. Ask about your visa and its expiry date for the specific job.
            Permission to work and employer sponsorship are separate questions.
          </p>
          {company.httpStatus === 403 && <p>Direct check blocked (403). We reviewed the indexed employer page.</p>}
          <p className="insights-source">
            Employer source · <a href={company.sourceUrl}>{company.name} — {company.sourceLabel}</a>
            {company.eligibilityUrl && <> · <a href={company.eligibilityUrl}>International student requirements</a></>}
          </p>
        </section>
        <section>
          <h2>Practise with a project</h2>
          <p>{company.practice}</p>
          <p className="insights-limit">This is a Gradland exercise. Actual interview questions vary.</p>
          <nav className="insights-next" aria-label="Prepare for this employer">
            <Link href="/interview-prep">Practise an interview</Link>
            <Link href={`/companies/${company.slug}/research`}>Generate an AI practice brief</Link>
            <Link href="/au-insights/grad-programs">Compare graduate programs</Link>
            <Link href="/au-insights">Australian IT market</Link>
          </nav>
        </section>
      </div>
    </div>
  );
}
