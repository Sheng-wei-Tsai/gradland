import { Metadata } from 'next';
import Link from 'next/link';
import NetworkingClient from './NetworkingClient';
import AuTechLandscape from '@/components/AuTechLandscape';


export const metadata: Metadata = {
  title:       'Networking Hub — Australian IT Career Guide | Gradland',
  description: 'LinkedIn templates, GitHub portfolio checklist, AU tech meetup map, and a 30-day networking action plan for international IT graduates in Australia.',
  alternates:  { canonical: 'https://gradland.au/interview-prep/networking' },
};

export default function NetworkingPage() {
  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '0 1.5rem' }}>
      {/* Header */}
      <section style={{ paddingTop: '4.5rem', paddingBottom: '2.5rem' }}>
        <Link href="/interview-prep" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginBottom: '1.2rem' }}>
          ← Interview Prep
        </Link>
        <h1 style={{ fontFamily: "'Lora', serif", fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: 700, color: 'var(--brown-dark)', lineHeight: 1.15, marginBottom: '0.75rem' }}>
          🤝 Networking Hub
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '56ch' }}>
          Through alumni, events or peers, you can ask about the work and application conditions a job ad does not spell out. You can still apply if nobody replies.
        </p>
        <p style={{ marginTop: '0.9rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link href="/network">Open career help</Link>
          <Link href="/jobs">Browse jobs</Link>
          <Link href="/au-insights">AU insights</Link>
        </p>
      </section>

      {/* Sections */}
      <div style={{ paddingBottom: '6rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        {/* 1. LinkedIn */}
        <details open style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', overflow: 'hidden' }}>
          <summary style={{ padding: '1.1rem 1.4rem', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none', fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
            <span style={{ fontSize: '1.4rem' }}>💼</span>
            <span style={{ flex: 1 }}>LinkedIn Optimisation for AU Market</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>▾</span>
          </summary>
          <div style={{ padding: '0 1.4rem 1.4rem', borderTop: '1px solid var(--parchment)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', paddingTop: '1.1rem' }}>

              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Headline templates</p>
                {[
                  'Junior Full Stack Developer | React · Node.js · AWS | Open to AU opportunities',
                  'Software Engineer Graduate | University of Melbourne | Seeking 2026 grad roles in Sydney',
                  'Data Engineer | Python · dbt · BigQuery | 485 Visa — Full work rights',
                ].map((t, i) => (
                  <div key={i} style={{ background: 'var(--cream)', borderRadius: '8px', padding: '0.6rem 0.85rem', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                    "{t}"
                  </div>
                ))}
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Visa details are optional. Share them only if you want them public.</p>
              </div>

              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>AU-specific profile checklist</p>
                {[
                  'Location set to your AU city (not your home country)',
                  '"Open to work" badge is optional — use it only if you want recruiters to see it',
                  'About section can mention work rights if you choose to make that public',
                  'At least 3 project descriptions with measurable outcomes (not just responsibilities)',
                  'Education section includes your AU institution prominently',
                  'Skills section includes AU-relevant certifications (AWS, Azure, Google Cloud)',
                  'Recommendations from professors, classmates, or part-time supervisors',
                  'Profile photo — 400x400px, plain background, approachable expression',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--jade)', fontSize: '0.85rem', marginTop: '0.1rem', flexShrink: 0 }}>☐</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>

              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Cold outreach templates</p>
                <div style={{ background: 'var(--cream)', borderRadius: '10px', padding: '1rem', marginBottom: '0.75rem' }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>TO A RECRUITER</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.65, fontStyle: 'italic' }}>
                    "Hi [Name], I saw the [role] opening at [Company]. I built [project] using [technology]. Could you tell me what a junior developer would work on in the first month?"
                  </p>
                </div>
                <div style={{ background: 'var(--cream)', borderRadius: '10px', padding: '1rem' }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>TO A DEVELOPER YOU ADMIRE</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.65, fontStyle: 'italic' }}>
                    "Hi [Name], I read your post about [specific thing they shared] and it really clicked for me — I've been working through a similar problem. I'm an international grad building my career in AU [stack/role]. Would you be open to a 20-minute coffee chat? I'd love to hear about your path at [Company]. No agenda beyond learning from someone doing work I admire."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </details>

        {/* 2. GitHub */}
        <details style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', overflow: 'hidden' }}>
          <summary style={{ padding: '1.1rem 1.4rem', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none', fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
            <span style={{ fontSize: '1.4rem' }}>🐙</span>
            <span style={{ flex: 1 }}>GitHub Portfolio Checklist</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>▾</span>
          </summary>
          <div style={{ padding: '0 1.4rem 1.4rem', borderTop: '1px solid var(--parchment)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '1.1rem', marginBottom: '1rem' }}>
              Pin 2–3 repos, make them immediately readable, and keep recent activity if you want a reviewer to see current work.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Profile page</p>
                {[
                  'Profile README with 3-line bio, tech stack icons, and contact links',
                  '2–3 pinned repos — your best work, not your oldest',
                  'Contribution graph has activity in the last 30 days',
                  'Clear display name and location set to your AU city',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem' }}>
                    <span style={{ color: 'var(--jade)', fontSize: '0.85rem', flexShrink: 0 }}>☐</span>
                    <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
              <div>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--terracotta)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Each pinned repo</p>
                {[
                  'README with what it does, why you built it, and how to run it',
                  'Screenshot or GIF of the UI / output if applicable',
                  'Tech stack badge list at the top',
                  'Clear, descriptive commit messages (not "fix" or "update")',
                  'Live demo link if deployed (Vercel, Render, fly.io)',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem' }}>
                    <span style={{ color: 'var(--jade)', fontSize: '0.85rem', flexShrink: 0 }}>☐</span>
                    <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: 'rgba(30,122,82,0.07)', border: '1px solid rgba(30,122,82,0.25)', borderRadius: '8px', padding: '0.75rem 1rem', marginTop: '1rem' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--jade)', lineHeight: 1.6 }}>
                <strong>A practical README:</strong> say what the project does, how to run it, and what you decided. A live link helps a reviewer try the work.
              </p>
            </div>
          </div>
        </details>

        {/* 3. AU Meetups */}
        <details style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', overflow: 'hidden' }}>
          <summary style={{ padding: '1.1rem 1.4rem', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none', fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
            <span style={{ fontSize: '1.4rem' }}>📍</span>
            <span style={{ flex: 1 }}>AU Tech Meetups</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>▾</span>
          </summary>
          <div style={{ padding: '0 1.4rem 1.4rem', borderTop: '1px solid var(--parchment)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '1.1rem', marginBottom: '1rem' }}>
              Check the event date with the organiser. Try starting a conversation about a talk or a project you have in common.
            </p>

            {[
              {
                city: 'Sydney',
                meetups: [
                  { name: 'Sydney JS', focus: 'JavaScript & frontend', url: 'https://www.meetup.com/sydneyjs/' },
                  { name: 'AWS Sydney User Group', focus: 'AWS & cloud', url: 'https://www.meetup.com/sydney-aws-user-group/' },
                  { name: 'Sydney Python', focus: 'Python & data', url: 'https://www.meetup.com/sydney-python-user-group/' },
                  { name: 'Data Engineering Sydney', focus: 'Data pipelines & platform', url: 'https://www.meetup.com/data-engineering-au/' },
                ],
              },
              {
                city: 'Melbourne',
                meetups: [
                  { name: 'MelbJS', focus: 'JavaScript', url: 'https://www.meetup.com/melbjs/' },
                  { name: 'Melbourne AWS User Group', focus: 'AWS & cloud', url: 'https://www.meetup.com/melbourne-aws-user-group/' },
                  { name: 'Melbourne Golang', focus: 'Go programming', url: 'https://www.meetup.com/golang-mel/' },
                  { name: 'MLOps Melbourne', focus: 'ML & data', url: 'https://www.meetup.com/mlops-melbourne/' },
                ],
              },
              {
                city: 'Brisbane',
                meetups: [
                  { name: 'BrisJS', focus: 'JavaScript & web', url: 'https://www.meetup.com/brisbane-js/' },
                  { name: 'Brisbane AWS User Group', focus: 'AWS & cloud', url: 'https://www.meetup.com/aws-user-group-brisbane/' },
                  { name: 'Brisbane Python', focus: 'Python', url: 'https://www.meetup.com/brisbane-python-user-group/' },
                ],
              },
              {
                city: 'Perth & Adelaide',
                meetups: [
                  { name: 'PerthWeb', focus: 'Web dev, Perth', url: 'https://www.meetup.com/perthweb/' },
                  { name: 'AWS User Group Perth', focus: 'AWS, Perth', url: 'https://www.meetup.com/aws-user-group-perth/' },
                  { name: 'Adelaide .NET', focus: '.NET & enterprise, Adelaide', url: 'https://www.meetup.com/adelaidedotnet/' },
                ],
              },
            ].map(city => (
              <div key={city.city} style={{ marginBottom: '1.25rem' }}>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>{city.city}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {city.meetups.map(m => (
                    <a key={m.name} href={m.url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', background: 'var(--cream)', borderRadius: '8px', textDecoration: 'none' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--brown-dark)', flex: 1 }}>{m.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.focus}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--jade)' }}>→</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ background: 'rgba(200,138,20,0.07)', border: '1px solid rgba(200,138,20,0.2)', borderRadius: '8px', padding: '0.75rem 1rem' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--gold)', lineHeight: 1.6 }}>
                <strong>Meetup strategy:</strong> Don't pitch yourself. Ask questions, listen, and follow up on LinkedIn the same night while they remember you. One genuine connection beats 10 business cards.
              </p>
            </div>
          </div>
        </details>

        {/* 4. Workplace questions */}
        <details style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', overflow: 'hidden' }}>
          <summary style={{ padding: '1.1rem 1.4rem', cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem', userSelect: 'none', fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
            <span style={{ fontSize: '1.4rem' }}>🇦🇺</span>
            <span style={{ flex: 1 }}>Questions to ask an Australian software team</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>▾</span>
          </summary>
          <div style={{ padding: '0 1.4rem 1.4rem', borderTop: '1px solid var(--parchment)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '1.1rem', marginBottom: '1rem' }}>
              Teams differ. Choose a question about the work you would actually do, then compare the answer with your priorities.
            </p>
            {[
              { n: 1, title: 'Onboarding', body: 'What would I build in my first month, and who would review my first pull request?' },
              { n: 2, title: 'Working arrangements', body: 'When does the team work together in person? What would a typical week look like for a junior developer?' },
              { n: 3, title: 'Technical decisions', body: 'What did the team change after its last production incident?' },
              { n: 4, title: 'Work rights', body: 'Ask the recruiter which work rights are required for this role and whether the team considers applicants with time-limited work rights.' },
              { n: 5, title: 'Offer details', body: 'Ask for the base salary, superannuation, on-call expectations and notice terms in writing before deciding.' },
            ].map(item => (
              <div key={item.n} style={{ display: 'flex', gap: '1rem', marginBottom: '0.85rem', alignItems: 'flex-start' }}>
                <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(30,122,82,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color: 'var(--jade)', flexShrink: 0 }}>{item.n}</span>
                <div>
                  <p style={{ fontSize: '0.87rem', fontWeight: 700, color: 'var(--brown-dark)', marginBottom: '0.2rem' }}>{item.title}</p>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </details>

        <NetworkingClient />
        <AuTechLandscape />

      </div>
    </div>
  );
}
