'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import ManageSubscriptionRow from '@/components/ManageSubscriptionRow';
import ReadinessScore from '@/components/ReadinessScore';
import { supabase } from '@/lib/supabase';

const ROLE_LABELS: Record<string, string> = {
  frontend:      'Frontend Developer',
  fullstack:     'Full-Stack Developer',
  backend:       'Backend Developer',
  'data-engineer': 'Data Engineer',
  devops:        'DevOps / Cloud',
  mobile:        'Mobile Developer',
  qa:            'QA Engineer',
};

type NetworkProfile = {
  role_title:    string;
  visa_type:     string;
  skills:        string[];
  city:          string;
  is_hired:      boolean;
  hired_company: string | null;
  hired_skills:  string[];
  hired_message: string | null;
  show_visa?: boolean;
  help_intent?: string;
  willing_answer?: boolean;
  willing_review_work?: boolean;
  willing_help_job?: boolean;
};

const VISA_OPTIONS = [
  { value: '485', label: '485 — Graduate' },
  { value: '482', label: '482 — Employer Sponsored' },
  { value: 'student', label: 'Student visa' },
  { value: 'pr', label: 'Permanent Resident' },
  { value: 'citizen', label: 'Citizen' },
  { value: 'other', label: 'Other' },
];

const CITY_OPTIONS = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra', 'Other'];

