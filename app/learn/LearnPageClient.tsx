'use client';
import SectionIntro from '@/components/SectionIntro';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import type { SkillPath } from '@/lib/skill-paths';
import PathProgress from './PathProgress';

const LS_KEY = 'techpath_enrolled_paths';

const EXTRA_TOOLS = [
  { href: '/learn/github',      label: 'GitHub skills',        desc: 'Practise the Git and GitHub tasks you’ll use at work.' },
  { href: '/learn/diagrams',    label: 'System design diagrams', desc: 'Browse visual explanations for interviews.' },
  { href: '/learn/youtube',     label: 'YouTube study guides', desc: 'Turn a video into notes and a quiz.' },
  { href: '/learn/claude-code', label: 'Claude Code guide',    desc: 'Learn to work with an AI coding tool.' },
  { href: '/learn/claude-lab',  label: 'Claude lab',           desc: 'Practise Claude Code commands in a terminal.' },
  { href: '/learn/ai-engineer', label: 'AI engineer lab',      desc: 'Practise building AI workflows.' },
];

function getEnrolledLocal(): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(LS_KEY) ?? '[]');
    return Array.isArray(data) ? data.filter(id => typeof id === 'string') : [];
  } catch { return []; }
}
function saveEnrolledLocal(paths: string[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(paths)); } catch { /* SSR/private */ }
}

export default function LearnPageClient({ paths }: { paths: SkillPath[] }) {
  const router = useRouter();
  const { user } = useAuth();

  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState<string[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const local = getEnrolledLocal().filter(id => paths.some(path => path.id === id));
    setError('');
    if (!user) {
      setEnrolled(local);
      return;
    }
    setEnrolled(null);
    const userId = user.id;
    async function load() {
      if (local.length) {
        const { error } = await supabase.from('user_active_paths')
          .upsert(local.map(path_id => ({ user_id: userId, path_id })), { onConflict: 'user_id,path_id', ignoreDuplicates: true });
        if (error) throw error;
        if (active) saveEnrolledLocal([]);
      }
      const { data, error } = await supabase.from('user_active_paths').select('path_id').eq('user_id', userId).limit(20);
      if (error) throw error;
      if (active) setEnrolled(data.map(row => row.path_id));
    }
    load().catch(() => {
      if (!active) return;
      setEnrolled(local);
      setError('Saved paths could not be loaded. You can still choose a path below.');
    });
    return () => { active = false; };
  }, [user, paths]);

  async function enroll(pathId: string) {
    if (enrolling) return;
    setEnrolling(pathId);
    if (user) {
      try {
        const { error } = await supabase.from('user_active_paths')
          .upsert({ user_id: user.id, path_id: pathId }, { onConflict: 'user_id,path_id', ignoreDuplicates: true });
        if (error) throw error;
      } catch {
        setError('Could not save this path. Select it again to retry.');
        setEnrolling(null);
        return;
      }
    } else {
      saveEnrolledLocal([...new Set([...getEnrolledLocal(), pathId])]);
    }
    router.push(`/learn/${pathId}`);
  }

  return (
    <div className="guide-page">
      <SectionIntro title="Core skills by role" scene="hills">
        Pick a path, build a small project and explain one decision you made.
        {' '}<Link href="/interview-prep">Practise an interview</Link>
      </SectionIntro>
      {error && <p role="alert">{error}</p>}
      <section className="practice-list" aria-label="Learning paths">
        {paths.map(path => (
          <article key={path.id}>
            <button type="button" className="practice-choice" disabled={!!enrolling} onClick={() => enroll(path.id)}>
              <span className="practice-title">{path.title}</span>
              <span>{path.description}</span>
              <span className="practice-meta">
                {path.phases.flatMap(phase => phase.skills).length} skills · Suggested pace {path.timeline}
                <span style={{ display: 'block' }}><PathProgress pathId={path.id} /></span>
              </span>
              {enrolled === null
                ? <span className="practice-action" role="status" aria-label="Loading saved paths" style={{ width: '4rem', height: '1rem', background: 'var(--parchment)' }} />
                : <span className="practice-action">{enrolling === path.id ? 'Opening…' : enrolled.includes(path.id) ? 'Continue →' : 'Start →'}</span>}
            </button>
          </article>
        ))}
      </section>
      <details className="insights-details">
        <summary>How to use a path</summary>
        <p>Check off topics you can explain, try the project, then revisit skills at spaced intervals.
          Use the progress count to choose what to study next.</p>
      </details>
      <details className="learn-extras">
        <summary>More study tools</summary>
        <ul>
          {EXTRA_TOOLS.map(tool => (
            <li key={tool.href}><Link href={tool.href}>{tool.label}</Link> {tool.desc}</li>
          ))}
        </ul>
      </details>

    </div>
  );
}
