'use client';
import { useState, useMemo, useEffect } from 'react';
import { SALARIES_BY_ROLE } from '../data/job-market';
import { assessOffer, parseAnnualOffer, EXPERIENCE_LABEL } from './assess';
import { checkSalaryCompliance, getVisaSalaryFloor, SALARY_THRESHOLD_EDITION, type VisaStatus } from '@/lib/visa-rules';

const EXPERIENCE_BANDS = [
  { id: 'junior', label: '0–2 yrs (Graduate)', key: 'junior' as const },
  { id: 'mid',    label: '2–5 yrs (Mid-level)', key: 'mid' as const },
  { id: 'senior', label: '5+ yrs (Senior)',     key: 'senior' as const },
];


const VISA_LABELS: Record<VisaStatus, string> = {
  outside:  "Outside Australia, planning to move",
  student:  "Student visa (500)",
  graduate: "Graduate visa (485)",
  working:  "Working visa (482 / skilled)",
  resident: "Resident or citizen",
  unsure:   "Not sure / prefer not to say",
};

const VISA_OPTIONS: { value: VisaStatus | ''; label: string }[] = [
  { value: '',         label: 'Skip — no visa context' },
  { value: 'graduate', label: VISA_LABELS.graduate },
  { value: 'working',  label: VISA_LABELS.working },
  { value: 'student',  label: VISA_LABELS.student },
  { value: 'outside',  label: VISA_LABELS.outside },
  { value: 'resident', label: VISA_LABELS.resident },
];


