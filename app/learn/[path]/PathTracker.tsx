'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import { SkillPath, Skill, getNextReviewDate } from '@/lib/skill-paths';
import { SKILL_CONTENT, RichTopic } from '@/lib/skill-content';
import {
  scheduleReview, clearReview, requestPermission, fireIfDue,
} from '@/lib/review-notifications';
import type { Incident } from '@/lib/learn/incidents';
import IncidentLab from './IncidentLab';
import Practice from './Practice';
import Coach from './Coach';
import { courseById } from '@/lib/learn/ai-path';
import WorkedPractice from '../WorkedPractice';
import type { Lab } from '@/lib/learn-labs';
import MermaidDiagram from '@/components/MermaidDiagram';

type Status = 'not_started' | 'learning' | 'needs_review' | 'mastered';

interface SkillProgress {
  skill_id:         string;
  status:           Status;
  review_count:     number;
  next_review_at:   string | null;
  last_reviewed_at: string | null;
  checked_topics:   string[];
}

// ── per-topic checkbox state stored in localStorage ─────────────────────────
const TOPIC_KEY = 'skill_topics_checked';

function loadTopics(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(TOPIC_KEY) || '{}'); }
  catch { return {}; }
}

function saveTopics(s: Record<string, boolean>) {
  localStorage.setItem(TOPIC_KEY, JSON.stringify(s));
}

// ── Bell icon SVG ────────────────────────────────────────────────────────────
function BellIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  );
}

const DIAGRAM_KEY = 'skill_diagrams';

function loadDiagramCache(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(DIAGRAM_KEY) || '{}'); }
  catch { return {}; }
}

function saveDiagramCache(cache: Record<string, string>) {
  localStorage.setItem(DIAGRAM_KEY, JSON.stringify(cache));
}

