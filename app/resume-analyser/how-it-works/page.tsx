import type { Metadata } from 'next';
import Link from 'next/link';
import { CHECK_RULES, type CheckAudience } from '@/lib/resume-checks';
import { CRITERIA, CHECKS_WEIGHT, INJECTION_CAP, RESUME_ANALYSER_MODEL } from '@/lib/resume-analyser';
import { RESUME_SOURCES, type ResumeSourceId } from '@/lib/resume-sources';

export const metadata: Metadata = {
  title: 'How the resume analyser works — Gradland',
  description:
    'Every check the Gradland resume analyser runs, the rubric Claude rates against, how the score is calculated, and the sources behind each rule.',
};

const card: React.CSSProperties = {
  background: 'var(--warm-white)',
  border: '1px solid var(--parchment)',
  borderRadius: '14px',
  padding: '1.2rem 1.4rem',
  marginBottom: '1rem',
};
const h2: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '1.35rem',
  fontWeight: 700,
  color: 'var(--brown-dark)',
  margin: '2.5rem 0 0.6rem',
};
const h3: React.CSSProperties = {
  fontFamily: "'Lora', serif",
  fontSize: '1.02rem',
  fontWeight: 700,
  color: 'var(--brown-dark)',
  margin: '0 0 0.4rem',
};
const p: React.CSSProperties = { color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, margin: '0 0 0.8rem' };
const small: React.CSSProperties = { color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.6, margin: 0 };
const list: React.CSSProperties = { ...p, paddingLeft: '1.2rem' };

function SourceLinks({ ids }: { ids: ResumeSourceId[] }) {
  if (!ids.length) return <span style={small}>Gradland rule — no outside source.</span>;
  return (
    <span style={small}>
      Source:{' '}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && '; '}
          <a href={`#source-${id}`} style={{ color: 'var(--terracotta)' }}>
            {RESUME_SOURCES[id].publisher}
          </a>
        </span>
      ))}
    </span>
  );
}

function ChecksFor({ audience }: { audience: CheckAudience }) {
  const rules = Object.entries(CHECK_RULES).filter(([, r]) => r.audience === audience);
  return (
    <>
      {rules.map(([id, r]) => (
        <div key={id} style={card} id={`check-${id}`}>
          <h3 style={h3}>{r.title}</h3>
          <p style={{ ...p, marginBottom: '0.4rem' }}>
            <strong style={{ color: 'var(--brown-dark)' }}>Rule: </strong>
            {r.rule}
          </p>
          <p style={{ ...p, marginBottom: '0.4rem' }}>
            <strong style={{ color: 'var(--brown-dark)' }}>Why: </strong>
            {r.basis}
          </p>
          <SourceLinks ids={r.sources} />
        </div>
      ))}
    </>
  );
}

const READERS: Array<{ who: string; looksAt: string[]; weCheck: string; sources: ResumeSourceId[] }> = [
  {
    who: 'Applicant tracking system (software)',
    looksAt: [
      'The text inside the PDF. A scanned or image-only resume reads as empty.',
      'Common section headings (Experience, Education, Skills), which it uses to sort your text into fields.',
      'Answers to screening questions in the application form, often including whether you have the right to work in Australia.',
    ],
    weCheck: 'Readable text, standard headings and text aimed at AI screeners.',
    sources: ['seekRightToWork'],
  },
  {
    who: 'Recruiter or hiring manager (a person)',
    looksAt: [
      'On a first skim: your name, current and previous job titles and employers, start and end dates, and education.',
      'Whether you can work in Australia, and how to contact you.',
      'Length: one to two pages is the norm for graduates.',
      'Details they are not allowed to base the decision on (age, sex, marital status, religion) should not be there at all.',
    ],
    weCheck:
      'Length, contact details, location, links, work rights, personal details, photo, dates, results with numbers, duty phrasing, skills backed by evidence, filler and spelling.',
    sources: ['ladders', 'seekFormat', 'ahrcRecruitment', 'qhrcAge'],
  },
  {
    who: 'AI screening tool',
    looksAt: [
      'Among Australian employers that use AI in hiring, screening and shortlisting is the most common use.',
      'Research with Australian recruiters found these tools can screen people out on things like employment gaps and can repeat past hiring bias.',
      'Vendors do not publish what their tools score, so nobody outside can say exactly what a given tool rewards.',
    ],
    weCheck:
      'We do not imitate any vendor’s tool. Claude rates the resume against a published rubric, and every rating has to quote your resume.',
    sources: ['ahriAi', 'sheard'],
  },
];