export default function SalaryChecker() {
  const [role, setRole] = useState('');
  const [experience, setExperience] = useState<'junior' | 'mid' | 'senior'>('junior');
  const [offerStr, setOfferStr] = useState('');
  const [copied, setCopied] = useState(false);
  const [visa, setVisa] = useState<VisaStatus | ''>('');

  // Pre-fill visa status from logged-in profile (silent fail — works logged-out)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/dashboard/summary')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (cancelled || !data) return;
        const v = data.onboardingVisaStatus as string | null;
        if (v && (['outside','student','graduate','working','resident','unsure'] as string[]).includes(v)) {
          setVisa(v as VisaStatus);
        }
      })
      .catch(() => { /* logged-out / network — ignore */ });
    return () => { cancelled = true; };
  }, []);

  const offer = parseAnnualOffer(offerStr);
  const roleData = SALARIES_BY_ROLE.find(r => r.role === role);

  // Visa compliance — independent of role, fires whenever offer entered
  const visaCheck = useMemo(() => {
    if (offer <= 0 || !visa) return null;
    return checkSalaryCompliance(offer, visa);
  }, [offer, visa]);

  const result = useMemo(() => {
    const floor = visa ? getVisaSalaryFloor(visa) : null;
    const a = assessOffer({ role, experience, offer, ...(floor ? { visaFloor: floor } : {}) });
    if (!a) return null;
    const verdictLabel = {
      above: 'Above our rough guide',
      fair:  a.offer < a.rangeMin ? 'Close to our rough guide' : 'In line with our rough guide',
      below: 'Below our rough guide',
      low:   'Well below our rough guide',
    }[a.verdict];
    const verdictColor = {
      above: 'var(--jade)', fair: 'var(--jade)', below: 'var(--gold)', low: 'var(--terracotta)',
    }[a.verdict];
    const verdictBg = {
      above: 'rgba(30,122,82,0.07)', fair: 'rgba(30,122,82,0.07)', below: 'rgba(200,138,20,0.07)', low: 'rgba(192,40,28,0.06)',
    }[a.verdict];
    const verdictBorder = {
      above: 'rgba(30,122,82,0.3)', fair: 'rgba(30,122,82,0.3)', below: 'rgba(200,138,20,0.3)', low: 'rgba(192,40,28,0.25)',
    }[a.verdict];
    return { ...a, verdictLabel, verdictColor, verdictBg, verdictBorder };
  }, [offer, experience, role, visa]);

  const [copyFailed, setCopyFailed] = useState(false);
  async function copyScript() {
    if (!result) return;
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(result.script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.6rem 0.8rem', borderRadius: '8px',
    border: '1px solid var(--parchment)', background: 'var(--warm-white)',
    fontSize: '0.88rem', color: 'var(--brown-dark)', fontFamily: 'inherit',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px' }}>

      {/* Step 1 — Role & Experience */}
      <div style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '12px', padding: '1.2rem' }}>
        <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.9rem', marginTop: 0 }}>
          Step 1 — Your Role
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div>
            <label htmlFor="salary-role" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)', display: 'block', marginBottom: '0.35rem' }}>
              Role offered
            </label>
            <select id="salary-role" value={role} onChange={e => setRole(e.target.value)} style={inputStyle}>
              <option value="">Select a role…</option>
              {SALARIES_BY_ROLE.map(r => (
                <option key={r.role} value={r.role}>{r.role}</option>
              ))}
            </select>
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)', display: 'block', marginBottom: '0.35rem', margin: '0 0 0.35rem' }}>
              Your experience level
            </p>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {EXPERIENCE_BANDS.map(band => (
                <button
                  key={band.id}
                  aria-pressed={experience === band.key}
                  onClick={() => setExperience(band.key)}
                  style={{
                    padding: '0.4rem 0.9rem', borderRadius: '99px', fontSize: '0.8rem', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'inherit', border: 'none',
                    background: experience === band.key ? 'var(--terracotta)' : 'var(--parchment)',
                    color: experience === band.key ? 'white' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2 — Offer */}
      <div style={{ background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '12px', padding: '1.2rem' }}>
        <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.9rem', marginTop: 0 }}>
          Step 2 — The Offer
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div>
            <label htmlFor="salary-offer" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)', display: 'block', marginBottom: '0.35rem' }}>
              Offered base salary (AUD/year)
            </label>
            <input
              id="salary-offer"
              type="text"
              inputMode="decimal"
              maxLength={28}
              aria-invalid={Boolean(offerStr.trim() && !offer)}
              aria-describedby={offerStr.trim() && !offer ? 'offer-error' : undefined}
              placeholder="e.g. 72000"
              value={offerStr}
              onChange={e => setOfferStr(e.target.value)}
              style={inputStyle}
            />
            {offerStr.trim() && !offer && (
              <p id="offer-error" role="alert">Enter a positive annual amount, such as $72,000.00.</p>
            )}
          </div>
          <div>
            <label htmlFor="salary-visa" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--brown-dark)', display: 'block', marginBottom: '0.35rem' }}>
              Your visa status <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(checks the visa salary threshold)</span>
            </label>
            <select id="salary-visa" value={visa} onChange={e => setVisa(e.target.value as VisaStatus | '')} style={inputStyle}>
              {VISA_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Visa Compliance — runs whenever offer + visa selected, even without role */}
      {visaCheck && visaCheck.verdict !== 'na' && (() => {
        const v = visaCheck.verdict;
        const colour = v === 'safe' ? 'var(--jade)' : v === 'risky' ? 'var(--gold)' : 'var(--terracotta)';
        const bg     = v === 'safe' ? 'rgba(30,122,82,0.06)' : v === 'risky' ? 'rgba(200,138,20,0.07)' : 'rgba(192,40,28,0.06)';
        const border = v === 'safe' ? 'rgba(30,122,82,0.3)'  : v === 'risky' ? 'rgba(200,138,20,0.3)'  : 'rgba(192,40,28,0.25)';
        const heading =
          v === 'safe'  ? 'Meets the visa salary threshold' :
          v === 'risky' ? 'Just below the visa salary threshold' :
                          'Below the visa salary threshold';
        return (
          <div style={{ border: `2px solid ${border}`, borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ background: bg, padding: '1rem 1.2rem', borderBottom: `1px solid ${border}` }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.25rem' }}>
                Visa salary threshold · {VISA_LABELS[visa as VisaStatus]}
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: colour, marginBottom: '0.15rem' }}>
                {heading}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {visaCheck.floorLabel}
              </div>
            </div>
            <div style={{ padding: '1rem 1.2rem', fontSize: '0.85rem', color: 'var(--brown-dark)', lineHeight: 1.6 }}>
              {visaCheck.rationale}
              <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: '0.7rem 0 0', lineHeight: 1.55 }}>
                Source: Department of Home Affairs — {SALARY_THRESHOLD_EDITION}. Threshold indexed each 1 July. This checks salary only. Your occupation, skills and employer must qualify too.
              </p>
            </div>
          </div>
        );
      })()}

      {/* Result */}
      {result && (
        <div style={{
          border: `2px solid ${result.verdictBorder}`,
          borderRadius: '12px', overflow: 'hidden',
        }}>
          {/* Verdict header */}
          <div style={{ background: result.verdictBg, padding: '1rem 1.2rem', borderBottom: `1px solid ${result.verdictBorder}` }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: result.verdictColor, marginBottom: '0.15rem' }}>
              {result.verdictLabel}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {role} · {EXPERIENCE_LABEL[experience]}
            </div>
          </div>

          <div style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Numbers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { label: 'Your offer', value: `$${result.offer.toLocaleString()}`, bold: true, color: result.verdictColor },
                { label: 'Our rough figure for this level', value: `$${result.median.toLocaleString()}`, bold: false, color: 'var(--brown-dark)' },
                { label: 'Our rough range', value: `$${result.rangeMin.toLocaleString()} – $${result.rangeMax.toLocaleString()}`, bold: false, color: 'var(--text-muted)' },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{row.label}</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: row.bold ? 700 : 500, color: row.color }}>{row.value}</span>
                </div>
              ))}
            </div>

            {result.offer < result.rangeMin && (
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Your offer is ${(result.rangeMin - result.offer).toLocaleString('en-AU', { maximumFractionDigits: 2 })} below our rough range.
              </p>
            )}

            {/* Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Position in our rough range</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: result.verdictColor }}>{result.rangePosition}%</span>
              </div>
              <div style={{ height: 10, background: 'var(--parchment)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.max(2, result.rangePosition)}%`,
                  height: '100%', borderRadius: 99,
                  background: result.verdictColor, transition: 'width 0.4s ease',
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.2rem' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Entry</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Top</span>
              </div>
            </div>

            {/* Counter suggestion (if below) */}
            {(result.verdict === 'below' || result.verdict === 'low' || result.counterReason === 'visa-floor') && (
              <div style={{ background: 'rgba(200,138,20,0.07)', border: '1px solid rgba(200,138,20,0.25)', borderRadius: '8px', padding: '0.8rem 1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brown-mid)', marginBottom: '0.2rem' }}>
                  Suggested counter-offer
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
                  ${result.counterLow.toLocaleString()} – ${result.counterHigh.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--brown-mid)', marginTop: '0.1rem' }}>
                  Target ${result.counterTarget.toLocaleString()} — {result.counterReason === 'visa-floor' ? 'the lowest round figure that clears the visa salary threshold' : '5% above our rough figure'}
                </div>
              </div>
            )}


            {/* Script */}
            <div style={{ border: '1px solid var(--parchment)', borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.8rem', background: 'var(--parchment)' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Negotiation script
                </span>
                <button
                  onClick={copyScript}
                  style={{
                    fontSize: '0.72rem', fontWeight: 600, padding: '0.2rem 0.6rem',
                    borderRadius: '4px', border: 'none', cursor: 'pointer',
                    background: copied ? 'var(--jade)' : 'var(--terracotta)',
                    color: 'white', fontFamily: 'inherit', transition: 'background 0.2s',
                  }}
                >
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
              <div style={{ padding: '0.8rem', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.65, fontStyle: 'italic' }}>
                {copyFailed && <p role="alert">Select the text below and copy it manually.</p>}
                "{result.script}"
              </div>
            </div>

            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
              These are rough 2025 figures, not a published survey. Add two or three current ads that show pay for the same role before you send the message.
            </p>
          </div>
        </div>
      )}

      {!result && role && offer <= 0 && (
        <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Enter your offered salary above to see the verdict.
        </div>
      )}
    </div>
  );
}