export default function PathTracker({ path, project, milestones, cases }: { cases?: readonly Incident[]; path: SkillPath; project: React.ReactNode; milestones: Lab[] }) {
  const { user } = useAuth();
  const [progress,   setProgress]   = useState<Record<string, SkillProgress>>({});
  const [expanded,   setExpanded]   = useState<string | null>(null);
  const [busy,       setBusy]       = useState<string | null>(null);
  const [notifAsked, setNotifAsked] = useState(false);
  const [topics,     setTopics]     = useState<Record<string, boolean>>({});
  const [justChecked, setJustChecked] = useState<string | null>(null);
  const [diagrams,    setDiagrams]    = useState<Record<string, string>>({});
  const [diagramLoading, setDiagramLoading] = useState<string | null>(null);
  const [diagramError,   setDiagramError]   = useState<string | null>(null);

  // Load topic checkboxes and diagram cache from localStorage on mount
  useEffect(() => { setTopics(loadTopics()); }, []);
  useEffect(() => { setDiagrams(loadDiagramCache()); }, []);

  async function generateDiagram(skill: Skill) {
    const cacheKey = `${path.id}:${skill.id}`;
    if (diagrams[cacheKey]) return; // already cached
    setDiagramLoading(cacheKey);
    setDiagramError(null);
    try {
      const res = await fetch('/api/learn/diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillId: skill.id, skillName: skill.name, topics: skill.topics, pathId: path.id }),
      });
      const data = await res.json();
      if (!res.ok) { setDiagramError(data.error ?? 'Generation failed'); return; }
      const updated = { ...loadDiagramCache(), [cacheKey]: data.mermaidCode };
      saveDiagramCache(updated);
      setDiagrams(updated);
    } catch {
      setDiagramError('Network error — please try again.');
    } finally {
      setDiagramLoading(null);
    }
  }

  const loadProgress = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('skill_progress')
      .select('skill_id, status, review_count, next_review_at, last_reviewed_at, checked_topics')
      .eq('user_id', user.id)
      .eq('path_id', path.id)
      .limit(100);
    if (data) {
      const map: Record<string, SkillProgress> = {};
      data.forEach(r => { map[r.skill_id] = { ...r, checked_topics: r.checked_topics ?? [] }; });
      setProgress(map);

      // Merge topic checkboxes: Supabase wins for skills that have a row
      setTopics(prev => {
        const merged = { ...prev };
        data.forEach(r => {
          const prefix = `${path.id}:${r.skill_id}:`;
          // Clear all local entries for this skill, then set from Supabase
          Object.keys(merged).forEach(k => { if (k.startsWith(prefix)) delete merged[k]; });
          (r.checked_topics ?? []).forEach((topicId: string) => { merged[`${prefix}${topicId}`] = true; });
        });
        saveTopics(merged);
        return merged;
      });
    }
  }, [user, path.id]);

  useEffect(() => { loadProgress(); }, [loadProgress]);
  useEffect(() => { fireIfDue(); }, []);

  // Mark overdue learning → needs_review
  useEffect(() => {
    if (!user || Object.keys(progress).length === 0) return;
    const now = new Date();
    const overdue = Object.entries(progress).filter(
      ([, p]) => p.status === 'learning' && p.next_review_at && new Date(p.next_review_at) <= now
    );
    if (!overdue.length) return;
    Promise.all(overdue.map(([skill_id]) =>
      supabase.from('skill_progress')
        .update({ status: 'needs_review' })
        .eq('user_id', user.id).eq('path_id', path.id).eq('skill_id', skill_id)
    )).then(loadProgress);
  }, [progress, user, path.id, loadProgress]);

  const getStatus = (id: string): Status => progress[id]?.status ?? 'not_started';

  const toggleCheck = async (skill: Skill) => {
    if (!user) return;
    const status = getStatus(skill.id);

    if (!notifAsked) {
      setNotifAsked(true);
      await requestPermission();
    }

    setBusy(skill.id);

    if (status === 'not_started') {
      const next = getNextReviewDate(0);
      await supabase.from('skill_progress').upsert({
        user_id: user.id, path_id: path.id, skill_id: skill.id,
        status: 'learning',
        started_at: new Date().toISOString(),
        next_review_at: next.toISOString(),
        review_count: 0,
      });
      scheduleReview(path.id, skill.id, skill.name);
    } else if (status === 'learning' || status === 'needs_review') {
      const current     = progress[skill.id];
      const reviewCount = (current?.review_count ?? 0) + 1;
      const mastered    = reviewCount >= 5;
      const next        = mastered ? null : getNextReviewDate(reviewCount);

      await supabase.from('skill_progress').upsert({
        user_id: user.id, path_id: path.id, skill_id: skill.id,
        status: mastered ? 'mastered' : 'learning',
        last_reviewed_at: new Date().toISOString(),
        next_review_at: next?.toISOString() ?? null,
        review_count: reviewCount,
      });

      if (mastered) clearReview(path.id, skill.id);
    } else if (status === 'mastered') {
      await supabase.from('skill_progress')
        .delete()
        .eq('user_id', user.id).eq('path_id', path.id).eq('skill_id', skill.id);
      clearReview(path.id, skill.id);
    }

    await loadProgress();
    setBusy(null);
  };

  const toggleTopic = (topicKey: string) => {
    const next = { ...topics, [topicKey]: !topics[topicKey] };
    setTopics(next);
    saveTopics(next);
    if (!topics[topicKey]) {
      setJustChecked(topicKey);
      setTimeout(() => setJustChecked(null), 400);
    }

    // Fire-and-forget sync to Supabase
    if (user) {
      // topicKey = `${path.id}:${skill.id}:${topic.id}`
      const withoutPath = topicKey.slice(path.id.length + 1);
      const colonIdx    = withoutPath.indexOf(':');
      const skillId     = withoutPath.slice(0, colonIdx);
      const prefix      = `${path.id}:${skillId}:`;
      const newChecked  = Object.entries(next)
        .filter(([k, v]) => v && k.startsWith(prefix))
        .map(([k]) => k.slice(prefix.length));

      const save = progress[skillId]
        ? supabase.from('skill_progress')
            .update({ checked_topics: newChecked, updated_at: new Date().toISOString() })
            .eq('user_id', user.id).eq('path_id', path.id).eq('skill_id', skillId)
        : supabase.from('skill_progress')
            .insert({ user_id: user.id, path_id: path.id, skill_id: skillId,
                      status: 'not_started', checked_topics: newChecked });

      void save.then(({ error }) => {
        if (error) console.error('[topics] sync failed:', error.message);
      });
    }
  };

  const allSkills  = path.phases.flatMap(ph => ph.skills);
  const decisions = allSkills.filter(skill => courseById.has(skill.id) || SKILL_CONTENT[skill.id]?.topics.some(t => t.id === 'worked-practice'));
  const [solved, setSolved] = useState<string[]>([]);
  const decisionKey = 'gradland:decisions:v1:' + path.id;
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(decisionKey) ?? '[]');
      setSolved(Array.isArray(ids) ? [...new Set<string>(ids.filter(id => typeof id === 'string'))] : []);
    } catch { setSolved([]); }
  }, [decisionKey]);
  function solve(id: string) {
    if (solved.includes(id)) return;
    const next = [...solved, id];
    setSolved(next);
    try { localStorage.setItem(decisionKey, JSON.stringify(next)); } catch { /* Session only */ }
  }
  function showDecision(id: string) {
    setExpanded(id);
    requestAnimationFrame(() => {
      const lab = document.getElementById('practice-' + id);
      lab?.focus({ preventScroll: true });
      lab?.scrollIntoView?.({ block: 'start' });
    });
  }
  const total      = allSkills.length;
  const mastered   = allSkills.filter(s => getStatus(s.id) === 'mastered').length;
  const inProgress = allSkills.filter(s => ['learning', 'needs_review'].includes(getStatus(s.id))).length;
  const reviewsDue = allSkills.filter(s => getStatus(s.id) === 'needs_review');
  const pct        = total ? Math.round((mastered / total) * 100) : 0;

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 1.5rem 5rem' }}>

      {/* Back */}
      <div style={{ paddingTop: '2.5rem', marginBottom: '2.5rem' }}>
        <Link href="/learn" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
          ← All paths
        </Link>
      </div>

      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{
          fontFamily: "'Lora', serif",
          fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', fontWeight: 700,
          color: 'var(--brown-dark)', marginBottom: '0.5rem',
        }}>
          {path.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '56ch', marginBottom: '1.8rem' }}>
          {path.description}
        </p>

        {/* Progress bar */}
        <div style={{ background: 'var(--parchment)', borderRadius: '99px', height: '6px', marginBottom: '0.5rem' }}>
          <div style={{
            width: `${pct}%`, height: '100%', borderRadius: '99px',
            background: pct === 100 ? 'var(--jade)' : 'var(--terracotta)',
            transition: 'width 0.4s ease',
          }} />
        </div>
        <div style={{ display: 'flex', gap: '1.2rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>{pct}% done</span>
          <span>{mastered} of {total} mastered</span>
          {inProgress > 0 && <span style={{ color: 'var(--terracotta)' }}>{inProgress} in progress</span>}
        </div>
      </div>

      {/* Review due banner with shaking bell */}
      {reviewsDue.length > 0 && (
        <div style={{
          border: '1px solid var(--parchment)',
          borderLeft: '3px solid var(--amber)',
          background: 'var(--warm-white)',
          borderRadius: '10px', padding: '0.9rem 1.2rem',
          marginBottom: '2rem',
          display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        }}>
          <span className="bell-shake" style={{ color: 'var(--amber)', marginTop: '1px', flexShrink: 0 }}>
            <BellIcon />
          </span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--brown-dark)', marginBottom: '0.3rem' }}>
              {reviewsDue.length} skill{reviewsDue.length > 1 ? 's' : ''} waiting for review
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Revisiting these now will lock them into long-term memory. Takes about 10 minutes.
            </p>
          </div>
        </div>
      )}

      {path.id === 'junior-ai-engineer' && <div className="ai-intro">
        <strong>Six weeks · One portfolio project</strong>
        <p>Start with the first decision below. Try it before opening the solution. If you get stuck, ask for one clue at a time. You can practise signed out on this device.</p>
        <Link href="/learn/ai-engineer">Open the interactive lab →</Link>
      </div>}
      {decisions.length > 0 && <div className="practice-menu">
        <strong>Try a decision · {decisions.filter(s => solved.includes(s.id)).length}/{decisions.length} solved</strong>
        {path.id === 'junior-ai-engineer' ? <div className="ai-map">
          {path.phases.map((phase,i) => <section key={phase.id}>
            <small>{phase.duration}</small><h3>{phase.title}</h3>
            {phase.skills.map((skill,j) => <button key={skill.id} type="button" onClick={() => showDecision(skill.id)}>
              <b>{solved.includes(skill.id) ? '✓' : 3*i+j+1}</b>{skill.name}
            </button>)}
          </section>)}
        </div> : <div className="lesson-actions">
          {decisions.map(skill => (
            <button key={skill.id} type="button" onClick={() => showDecision(skill.id)}>
              {solved.includes(skill.id) ? '✓ ' : ''}{skill.name} →
            </button>
          ))}
        </div>}
      </div>}
      {cases && <nav className="case-links" aria-label="Advanced case studies">
        <strong>Advanced practice · Investigate an incident</strong>
        {cases.map((item,i) => <a key={item.title} href={'#case-'+i}
          onClick={() => { const panel = document.getElementById('case-'+i); if (panel instanceof HTMLDetailsElement) {
            panel.open = true;
            panel.querySelector('summary')?.focus({preventScroll:true});
          } }}>
          0{i+1} · {item.title} →</a>)}
      </nav>}
      {project}

      {/* Auth nudge */}
      {!user && (
        <div style={{
          border: '1px solid var(--parchment)', borderRadius: '10px',
          padding: '0.9rem 1.2rem', marginBottom: '2rem',
          fontSize: '0.88rem', color: 'var(--text-secondary)',
        }}>
          <Link href="/login" style={{ color: 'var(--terracotta)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          {' '}to check off skills and get review reminders on your computer.
        </div>
      )}

      {/* Phases */}
      {path.phases.map((phase, phaseIndex) => (
        <section id={phase.id} className="learn-phase" key={phase.id} style={{ marginBottom: '3.5rem' }}>

          <div style={{
            display: 'flex', alignItems: 'baseline', gap: '0.75rem',
            marginBottom: '1.5rem', paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--parchment)',
          }}>
            <span style={{ fontFamily: "'Lora', serif", fontSize: '1.1rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
              Phase {phaseIndex + 1} — {phase.title}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {phase.duration}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Practice lab={milestones[phaseIndex]} />
            {cases?.[phaseIndex] && <IncidentLab experiment={phaseIndex===1 ? path.id.replace(/^junior-/, '') : undefined} id={'case-'+phaseIndex} item={cases[phaseIndex]} />}
            <h3>Skill lessons</h3>
            {phase.skills.map((skill, i) => {
              const status  = getStatus(skill.id);
              const isOpen  = expanded === skill.id;
              const isBusy  = busy === skill.id;
              const isDone  = status === 'mastered';
              const isDue   = status === 'needs_review';
              const rich    = SKILL_CONTENT[skill.id];
              const lesson = courseById.get(skill.id);
              const nextDecision = decisions.find(s => s.id !== skill.id && !solved.includes(s.id));

              return (
                <div key={skill.id} style={{
                  borderBottom: i < phase.skills.length - 1 ? '1px solid var(--parchment)' : 'none',
                }}>
                  {/* Row */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.9rem',
                    padding: '0.85rem 0',
                  }}>
                    {/* Skill checkbox */}
                    <button
                      onClick={() => toggleCheck(skill)}
                      disabled={isBusy || !user}
                      aria-label={isDone ? `Reset ${skill.name}` : `Mark ${skill.name} as learned`}
                      style={{
                        width: '20px', height: '20px',
                        borderRadius: '5px', flexShrink: 0,
                        border: isDone
                          ? 'none'
                          : isDue
                            ? '2px solid var(--amber)'
                            : status === 'learning'
                              ? '2px solid var(--terracotta)'
                              : '2px solid var(--brown-light)',
                        background: isDone
                          ? 'var(--terracotta)'
                          : status === 'learning'
                            ? 'rgba(196,98,58,0.1)'
                            : 'transparent',
                        cursor: user ? 'pointer' : 'default',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s',
                        opacity: isBusy ? 0.5 : 1,
                        padding: 0,
                      }}
                    >
                      {isDone && (
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                          <polyline className="check-draw" points="2,6 5,9 10,3"
                            stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {status === 'learning' && (
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--terracotta)' }} />
                      )}
                      {isDue && (
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--amber)' }} />
                      )}
                    </button>

                    {/* Skill name */}
                    <div style={{ flex: 1, cursor: 'pointer', minWidth: 0 }}
                      onClick={() => setExpanded(isOpen ? null : skill.id)}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: '0.95rem', fontWeight: 500,
                          color: isDone ? 'var(--text-muted)' : 'var(--brown-dark)',
                          textDecoration: isDone ? 'line-through' : 'none',
                          textDecorationColor: 'var(--text-muted)',
                          transition: 'all 0.2s',
                        }}>
                          {skill.name}
                        </span>
                        {isDue && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--gold)', background: 'rgba(200,138,20,0.12)', padding: '0.1em 0.5em', borderRadius: '4px', fontWeight: 500 }}>
                            review due
                          </span>
                        )}
                        {isDone && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--jade)', fontWeight: 500 }}>done</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                        {skill.estimatedDays} days
                        {progress[skill.id]?.last_reviewed_at && (
                          <span style={{ marginLeft: '0.6rem' }}>
                            · reviewed {new Date(progress[skill.id].last_reviewed_at!).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                        {progress[skill.id]?.next_review_at && status === 'learning' && (
                          <span style={{ marginLeft: '0.6rem' }}>
                            · next review {new Date(progress[skill.id].next_review_at!).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expand toggle */}
                    <button
                      onClick={() => setExpanded(isOpen ? null : skill.id)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-muted)', fontSize: '0.75rem',
                        padding: '0.25rem', flexShrink: 0,
                      }}
                    >
                      {isOpen ? '▲' : '▼'}
                    </button>
                  </div>

                  {/* Expanded detail */}
                  {isOpen && (
                    <div style={{
                      paddingLeft: '2.9rem', paddingBottom: '1.8rem',
                      borderTop: '1px solid var(--parchment)',
                      paddingTop: '1.3rem',
                    }}>

                      {/* Real-world context */}
                      {rich?.realWorld && (
                        <div style={{ marginBottom: '1.5rem' }}>
                          <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.45rem' }}>
                            Real-world context
                          </p>
                          <p style={{
                            fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.75,
                            borderLeft: '2px solid var(--terracotta)', paddingLeft: '0.9rem',
                          }}>
                            {rich.realWorld}
                          </p>
                        </div>
                      )}

                      {/* Why you need this */}
                      {!rich?.realWorld && (
                        <p style={{
                          fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7,
                          marginBottom: '1.2rem',
                          borderLeft: '2px solid var(--parchment)', paddingLeft: '0.9rem',
                        }}>
                          {lesson ? 'Work through the diagram, try the decision and compare it with the Python example.' : skill.why}
                        </p>
                      )}

                      {/* Key takeaways */}
                      {rich?.takeaways && (
                        <div style={{ marginBottom: '1.5rem' }}>
                          <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.55rem' }}>
                            Key takeaways
                          </p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {rich.takeaways.map((t, idx) => (
                              <div key={idx} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                                <span style={{
                                  fontFamily: "'Lora', serif", fontSize: '0.95rem', fontWeight: 700,
                                  color: 'var(--terracotta)', flexShrink: 0, lineHeight: 1.6,
                                }}>
                                  {idx + 1}.
                                </span>
                                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                  {t}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Topics with checkboxes */}
                      <div style={{ marginBottom: '1.5rem' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.7rem' }}>
                          What to learn
                        </p>

                        {rich?.topics ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
                            {rich.topics.map((topic: RichTopic) => {
                              const topicKey  = `${path.id}:${skill.id}:${topic.id}`;
                              const isChecked = !!topics[topicKey];
                              const isNew     = justChecked === topicKey;

                              return (
                                <div key={topic.id}>
                                  {/* Topic row */}
                                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    {/* Topic checkbox */}
                                    <button
                                      onClick={() => toggleTopic(topicKey)}
                                      aria-label={isChecked ? `Uncheck ${topic.text}` : `Check off ${topic.text}`}
                                      style={{
                                        width: '17px', height: '17px',
                                        borderRadius: '4px', flexShrink: 0,
                                        marginTop: '2px',
                                        border: isChecked ? 'none' : '2px solid var(--brown-light)',
                                        background: isChecked ? 'var(--sage)' : 'transparent',
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        padding: 0,
                                        transition: 'background 0.15s, border 0.15s',
                                      }}
                                    >
                                      {isChecked && (
                                        <svg
                                          className={isNew ? 'topic-check-appear' : ''}
                                          width="9" height="9" viewBox="0 0 12 12" fill="none"
                                        >
                                          <polyline className="check-draw" points="2,6 5,9 10,3"
                                            stroke="white" strokeWidth="2.2"
                                            strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                      )}
                                    </button>

                                    {/* Topic label + detail */}
                                    <div style={{ flex: 1 }}>
                                      <span style={{
                                        fontSize: '0.88rem', fontWeight: 600,
                                        color: isChecked ? 'var(--text-muted)' : 'var(--brown-dark)',
                                        textDecoration: isChecked ? 'line-through' : 'none',
                                        textDecorationColor: 'var(--text-muted)',
                                        transition: 'color 0.2s',
                                      }}>
                                        {topic.text}
                                      </span>
                                      <p style={{
                                        fontSize: '0.82rem', color: 'var(--text-secondary)',
                                        lineHeight: 1.7, marginTop: '0.3rem', marginBottom: 0,
                                      }}>
                                        {lesson && topic.id === 'trace' ? 'Explore each step, then choose a response.' : topic.detail}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Code example */}
                                  {lesson && topic.id === 'trace' ? (
                                    <Coach lesson={lesson} onSolve={() => solve(skill.id)}
                                      next={nextDecision ? () => showDecision(nextDecision.id) : undefined} />
                                  ) : topic.example && topic.id === 'worked-practice' ? (
                                    <WorkedPractice id={skill.id} example={topic.example}
                                      onSolve={() => solve(skill.id)}
                                      next={nextDecision ? () => showDecision(nextDecision.id) : undefined} />
                                  ) : topic.example && (
                                    <div style={{ marginLeft: '1.65rem' }}>
                                      <pre style={{
                                        background: 'var(--brown-dark)',
                                        color: 'var(--cream)',
                                        padding: '0.9rem 1.1rem',
                                        borderRadius: '8px',
                                        fontSize: '0.76rem',
                                        lineHeight: 1.65,
                                        overflowX: 'auto',
                                        fontFamily: "'Courier New', Courier, monospace",
                                        margin: 0,
                                        whiteSpace: lesson || topic.format === 'interview' ? 'pre-wrap' : 'pre',
                                        overflowWrap: 'anywhere',
                                      }}>
                                        <code>{topic.example}</code>
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          /* Fallback: plain topic list if no rich content */
                          <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            {skill.topics.map(t => (
                              <li key={t} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Resources */}
                      <div style={{ marginBottom: '1.4rem' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                          Resources
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          {skill.resources.map(r => (
                            <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer"
                              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                              <span style={{
                                fontSize: '0.65rem', padding: '0.1em 0.45em', borderRadius: '3px',
                                background: r.free ? 'var(--parchment)' : 'rgba(200,138,20,0.08)',
                                color: r.free ? 'var(--text-secondary)' : 'var(--gold)',
                                fontWeight: 600, flexShrink: 0, textTransform: 'uppercase',
                              }}>
                                {r.free ? 'free' : 'paid'}
                              </span>
                              <span style={{ fontSize: '0.86rem', color: 'var(--terracotta)' }}>{r.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>

                      {/* Project */}
                      <div style={{ marginBottom: '1.4rem' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
                          Optional practice
                        </p>
                        <p style={{
                          fontSize: '0.87rem', color: 'var(--brown-mid)', lineHeight: 1.65,
                          borderLeft: '2px solid var(--sage)', paddingLeft: '0.9rem',
                        }}>
                          {skill.project}
                        </p>
                      </div>

                      {/* Concept Diagram */}
                      {(() => {
                        const cacheKey = `${path.id}:${skill.id}`;
                        const img = diagrams[cacheKey];
                        const loading = diagramLoading === cacheKey;
                        return (
                          <div style={{ marginBottom: '1.4rem' }}>
                            {img ? (
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                  <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
                                    Concept Diagram
                                  </p>
                                  <button
                                    onClick={() => {
                                      const updated = { ...loadDiagramCache() };
                                      delete updated[cacheKey];
                                      saveDiagramCache(updated);
                                      setDiagrams(updated);
                                    }}
                                    style={{ background: 'none', border: 'none', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                                  >
                                    regenerate
                                  </button>
                                </div>
                                <MermaidDiagram chart={img} />
                              </div>
                            ) : (
                              <button
                                onClick={() => generateDiagram(skill)}
                                disabled={loading || !user}
                                style={{
                                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                                  background: loading ? 'var(--parchment)' : 'rgba(192,40,28,0.06)',
                                  border: '1px dashed var(--parchment)',
                                  borderRadius: '8px', padding: '0.5rem 0.9rem',
                                  fontSize: '0.82rem', fontWeight: 600,
                                  color: loading ? 'var(--text-muted)' : 'var(--terracotta)',
                                  cursor: loading || !user ? 'default' : 'pointer',
                                  fontFamily: 'inherit',
                                }}
                              >
                                {loading ? '⏳ Generating…' : '✨ Generate diagram'}
                              </button>
                            )}
                            {diagramError && diagramLoading === null && (
                              <p style={{ fontSize: '0.75rem', color: 'var(--terracotta)', margin: '0.3rem 0 0' }}>{diagramError}</p>
                            )}
                          </div>
                        );
                      })()}

                      {/* Review dots */}
                      {progress[skill.id]?.review_count > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Reviews:</span>
                          {[0, 1, 2, 3, 4].map(j => (
                            <div key={j} style={{
                              width: '7px', height: '7px', borderRadius: '50%',
                              background: j < (progress[skill.id]?.review_count ?? 0)
                                ? 'var(--terracotta)' : 'var(--parchment)',
                            }} />
                          ))}
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {progress[skill.id]?.review_count}/5 to master
                          </span>
                        </div>
                      )}

                      {/* Actions */}
                      {user && status !== 'not_started' && (
                        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                          {(status === 'learning' || status === 'needs_review') && (
                            <button onClick={() => toggleCheck(skill)} disabled={isBusy} style={{
                              background: 'var(--terracotta)', color: 'white', border: 'none',
                              borderRadius: '7px', padding: '0.4rem 1rem',
                              fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer',
                            }}>
                              {isBusy ? 'Saving…' : 'Mark as reviewed'}
                            </button>
                          )}
                          <button onClick={async () => {
                            clearReview(path.id, skill.id);
                            await supabase.from('skill_progress')
                              .delete()
                              .eq('user_id', user.id).eq('path_id', path.id).eq('skill_id', skill.id);
                            await loadProgress();
                          }} style={{
                            background: 'none', border: '1px solid var(--parchment)',
                            borderRadius: '7px', padding: '0.4rem 0.8rem',
                            fontSize: '0.82rem', color: 'var(--text-muted)', cursor: 'pointer',
                          }}>
                            Reset
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
