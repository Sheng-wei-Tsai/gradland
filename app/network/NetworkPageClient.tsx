'use client';

import SectionIntro from '@/components/SectionIntro';
import AuTechLandscape from '@/components/AuTechLandscape';
import { useState, useMemo } from 'react';
import Link from 'next/link';

interface Profile {
  id: string;
  role_title: string;
  visa_type: string | null;
  skills: string[];
  city: string;
  created_at: string;
  show_visa?: boolean;
  help_intent?: string;
  willing_answer?: boolean;
  willing_review_work?: boolean;
  willing_help_job?: boolean;
}

interface ReferrerProfile {
  id: string;
  hired_company: string | null;
  hired_skills: string[];
  hired_message: string | null;
  city: string;
  visa_type: string | null;
  created_at: string;
  show_visa?: boolean;
  willing_answer?: boolean;
  willing_review_work?: boolean;
  willing_help_job?: boolean;
}

interface Story {
  id: string;
  role_title: string;
  city: string;
  channel: string;
  practical_steps: string;
  created_at?: string;
  consent_publish?: boolean;
}

interface JobContext {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  posted_at: string | null;
}

interface CurrentProfile {
  skills: string[];
  visa_type: string;
  role_title: string;
}

interface Props {
  initialProfiles: Profile[];
  initialReferrers: ReferrerProfile[];
  initialStories: Story[];
  myStories: Story[];
  jobContext: JobContext | null;
  jobMissing: boolean;
  isLoggedIn: boolean;
  hasProfile: boolean;
  currentProfile: CurrentProfile | null;
  currentProfileId: string | null;
  unreadCount: number;
}

const VISA_LABELS: Record<string, string> = {
  '485': '485 Graduate',
  '482':  '482 Sponsored',
  student: 'Student 500',
  pr:      'Permanent Resident',
  citizen: 'Citizen / NZ',
  other:   'Other Visa',
};

const HELP_LABELS: Record<string, string> = {
  open: 'Open to a conversation',
  ask_role: 'Happy to answer role questions',
  practice: 'Happy to practise interviews',
  portfolio: 'Happy to look at a project',
  offer_help: 'Offering career help',
};

const CHANNEL_LABELS: Record<string, string> = {
  job_board: 'Job board',
  alumni: 'Alumni or university contact',
  meetup: 'Meetup or event',
  peer: 'Peer or former classmate',
  direct_employer: 'Direct employer contact',
  other: 'Other channel',
};

const CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'];
const VISAS  = ['485', '482', 'student', 'pr', 'citizen', 'other'];
const CHANNELS = Object.keys(CHANNEL_LABELS);

function skillsMatch(userSkills: string[], referrerSkills: string[]): number {
  const lower = userSkills.map(s => s.toLowerCase());
  return referrerSkills.filter(s => lower.includes(s.toLowerCase())).length;
}

function helpBits(p: { willing_answer?: boolean; willing_review_work?: boolean; willing_help_job?: boolean; help_intent?: string }) {
  const bits: string[] = [];
  if (p.help_intent && HELP_LABELS[p.help_intent]) bits.push(HELP_LABELS[p.help_intent]);
  if (p.willing_answer) bits.push('Willing to answer a question');
  if (p.willing_review_work) bits.push('Willing to look at a project');
  if (p.willing_help_job) bits.push('May help with a specific role');
  return bits;
}