export default function HowItWorksPage() {
  const checkCount = Object.keys(CHECK_RULES).length;
  const atsCount = Object.values(CHECK_RULES).filter((r) => r.audience === 'ats').length;
  const keep = Math.round((1 - CHECKS_WEIGHT) * 100) / 100;

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '3rem 1.5rem 4rem' }}>
      <Link href="/dashboard/resume-analyser" style={{ fontSize: '0.85rem', color: 'var(--terracotta)', fontWeight: 600, textDecoration: 'none' }}>
        ← Resume analyser
      </Link>
      <h1
        style={{
          fontFamily: "'Lora', serif",
          fontSize: 'clamp(1.7rem, 4vw, 2.3rem)',
          fontWeight: 700,
          color: 'var(--brown-dark)',
          lineHeight: 1.15,
          margin: '1rem 0 0.7rem',
        }}
      >
        How the resume analyser works
      </h1>
      <p style={p}>
        The analyser does two different things. {checkCount} automatic checks, written in code, look for things that can be
        counted or matched: is there readable text, is there an email address, do the bullet points contain numbers. Then
        Claude, an AI model made by Anthropic, rates the content against five criteria. The score is calculated by our code
        from both halves; the AI never sets it. This page lists every rule, so you can check any result yourself.
      </p>

      <h2 style={h2}>What happens to your file</h2>
      <ol style={list}>
        <li>Our server reads the text out of your PDF and counts its pages and images.</li>
        <li>The {checkCount} automatic checks run on that text. If the PDF has no readable text, we stop here and say so, without sending it anywhere.</li>
        <li>
          The PDF and the check results are sent to Anthropic’s API, where {RESUME_ANALYSER_MODEL} rates the five criteria
          and quotes the lines each rating is based on.
        </li>
        <li>Our code looks for every quote in your resume’s text and marks any it cannot find, then calculates the score.</li>
        <li>We store the scores against your account. We do not store the PDF or its text.</li>
      </ol>

      <h2 style={h2}>Who reads your resume in Australia</h2>
      <p style={p}>
        An application can pass three readers before anyone calls you. They look for different things, so the analyser
        reports their checks separately.
      </p>
      {READERS.map((r) => (
        <div key={r.who} style={card}>
          <h3 style={h3}>{r.who}</h3>
          <ul style={{ ...list, marginBottom: '0.5rem' }}>
            {r.looksAt.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p style={{ ...p, marginBottom: '0.4rem' }}>
            <strong style={{ color: 'var(--brown-dark)' }}>What the analyser checks for this reader: </strong>
            {r.weCheck}
          </p>
          <SourceLinks ids={r.sources} />
        </div>
      ))}
      <p style={small}>
        How applicant tracking systems read resumes is reported by careers services and recruiters; the vendors do not
        document it. Treat those checks as good practice that costs nothing, not as a guarantee of how one system behaves.
      </p>

      <h2 style={h2}>The automatic checks</h2>
      <p style={p}>
        Each check passes, warns or fails, and shows the text from your resume it is based on. {atsCount} are about what
        software reads; the other {checkCount - atsCount} are about what a person notices first.
      </p>
      <h3 style={{ ...h3, margin: '1.2rem 0 0.6rem' }}>What an applicant tracking system reads</h3>
      <ChecksFor audience="ats" />
      <h3 style={{ ...h3, margin: '1.2rem 0 0.6rem' }}>What a recruiter checks first</h3>
      <ChecksFor audience="recruiter" />

      <h2 style={h2}>The rubric Claude rates against</h2>
      <p style={p}>
        Claude gives each criterion a rating from 0 to 3, using the descriptions below, and has to quote your resume for
        each one. Quotes we cannot find in your resume are marked as not found on your results.
      </p>
      {CRITERIA.map((c) => (
        <div key={c.id} style={card}>
          <h3 style={h3}>{c.label}</h3>
          <p style={{ ...p, marginBottom: '0.5rem' }}>{c.question}</p>
          <ol start={0} style={{ ...list, marginBottom: 0 }}>
            {c.anchors.map((a, i) => (
              <li key={i}>
                <strong style={{ color: 'var(--brown-dark)' }}>{i}:</strong> {a}
              </li>
            ))}
          </ol>
        </div>
      ))}

      <h2 style={h2}>How the score is calculated</h2>
      <div style={card}>
        <ul style={{ ...list, marginBottom: 0 }}>
          <li>
            <strong>Content score</strong> = the five ratings added up, out of 15, as a percentage.
          </li>
          <li>
            <strong>Checks score</strong> = the average of the automatic checks, counting a pass as 1, a warning as ½ and a
            fail as 0, as a percentage.
          </li>
          <li>
            <strong>Overall</strong> = content score × ({keep} + {CHECKS_WEIGHT} × checks score ÷ 100), rounded. A resume
            that passes every check keeps its full content score; one that fails every check keeps {keep * 100}% of it.
          </li>
          <li>If the resume contains instructions aimed at AI screeners, the overall score is capped at {INJECTION_CAP}.</li>
        </ul>
      </div>
      <div style={card}>
        <h3 style={h3}>Labels</h3>
        <p style={{ ...small, marginBottom: '0.6rem' }}>
          85 and above: Excellent · 70–84: Strong · 55–69: Good · 35–54: Needs Work · below 35: Major Revision Needed
        </p>
        <h3 style={h3}>Readiness</h3>
        <p style={small}>
          “Ready to apply now” needs 75 or more and no failed check. 55 or more: “1-2 quick fixes needed”. 35 or more:
          “Significant revision needed”. Below 35: “Complete rewrite recommended”.
        </p>
      </div>

      <h2 style={h2}>What it does not do</h2>
      <ul style={list}>
        <li>It does not compare your resume with a job ad. Tailor it to each ad yourself.</li>
        <li>
          The suggested roles and missing skills are Claude’s suggestions from your resume. They are not based on job-ad or
          salary data.
        </li>
        <li>
          The checks are simple rules. The spelling check knows a fixed list of US spellings, and the date check looks for
          month–year ranges, so an unusual layout can trip them. Every result shows the text it is based on, so you can tell.
        </li>
        <li>An AI rating can be wrong. Read the quote and the feedback, and ignore a rating that does not match your resume.</li>
        <li>No score tells you whether you will get an interview. Nobody outside an employer can measure that.</li>
      </ul>

      <h2 style={h2}>How we test it</h2>
      <p style={p}>
        We keep 12 sample resumes that each test something specific: a strong graduate resume, a scanned-style near-empty
        one, one with a date of birth and marital status, one in US spelling, one stuffed with keywords, one with hidden
        instructions for AI screeners, a four-page one and others. Automated tests check that every automatic check gives
        the expected result on them. The AI half is tested on the same resumes, three runs each, for valid output, a score
        in the expected range and quotes that appear in the resume.
      </p>

      <h2 style={h2} id="sources">
        Sources
      </h2>
      {Object.values(RESUME_SOURCES).map((s) => (
        <div key={s.id} style={card} id={`source-${s.id}`}>
          <h3 style={h3}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brown-dark)' }}>
              {s.title}
            </a>
          </h3>
          <p style={{ ...small, marginBottom: '0.4rem' }}>{s.publisher}</p>
          <p style={{ ...p, marginBottom: '0.4rem' }}>
            <strong style={{ color: 'var(--brown-dark)' }}>What we use it for: </strong>
            {s.usedFor}
          </p>
          <p style={small}>
            <strong>Caveat: </strong>
            {s.checked}
          </p>
        </div>
      ))}
    </div>
  );
}