export default function ProfilePage() {
  const { user, loading: authLoading, reopenOnboarding } = useAuth();
  const router = useRouter();
  const [onboardingRole, setOnboardingRole] = useState<string | null>(null);
  const [memberSince, setMemberSince]       = useState<string>('');

  // Community network state
  const [networkProfile, setNetworkProfile]   = useState<NetworkProfile | null>(null);
  const [networkLoading, setNetworkLoading]   = useState(true);
  const [networkLoadError, setNetworkLoadError] = useState(false);
  const [networkRetry, setNetworkRetry]       = useState(0);
  const [showNetworkForm, setShowNetworkForm] = useState(false);
  const [networkSaving, setNetworkSaving]     = useState(false);
  const [networkError, setNetworkError]       = useState('');

  // Seeker form fields
  const [nRole,   setNRole]   = useState('');
  const [nVisa,   setNVisa]   = useState('485');
  const [nSkills, setNSkills] = useState('');
  const [nCity,   setNCity]   = useState('Sydney');

  // Referral board fields
  const [nIsHired,      setNIsHired]      = useState(false);
  const [nHiredCompany, setNHiredCompany] = useState('');
  const [nHiredSkills,  setNHiredSkills]  = useState('');
  const [nHiredMessage, setNHiredMessage] = useState('');
  const [nShowVisa, setNShowVisa] = useState(false);
  const [nHelpIntent, setNHelpIntent] = useState('open');
  const [nWillingAnswer, setNWillingAnswer] = useState(true);
  const [nWillingReview, setNWillingReview] = useState(false);
  const [nWillingHelpJob, setNWillingHelpJob] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('onboarding_role, created_at')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setOnboardingRole(data?.onboarding_role ?? null);
        if (data?.created_at) {
          setMemberSince(new Date(data.created_at).toLocaleDateString('en-AU', {
            month: 'long', year: 'numeric',
          }));
        } else {
          setMemberSince(new Date(user.created_at).toLocaleDateString('en-AU', {
            month: 'long', year: 'numeric',
          }));
        }
      });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setNetworkLoading(true);
    setNetworkLoadError(false);
    fetch('/api/network/profile')
      .then(async r => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error('load failed');
        return r.json() as Promise<NetworkProfile | null>;
      })
      .then((data: NetworkProfile | null) => {
        if (!active) return;
        setNetworkProfile(data);
        if (data) populateForm(data);
      })
      .catch(() => { if (active) setNetworkLoadError(true); })
      .finally(() => { if (active) setNetworkLoading(false); });
    return () => { active = false; };
  }, [user, networkRetry]);

  function populateForm(p: NetworkProfile) {
    setNRole(p.role_title);
    setNVisa(p.visa_type);
    setNSkills(p.skills.join(', '));
    setNCity(p.city);
    setNIsHired(p.is_hired ?? false);
    setNHiredCompany(p.hired_company ?? '');
    setNHiredSkills((p.hired_skills ?? []).join(', '));
    setNHiredMessage(p.hired_message ?? '');
    setNShowVisa(p.show_visa === true);
    setNHelpIntent(p.help_intent ?? 'open');
    setNWillingAnswer(p.willing_answer !== false);
    setNWillingReview(p.willing_review_work === true);
    setNWillingHelpJob(p.willing_help_job === true);
  }

  async function handleSaveNetwork(e: React.FormEvent) {
    e.preventDefault();
    setNetworkError('');
    const role_title = nRole.trim().slice(0, 100);
    if (!role_title) { setNetworkError('Role title is required.'); return; }

    const skills = nSkills
      .split(',')
      .map(s => s.trim().slice(0, 50))
      .filter(Boolean)
      .slice(0, 20);

    const hired_skills = nHiredSkills
      .split(',')
      .map(s => s.trim().slice(0, 50))
      .filter(Boolean)
      .slice(0, 20);

    setNetworkSaving(true);
    try {
      const res = await fetch('/api/network/profile', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          role_title,
          visa_type:     nVisa,
          skills,
          city:          nCity,
          is_hired:      nIsHired,
          hired_company: nIsHired ? nHiredCompany.trim().slice(0, 100) || null : null,
          hired_skills:  nIsHired ? hired_skills : [],
          hired_message: nIsHired ? nHiredMessage.trim().slice(0, 280) || null : null,
          show_visa: nShowVisa,
          help_intent: nHelpIntent,
          willing_answer: nWillingAnswer,
          willing_review_work: nWillingReview,
          willing_help_job: nWillingHelpJob,
        }),
      });
      if (!res.ok) throw new Error('save failed');
      const saved: NetworkProfile = await res.json();
      setNetworkProfile(saved);
      setShowNetworkForm(false);
    } catch {
      setNetworkError('Could not save. Please try again.');
    } finally {
      setNetworkSaving(false);
    }
  }

  async function handleLeaveNetwork() {
    setNetworkError('');
    setNetworkSaving(true);
    try {
      const res = await fetch('/api/network/profile', { method: 'DELETE' });
      if (!res.ok) throw new Error('delete failed');
      setNetworkProfile(null);
      setShowNetworkForm(false);
      setNRole(''); setNVisa('485'); setNSkills(''); setNCity('Sydney');
      setNIsHired(false); setNHiredCompany(''); setNHiredSkills(''); setNHiredMessage('');
      setNShowVisa(false); setNHelpIntent('open'); setNWillingAnswer(true); setNWillingReview(false); setNWillingHelpJob(false);
    } catch {
      setNetworkError('Could not leave the network. Please try again.');
    } finally {
      setNetworkSaving(false);
    }
  }

  if (authLoading || !user) return null;

  const avatarUrl  = user.user_metadata?.avatar_url as string | undefined;
  const fullName   = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? '';
  const initials   = fullName.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <main style={{ maxWidth: '680px', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
      {/* Back link */}
      <Link href="/dashboard" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginBottom: '1.5rem' }}>
        ← Dashboard
      </Link>

      <h1 style={{ fontFamily: "'Lora', serif", fontSize: '1.6rem', fontWeight: 700, color: 'var(--brown-dark)', marginBottom: '1.5rem' }}>
        My Profile
      </h1>

      {/* ── Identity card ─────────────────────────────────────── */}
      <div style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.4rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={fullName}
              width={64}
              height={64}
              style={{ borderRadius: '50%', border: '2px solid var(--parchment)', flexShrink: 0 }}
            />
          ) : (
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'var(--vermilion)', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.3rem', fontWeight: 700, flexShrink: 0,
              border: '2px solid var(--parchment)',
            }}>
              {initials}
            </div>
          )}
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>{fullName}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{user.email}</div>
            {onboardingRole && (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                {ROLE_LABELS[onboardingRole] ?? onboardingRole}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--parchment)', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <Stat label="Member since" value={memberSince || '—'} />
          <Stat
            label="Auth provider"
            value={
              user.app_metadata?.provider === 'github'
                ? 'GitHub'
                : user.app_metadata?.provider === 'google'
                  ? 'Google'
                  : 'Email'
            }
          />
        </div>
      </div>

      {/* ── Readiness Score ───────────────────────────────────── */}
      <ReadinessScore />

      {/* ── Community Network ────────────────────────────────── */}
      <div style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.4rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <h2 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', margin: 0 }}>
            Community Network
          </h2>
          {!networkLoading && networkProfile && (
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              {networkProfile.is_hired && (
                <span style={{ fontSize: '0.73rem', background: 'rgba(200,138,20,0.12)', color: 'var(--gold)', padding: '0.15rem 0.55rem', borderRadius: '20px', fontWeight: 700, letterSpacing: '0.03em' }}>
                  Referrer
                </span>
              )}
              <span style={{ fontSize: '0.73rem', background: 'rgba(30,122,82,0.12)', color: 'var(--jade)', padding: '0.15rem 0.55rem', borderRadius: '20px', fontWeight: 700, letterSpacing: '0.03em' }}>
                Active
              </span>
            </div>
          )}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 1rem' }}>
          Share your role, skills, and city anonymously so other seekers can find you — no name, no email. Visa type stays hidden unless you opt in.
        </p>

        {networkLoading ? (
          <div style={{ height: 36, background: 'var(--parchment)', borderRadius: 8, opacity: 0.45 }} />

        ) : networkLoadError ? (
          <div role="alert" style={{ fontSize: '0.85rem', color: 'var(--vermilion)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span>Could not load your network profile.</span>
            <button
              type="button"
              onClick={() => setNetworkRetry(n => n + 1)}
              style={{ padding: '0.35rem 0.8rem', borderRadius: '8px', border: '1px solid var(--vermilion)', background: 'var(--warm-white)', color: 'var(--vermilion)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Try again
            </button>
          </div>

        ) : networkProfile && !showNetworkForm ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.45rem 1.5rem', marginBottom: '0.9rem' }}>
              <NetworkChip label="Role"   value={networkProfile.role_title} />
              <NetworkChip label="Visa"   value={networkProfile.show_visa ? networkProfile.visa_type.toUpperCase() : 'Hidden'} />
              <NetworkChip label="City"   value={networkProfile.city} />
              <NetworkChip
                label="Skills"
                value={
                  networkProfile.skills.length
                    ? networkProfile.skills.slice(0, 3).join(', ') + (networkProfile.skills.length > 3 ? ' …' : '')
                    : '—'
                }
              />
            </div>
            {networkProfile.is_hired && networkProfile.hired_company && (
              <div style={{ marginBottom: '0.9rem', padding: '0.65rem 0.85rem', background: 'rgba(200,138,20,0.06)', border: '1px solid rgba(200,138,20,0.25)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Referral board: {networkProfile.hired_company}
                {networkProfile.hired_message && (
                  <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}> — &ldquo;{networkProfile.hired_message.slice(0, 60)}{networkProfile.hired_message.length > 60 ? '…' : ''}&rdquo;</span>
                )}
              </div>
            )}
            {networkError && (
              <p role="alert" style={{ fontSize: '0.83rem', color: 'var(--vermilion)', margin: '0 0 0.75rem' }}>{networkError}</p>
            )}
            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button
                onClick={() => { populateForm(networkProfile); setNetworkError(''); setShowNetworkForm(true); }}
                style={{ padding: '0.45rem 0.9rem', borderRadius: '8px', border: '1.5px solid var(--parchment)', background: 'var(--warm-white)', color: 'var(--text-primary)', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Edit
              </button>
              <button
                onClick={handleLeaveNetwork}
                disabled={networkSaving}
                style={{ padding: '0.45rem 0.9rem', borderRadius: '8px', border: 'none', background: 'transparent', color: 'var(--vermilion)', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Leave network
              </button>
            </div>
          </>

        ) : (showNetworkForm || !networkProfile) ? (
          <form onSubmit={handleSaveNetwork} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label htmlFor="np-role" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Role title
              </label>
              <input
                id="np-role"
                className="search-input"
                type="text"
                value={nRole}
                onChange={e => setNRole(e.target.value)}
                placeholder="e.g. Frontend Developer"
                maxLength={100}
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
              <div>
                <label htmlFor="np-visa" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Visa type
                </label>
                <select
                  id="np-visa"
                  className="search-select"
                  value={nVisa}
                  onChange={e => setNVisa(e.target.value)}
                  style={{ width: '100%' }}
                >
                  {VISA_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="np-city" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  City
                </label>
                <select
                  id="np-city"
                  className="search-select"
                  value={nCity}
                  onChange={e => setNCity(e.target.value)}
                  style={{ width: '100%' }}
                >
                  {CITY_OPTIONS.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={nShowVisa} onChange={e => setNShowVisa(e.target.checked)} />
              <span style={{ fontSize: '0.88rem' }}>Show my visa type on the network</span>
            </label>

            <div>
              <label htmlFor="np-help" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Help intent
              </label>
              <select id="np-help" className="search-select" value={nHelpIntent} onChange={e => setNHelpIntent(e.target.value)} style={{ width: '100%' }}>
                <option value="open">Open to a conversation</option>
                <option value="ask_role">Happy to answer role questions</option>
                <option value="practice">Happy to practise interviews</option>
                <option value="portfolio">Happy to look at a project</option>
                <option value="offer_help">Offering career help</option>
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <input type="checkbox" checked={nWillingAnswer} onChange={e => setNWillingAnswer(e.target.checked)} />
              <span>Willing to answer a question</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <input type="checkbox" checked={nWillingReview} onChange={e => setNWillingReview(e.target.checked)} />
              <span>Willing to look at a project</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <input type="checkbox" checked={nWillingHelpJob} onChange={e => setNWillingHelpJob(e.target.checked)} />
              <span>May help with a specific advertised role</span>
            </label>

            <div>
              <label htmlFor="np-skills" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Skills <span style={{ textTransform: 'none', fontStyle: 'italic' }}>(comma-separated)</span>
              </label>
              <input
                id="np-skills"
                className="search-input"
                type="text"
                value={nSkills}
                onChange={e => setNSkills(e.target.value)}
                placeholder="e.g. React, TypeScript, AWS"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            {/* ── Got hired section ────────────────────────────── */}
            <div
              style={{
                marginTop: '0.25rem',
                padding: '1rem',
                background: nIsHired ? 'rgba(200,138,20,0.05)' : 'var(--cream)',
                border: `1.5px solid ${nIsHired ? 'rgba(200,138,20,0.3)' : 'var(--parchment)'}`,
                borderRadius: '10px',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={nIsHired}
                  onChange={e => setNIsHired(e.target.checked)}
                  style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--gold)' }}
                />
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  I got hired — offer career help
                </span>
              </label>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.4rem 0 0 1.6rem' }}>
                Appear as someone who may answer a question or look at a project. A shared skill is not a referral. Your identity stays anonymous.
              </p>

              {nIsHired && (
                <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div>
                    <label htmlFor="np-hired-company" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Company
                    </label>
                    <input
                      id="np-hired-company"
                      className="search-input"
                      type="text"
                      value={nHiredCompany}
                      onChange={e => setNHiredCompany(e.target.value)}
                      placeholder="e.g. Atlassian"
                      maxLength={100}
                      style={{ width: '100%', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label htmlFor="np-hired-skills" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Skills you look for <span style={{ textTransform: 'none', fontStyle: 'italic' }}>(comma-separated)</span>
                    </label>
                    <input
                      id="np-hired-skills"
                      className="search-input"
                      type="text"
                      value={nHiredSkills}
                      onChange={e => setNHiredSkills(e.target.value)}
                      placeholder="e.g. Python, SQL, dbt"
                      style={{ width: '100%', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label htmlFor="np-hired-message" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Message <span style={{ textTransform: 'none', fontStyle: 'italic' }}>(max 280 chars)</span>
                    </label>
                    <textarea
                      id="np-hired-message"
                      className="search-input"
                      value={nHiredMessage}
                      onChange={e => setNHiredMessage(e.target.value)}
                      placeholder="e.g. Happy to refer strong candidates for DE roles. Message me if you have a solid project."
                      maxLength={280}
                      rows={3}
                      style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical' }}
                    />
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '0.2rem' }}>
                      {nHiredMessage.length}/280
                    </div>
                  </div>
                </div>
              )}
            </div>

            {networkError && (
              <p style={{ fontSize: '0.83rem', color: 'var(--vermilion)', margin: 0 }}>{networkError}</p>
            )}

            <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.1rem' }}>
              <button
                type="submit"
                disabled={networkSaving}
                style={{ padding: '0.5rem 1.1rem', borderRadius: '8px', border: 'none', background: 'var(--vermilion)', color: 'white', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                {networkSaving ? 'Saving…' : (networkProfile ? 'Save changes' : 'Join network')}
              </button>
              {showNetworkForm && (
                <button
                  type="button"
                  onClick={() => { setShowNetworkForm(false); setNetworkError(''); }}
                  style={{ padding: '0.5rem 0.9rem', borderRadius: '8px', border: '1.5px solid var(--parchment)', background: 'var(--warm-white)', color: 'var(--text-primary)', fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : null}
      </div>

      {/* ── Account actions ───────────────────────────────────── */}
      <div style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '14px', padding: '1.4rem' }}>
        <h2 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '1rem' }}>
          Account
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={reopenOnboarding}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0.6rem 0', border: 'none', borderBottom: '1px solid var(--parchment)',
              background: 'transparent', color: 'var(--text-primary)', fontSize: '0.9rem',
              cursor: 'pointer', fontFamily: 'inherit', width: '100%', textAlign: 'left',
            }}
          >
            Update career goal &amp; role
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>→</span>
          </button>
          <ManageSubscriptionRow />
          <ActionRow href="/dashboard/account/delete" label="Delete account" />
        </div>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--brown-dark)', marginTop: '0.15rem' }}>{value}</div>
    </div>
  );
}

function NetworkChip({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.1rem' }}>{value}</div>
    </div>
  );
}

function ActionRow({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0.6rem 0', borderBottom: '1px solid var(--parchment)',
      textDecoration: 'none', color: 'var(--text-primary)', fontSize: '0.9rem',
    }}>
      {label}
      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>→</span>
    </Link>
  );
}