export default function NetworkPageClient({
  initialProfiles,
  initialReferrers,
  initialStories,
  myStories: initialMine,
  jobContext,
  jobMissing,
  isLoggedIn,
  hasProfile,
  currentProfile,
  currentProfileId,
  unreadCount,
}: Props) {
  const [tab, setTab]               = useState<'help' | 'stories' | 'people'>('help');
  const [cityFilter, setCityFilter]  = useState('');
  const [visaFilter, setVisaFilter]  = useState('');
  const [roleSearch, setRoleSearch]  = useState('');

  const [composeTarget, setComposeTarget]   = useState<{ profileId: string; label: string } | null>(null);
  const [draftContent, setDraftContent]     = useState('');
  const [sending, setSending]               = useState(false);
  const [sendError, setSendError]           = useState('');
  const [sendSuccess, setSendSuccess]       = useState(false);

  const [stories, setStories] = useState(initialStories);
  const [mine, setMine] = useState(initialMine);
  const [storyRole, setStoryRole] = useState('');
  const [storyCity, setStoryCity] = useState('Sydney');
  const [storyChannel, setStoryChannel] = useState('job_board');
  const [storySteps, setStorySteps] = useState('');
  const [storyConsent, setStoryConsent] = useState(false);
  const [storyError, setStoryError] = useState('');
  const [storySaving, setStorySaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function openCompose(profileId: string, label: string) {
    setComposeTarget({ profileId, label });
    const jobLine = jobContext
      ? `I am looking at ${jobContext.title} at ${jobContext.company}. `
      : '';
    setDraftContent(`${jobLine}Could I ask one question about the day-to-day work or the application conditions?`);
    setSendError('');
    setSendSuccess(false);
  }

  function closeCompose() {
    setComposeTarget(null);
    setDraftContent('');
    setSendError('');
    setSendSuccess(false);
  }

  async function handleSend() {
    if (!composeTarget || !draftContent.trim()) return;
    setSending(true);
    setSendError('');
    try {
      const res = await fetch('/api/network/messages', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          recipient_profile_id: composeTarget.profileId,
          content:              draftContent.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({})) as { error?: string };
        setSendError(err.error ?? 'Failed to send. Please try again.');
      } else {
        setSendSuccess(true);
        setTimeout(closeCompose, 2000);
      }
    } catch {
      setSendError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  }

  async function saveStory(e: React.FormEvent) {
    e.preventDefault();
    setStoryError('');
    if (!storyConsent) {
      setStoryError('Tick consent before publishing. Nothing is shown automatically from your account.');
      return;
    }
    setStorySaving(true);
    try {
      const payload = {
        role_title: storyRole.trim(),
        city: storyCity,
        channel: storyChannel,
        practical_steps: storySteps.trim(),
        consent_publish: true,
      };
      const res = await fetch(editingId ? `/api/network/stories/${editingId}` : '/api/network/stories', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({})) as Story & { error?: string };
      if (!res.ok) {
        setStoryError(data.error ?? 'Could not save the story.');
        return;
      }
      setMine(prev => {
        const next = prev.filter(s => s.id !== data.id);
        return [data, ...next];
      });
      setStories(prev => {
        const next = prev.filter(s => s.id !== data.id);
        return data.consent_publish === false ? next : [data, ...next];
      });
      setEditingId(null);
      setStoryRole('');
      setStorySteps('');
      setStoryConsent(false);
    } catch {
      setStoryError('Network error. Please try again.');
    } finally {
      setStorySaving(false);
    }
  }

  async function removeStory(id: string) {
    setStoryError('');
    const res = await fetch(`/api/network/stories/${id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) {
      setStoryError('Could not remove the story.');
      return;
    }
    setMine(prev => prev.filter(s => s.id !== id));
    setStories(prev => prev.filter(s => s.id !== id));
  }

  const filteredSeekers = useMemo(() => {
    return initialProfiles.filter(p => {
      if (cityFilter && p.city !== cityFilter) return false;
      if (visaFilter && (!p.show_visa || p.visa_type !== visaFilter)) return false;

      if (roleSearch && !p.role_title.toLowerCase().includes(roleSearch.toLowerCase())) return false;
      return true;
    });
  }, [initialProfiles, cityFilter, visaFilter, roleSearch]);

  const filteredReferrers = useMemo(() => {
    return initialReferrers.filter(r => {
      if (cityFilter && r.city !== cityFilter) return false;
      if (visaFilter && (!r.show_visa || r.visa_type !== visaFilter)) return false;

      if (jobContext?.company && r.hired_company) {
        return r.hired_company.toLowerCase().includes(jobContext.company.toLowerCase())
          || jobContext.company.toLowerCase().includes(r.hired_company.toLowerCase());
      }
      return true;
    });
  }, [initialReferrers, cityFilter, visaFilter, jobContext]);

  const tabStyle = (active: boolean) => ({
    padding: '0.5rem 1.1rem',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer' as const,
    border: 'none',
    borderBottom: active ? '2px solid var(--vermilion)' : '2px solid transparent',
    background: 'none',
    color: active ? 'var(--vermilion)' : 'var(--text-muted)',
    fontFamily: 'inherit',
  });

  return (
    <div className="network-page">
      <SectionIntro title="Ask for career help" scene="sail">
        Use this page to ask a specific question about a live role, find someone who opted in to help, or read a voluntary story. You can still apply if nobody replies.
      </SectionIntro>

      <nav className="network-help-nav" aria-label="Career help links">
        <Link href="/jobs">Browse jobs</Link>
        <Link href="/interview-prep/networking">Networking guide</Link>
        <Link href="/au-insights">AU insights</Link>
        <Link href="/scam-alerts">Scam alerts</Link>
        {hasProfile && (
          <Link href="/network/messages">
            Inbox{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </Link>
        )}
      </nav>

      {jobContext && (
        <aside className="network-job-context">
          <p className="network-kicker">Job context</p>
          <h2>{jobContext.title}</h2>
          <p>{jobContext.company} · {jobContext.location}</p>
          <p>
            Ask the recruiter about work rights if the ad is unclear. You do not need to publish your visa type.
            Keep the application moving if a message is unanswered.
          </p>
          <p>
            <a href={jobContext.url} target="_blank" rel="noopener noreferrer">Open the listing</a>
            {' · '}
            <Link href="/jobs">Back to jobs</Link>
          </p>
        </aside>
      )}
      {jobMissing && (
        <p className="network-job-missing" role="status">
          That job link is no longer available here. You can still <Link href="/jobs">search current jobs</Link>.
        </p>
      )}

      <div className="network-status-row">
        {!hasProfile && (
          <Link href="/dashboard/profile" className="network-join-link">Join to ask or offer help</Link>
        )}
        {hasProfile && (
          <>
            <span className="network-active-pill">Your profile is active</span>
            <Link href="/dashboard/profile">Edit help options</Link>
          </>
        )}
      </div>

      <div className="network-tabs" role="tablist">
        <button style={tabStyle(tab === 'help')} onClick={() => setTab('help')} aria-selected={tab === 'help'} role="tab">Career help</button>
        <button style={tabStyle(tab === 'stories')} onClick={() => setTab('stories')} aria-selected={tab === 'stories'} role="tab">How I found my IT job</button>
        <button style={tabStyle(tab === 'people')} onClick={() => setTab('people')} aria-selected={tab === 'people'} role="tab">People nearby</button>
      </div>

      {tab === 'help' && (
        <section>
          <ol className="network-help-steps">
            <li>Save the company, title, link and closing date. Ask the recruiter about eligibility if the ad is silent.</li>
            <li>If someone has opted in to help, ask one concrete question. They do not owe you a referral.</li>
            <li>If nobody is a fit, use the employer contact on the listing or a local meetup from the networking guide.</li>
            <li>Record whether the conversation clarified eligibility, improved a project, or did not help. Keep applying either way.</li>
          </ol>

          <div className="network-safe-box">
            <h2>Safer contact</h2>
            <p>Do not send money, identity documents, or bank details. A genuine employer will not ask you to pay to start work. You can refuse a chat, leave the network, or report a concern through <Link href="/contact">contact</Link> or <Link href="/scam-alerts">scam alerts</Link>.</p>
          </div>

          <h2>People who opted in to help</h2>
          {filteredReferrers.length === 0 ? (
            <p>No one has opted in to help for this filter yet. Check the listing contact or a local meetup, and keep the application open.</p>
          ) : (
            <div className="network-seeker-grid">
              {filteredReferrers.map(r => (
                <article key={r.id} className="comic-card network-card">
                  <h3>{r.hired_company ?? 'Company not listed'}</h3>
                  <p>{r.city}{r.show_visa && r.visa_type ? ` · ${VISA_LABELS[r.visa_type] ?? r.visa_type}` : ''}</p>
                  {helpBits(r).length > 0 && <p>{helpBits(r).join(' · ')}</p>}
                  {r.hired_message && <p className="network-quote">{r.hired_message}</p>}
                  {currentProfile && skillsMatch(currentProfile.skills, r.hired_skills) > 0 && (
                    <p>{skillsMatch(currentProfile.skills, r.hired_skills)} shared skill{skillsMatch(currentProfile.skills, r.hired_skills) === 1 ? '' : 's'} — this is overlap, not a referral.</p>
                  )}
                  {hasProfile && r.id !== currentProfileId ? (
                    <button className="network-dm-btn" onClick={() => openCompose(r.id, `${r.hired_company ?? 'Member'} in ${r.city}`)}>Ask a question</button>
                  ) : !isLoggedIn ? (
                    <p><Link href="/login">Sign in</Link> to send a message.</p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'stories' && (
        <section>
          <p>These are personal accounts shared by members. Gradland does not verify hiring outcomes. Your role, city, channel and text will be public. Leave out names, contact details and identifying information.</p>
          {stories.length === 0 ? (
            <p>No stories yet. Share the steps that led to your first IT role.</p>
          ) : (
            <div className="network-seeker-grid">
              {stories.map(story => (
                <article key={story.id} className="comic-card network-card">
                  <h3>{story.role_title}</h3>
                  <p>{story.city} · {CHANNEL_LABELS[story.channel] ?? story.channel}</p>
                  <p>{story.practical_steps}</p>
                </article>
              ))}
            </div>
          )}

          {isLoggedIn ? (
            <form className="network-story-form" onSubmit={saveStory}>
              <h2>{editingId ? 'Edit your story' : 'Share how you found an IT job'}</h2>
              <label htmlFor="story-role">Role title</label>
              <input id="story-role" className="search-input" value={storyRole} onChange={e => setStoryRole(e.target.value)} maxLength={100} required />
              <label htmlFor="story-city">City</label>
              <select id="story-city" className="search-select" value={storyCity} onChange={e => setStoryCity(e.target.value)}>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <label htmlFor="story-channel">How you first found the job</label>
              <select id="story-channel" className="search-select" value={storyChannel} onChange={e => setStoryChannel(e.target.value)}>
                {CHANNELS.map(c => <option key={c} value={c}>{CHANNEL_LABELS[c]}</option>)}
              </select>
              <label htmlFor="story-steps">Practical steps</label>
              <textarea id="story-steps" className="search-input" value={storySteps} onChange={e => setStorySteps(e.target.value.slice(0, 1200))} rows={5} required minLength={20} />
              <label className="network-consent">
                <input type="checkbox" checked={storyConsent} onChange={e => setStoryConsent(e.target.checked)} />
                Publish this story without my account name. I can edit or remove it later.
              </label>
              {storyError && <p role="alert">{storyError}</p>}
              <button type="submit" disabled={storySaving}>{storySaving ? 'Saving…' : 'Publish story'}</button>
            </form>
          ) : (
            <p><Link href="/login">Sign in</Link> to share, edit or remove your own story.</p>
          )}

          {mine.length > 0 && (
            <div>
              <h2>Your stories</h2>
              {mine.map(story => (
                <article key={story.id} className="network-card">
                  <p>{story.role_title} · {story.city}</p>
                  <button type="button" onClick={() => {
                    setEditingId(story.id);
                    setStoryRole(story.role_title);
                    setStoryCity(story.city);
                    setStoryChannel(story.channel);
                    setStorySteps(story.practical_steps);
                    setStoryConsent(true);
                    setTab('stories');
                  }}>Edit</button>
                  <button type="button" onClick={() => removeStory(story.id)}>Remove</button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'people' && (
        <section>
          <div className="search-panel network-filters">
            <input className="search-input" placeholder="Search role…" value={roleSearch} onChange={e => setRoleSearch(e.target.value)} aria-label="Search by role" />
            <select className="search-select search-select-lg" value={cityFilter} onChange={e => setCityFilter(e.target.value)} aria-label="Filter by city">
              <option value="">All cities</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="search-select search-select-lg" value={visaFilter} onChange={e => setVisaFilter(e.target.value)} aria-label="Filter by visa">
              <option value="">Visa shown only if opted in</option>
              {VISAS.map(v => <option key={v} value={v}>{VISA_LABELS[v]}</option>)}
            </select>
          </div>
          {filteredSeekers.length === 0 ? (
            <p>No profiles match these filters.</p>
          ) : (
            <div className="network-seeker-grid">
              {filteredSeekers.map(p => (
                <article key={p.id} className="comic-card network-card">
                  <h3>{p.role_title}</h3>
                  <p>{p.city}{p.show_visa && p.visa_type ? ` · ${VISA_LABELS[p.visa_type] ?? p.visa_type}` : ''}</p>
                  {helpBits(p).length > 0 && <p>{helpBits(p).join(' · ')}</p>}
                  {hasProfile && p.id !== currentProfileId && (
                    <button className="network-dm-btn" onClick={() => openCompose(p.id, `${p.role_title} in ${p.city}`)}>Message</button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <AuTechLandscape />

      {composeTarget && (
        <div className="network-compose-overlay" role="dialog" aria-modal="true" aria-label="Send a message" onClick={e => { if (e.target === e.currentTarget) closeCompose(); }}>
          <div className="network-compose-panel">
            <div className="network-compose-head">
              <div>
                <div className="network-compose-title">Ask a question</div>
                <div className="network-compose-to">To: {composeTarget.label}</div>
              </div>
              <button className="network-compose-close" onClick={closeCompose} aria-label="Close compose">✕</button>
            </div>
            {sendSuccess ? (
              <div className="network-send-ok">Message sent. You can keep applying while you wait.</div>
            ) : (
              <>
                <textarea className="network-compose-textarea" value={draftContent} onChange={e => setDraftContent(e.target.value.slice(0, 500))} rows={5} aria-label="Message content" disabled={sending} />
                <div className="network-compose-actions">
                  <span>{draftContent.length}/500</span>
                  {sendError && <span className="network-send-error">{sendError}</span>}
                  <button className="network-compose-send" onClick={handleSend} disabled={sending || !draftContent.trim()} aria-busy={sending}>
                    {sending ? 'Sending…' : 'Send message'}
                  </button>
                </div>
                <p className="network-compose-note">The recipient sees your role and city, not your name or email. Do not include visa documents or payment details. Max 20 messages per day.</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
