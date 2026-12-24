'use client';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import type { SkillPath } from '@/lib/skill-paths';
import { SKILL_CONTENT } from '@/lib/skill-content';

const TOPIC_KEY = 'skill_topics_checked';

// PathTracker renders a checklist only for topics with rich content.
function topicSummary(path: SkillPath) {
  const checklist = new Set<string>();
  let total = 0;
  for (const skill of path.phases.flatMap(phase => phase.skills)) {
    const topics = SKILL_CONTENT[skill.id]?.topics;
    total += topics?.length ?? skill.topics.length;
    topics?.forEach(topic => checklist.add(`${skill.id}:${topic.id}`));
  }
  return { checklist, total };
}

export default function PathProgress({ path }: { path: SkillPath }) {
  const { user, loading } = useAuth();
  const [checked, setChecked] = useState<number | 'error' | null>(null);
  const { checklist, total } = useMemo(() => topicSummary(path), [path]);
  const userId = user?.id;

  useEffect(() => {
    if (loading || !checklist.size) return;
    let active = true;
    setChecked(null);

    async function countChecked() {
      if (!userId) {
        const stored = JSON.parse(localStorage.getItem(TOPIC_KEY) ?? '{}');
        return [...checklist].filter(key => stored?.[`${path.id}:${key}`] === true).length;
      }
      const { data, error } = await supabase.from('skill_progress')
        .select('skill_id, checked_topics')
        .eq('user_id', userId)
        .eq('path_id', path.id)
        .limit(100);
      if (error || !data) throw new Error('Progress unavailable');
      const done = new Set<string>();
      for (const row of data) {
        for (const topic of row.checked_topics ?? []) {
          const key = `${row.skill_id}:${topic}`;
          if (checklist.has(key)) done.add(key);
        }
      }
      return done.size;
    }

    countChecked().then(
      count => { if (active) setChecked(count); },
      () => { if (active) setChecked('error'); },
    );
    return () => { active = false; };
  }, [userId, loading, checklist, path.id]);

  if (!checklist.size) return <span>{total} reading topics</span>;
  if (checked === null) return <span role="status" aria-label="Loading progress" className="learn-progress-loading" />;
  if (checked === 'error') return <span>{total} topics · Progress unavailable</span>;

  return (
    <span className={checked > 0 ? 'learn-checked' : undefined}>
      {total} topics · {checked} of {checklist.size} checklist items done
    </span>
  );
}
