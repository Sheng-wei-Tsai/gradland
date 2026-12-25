'use client';
import SectionIntro from '@/components/SectionIntro';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import type { SkillPath } from '@/lib/skill-paths';
import { guides } from '@/lib/learn-hiring';
import { Glyph } from './Flow';
import PathArt from './PathArt';
import PathProgress from './PathProgress';

const LS_KEY = 'techpath_enrolled_paths';

// A few skills from each path in lib/skill-paths.ts that set the roles apart.
const PATH_TOOLS: Record<string, string[]> = {
  'junior-ai-engineer': ['Python', 'RAG', 'Tool use', 'Evaluation'],
  'junior-frontend':      ['HTML & CSS', 'React', 'TypeScript', 'Web performance'],
  'junior-fullstack':     ['React', 'Node.js', 'PostgreSQL', 'Docker'],
  'junior-backend':       ['Python', 'FastAPI', 'PostgreSQL', 'System design'],
  'junior-data-engineer': ['SQL', 'Airflow', 'dbt', 'Spark'],
  'junior-devops':        ['Linux', 'Kubernetes', 'AWS', 'Terraform'],
};

const EXTRA_TOOLS = [
  { id: 'tools-core', title: 'Technical practice', tools: [
    { href: '/learn/github',      label: 'GitHub skills',        desc: 'Practise the Git and GitHub tasks you’ll use at work.' },
    { href: '/learn/diagrams',    label: 'System design diagrams', desc: 'Browse visual explanations for interviews.' },
    { href: '/learn/youtube',     label: 'YouTube study guides', desc: 'Turn a video into notes and a quiz.' },
  ] },
  { id: 'tools-ai', title: 'AI coding and workflows', tools: [
    { href: '/learn/claude-code', label: 'Claude Code guide',    desc: 'Learn to work with an AI coding tool.' },
    { href: '/learn/claude-lab',  label: 'Claude lab',           desc: 'Practise Claude Code commands in a terminal.' },
    { href: '/learn/ai-engineer', label: 'AI engineer lab',      desc: 'Practise building AI workflows.' },
  ] },
];

/** "Weeks 5–10" → 6, so each stage is drawn in proportion to its length. */
function phaseWeeks(duration: string): number {
  const [from, to] = (duration.match(/\d+/g) ?? []).map(Number);
  return from && to ? to - from + 1 : 1;
}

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
  const { user, loading } = useAuth();
  const tools = useRef<HTMLDetailsElement>(null);

  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState<string[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;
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
  }, [user, paths, loading]);

  async function enroll(pathId: string) {
    if (enrolling) return;
    setError('');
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

  const curriculum = paths.map(path => path.phases.flatMap(phase => phase.skills));
  const uniqueLessons = new Map(curriculum.flat().map(skill => [skill.id, skill.name]));
  const sharedLessons = [...uniqueLessons].filter(([id]) =>
    curriculum.filter(skills => skills.some(skill => skill.id === id)).length > 1
  );

  return (
    <div className="guide-page learn-index">
      <SectionIntro title="Choose a career path" scene="hills">
        Choose from {paths.length} junior IT paths. Try a decision, ask for a hint and build a project you can explain in an interview.
        <span className="learn-shortcuts">
          <a href="#study-tools" onClick={event => {
            const panel = tools.current;
            if (!panel) return;
            // A native fragment entry can leave the course visible after Back in the App Router.
            event.preventDefault();
            panel.open = true;
            panel.querySelector('summary')?.focus({ preventScroll: true });
            panel.scrollIntoView({ block: 'start' });
          }}>
            Study tools <span aria-hidden="true">↓</span>
          </a>
          <Link href="/interview-prep">Practise an interview <span aria-hidden="true">→</span></Link>
        </span>
      </SectionIntro>
      <Link className="engineer-entry" href="/learn/junior-ai-engineer">
        <span className="engineer-preview" aria-hidden="true"><Glyph icon="message"/>→<Glyph icon="search"/>→<Glyph icon="check"/></span>
        <span><strong>Build your first AI assistant</strong><span>Follow one job advert through nine guided lessons, from raw data to a release decision.</span></span>
        <b>Preview course →</b>
      </Link>
      {sharedLessons.length > 0 && (
        <details className="learn-common">
          <summary>Combining paths? Reuse {sharedLessons.length} shared lessons</summary>
          <p>Keep one repository for the tracker. Reuse the work below and try each role’s milestone with it. Progress is tracked separately for each path.</p>
          {paths.map((path, index) => {
            const shared = sharedLessons.filter(([id]) => curriculum[index].some(skill => skill.id === id));
            return shared.length > 0 && <p key={path.id}><strong>{path.title.replace('Junior ', '')}</strong> · {shared.map(([, name]) => name).join(', ')}</p>;
          })}
        </details>
      )}
      {error && <p role="alert">{error}</p>}
      <section className="learn-paths" aria-label="Learning paths">
        {paths.map(path => {
          const saved = !!enrolled?.includes(path.id);
          return (
            <button key={path.id} type="button" className="learn-path" disabled={enrolled === null || !!enrolling} onClick={() => enroll(path.id)}
              aria-labelledby={`${path.id}-title ${path.id}-action`} aria-describedby={`${path.id}-about ${path.id}-legs`}>
              <PathArt pathId={path.id} />
              <span className="learn-path-title" id={`${path.id}-title`}>{path.title}</span>
              <span className="learn-path-about" id={`${path.id}-about`}>
                <span>{guides[path.id.replace(/^junior-/, '')].project}</span>{' '}
                {PATH_TOOLS[path.id] && (
                  <span className="learn-path-tools">
                    {PATH_TOOLS[path.id].map(tool => <span key={tool}>{tool}{' '}</span>)}
                  </span>
                )}
                <span className="learn-path-meta">
                  <span>{path.phases.flatMap(phase => phase.skills).length} skills · Suggested pace {path.timeline}</span>{' '}
                  <PathProgress path={path} />
                </span>
              </span>
              <span className="learn-legs" id={`${path.id}-legs`}>
                {path.phases.map(phase => (
                  <span key={phase.id} className="learn-leg" style={{ flexGrow: phaseWeeks(phase.duration) }}>
                    <span className="learn-leg-title">{phase.title}</span>{' '}
                    <span className="learn-leg-weeks">{phase.duration}</span>{' '}
                  </span>
                ))}
              </span>
              {enrolled === null
                ? <span className="learn-path-action is-loading" id={`${path.id}-action`} role="status" aria-label="Loading saved paths" />
                : <span className={`learn-path-action${saved ? ' is-saved' : ''}`} id={`${path.id}-action`}>
                    {enrolling === path.id ? 'Opening…' : saved ? 'Continue →' : 'Start →'}
                  </span>}
            </button>
          );
        })}
      </section>
      <details className="learn-kit learn-help">
        <summary>How to use a path</summary>
        <p>Pick a skill, try its project and explain one decision you made. Revisit it at spaced intervals.
          You can tick off checklist items as you go. Reading topics are included in the topic total.</p>
      </details>
      <details className="learn-kit" id="study-tools" ref={tools}>
        <summary>More study tools</summary>
        <div className="learn-kit-groups">
          {EXTRA_TOOLS.map(group => (
            <section key={group.id} aria-labelledby={group.id}>
              <h2 id={group.id}>{group.title}</h2>
              <ul>
                {group.tools.map(tool => (
                  <li key={tool.href}>
                    <Link href={tool.href}><strong>{tool.label}</strong> <span>{tool.desc}</span></Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </div>
  );
}
