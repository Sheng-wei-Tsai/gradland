import Link from 'next/link';
import { getAllPosts, getAllDigests, getAllGithot, getAllAINews, getAllVisaNews, getAllClaudeCode, getAllCareerEdge } from '@/lib/posts';
import PostCard from '@/components/PostCard';
import PostHeatmap from '@/components/PostHeatmap';
import HomepageHero from '@/components/HomepageHero';
import { createSupabaseService } from '@/lib/auth-server';

// Static generation — homepage reads only filesystem markdown files.
// Revalidate every hour so new posts appear without a full redeploy.
export const revalidate = 3600;

// Social proof is optional. Keep the public site available during a stats outage.
async function getHomepageStats() {
  const fallback = { resumeCount: 0, memberCount: 0 };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return fallback;
  try {
    const sb = createSupabaseService();
    const [resumes, members] = await Promise.all([
      sb.from('resume_analyses').select('id', { count: 'exact', head: true }).abortSignal(AbortSignal.timeout(4000)),
      sb.from('profiles').select('id', { count: 'exact', head: true }).abortSignal(AbortSignal.timeout(4000)),
    ]);
    return { resumeCount: resumes.count ?? 0, memberCount: members.count ?? 0 };
  } catch {
    console.warn('Homepage statistics unavailable');
    return fallback;
  }
}

export default async function HomePage() {
  const writing = getAllPosts();
  const posts = writing.slice(0, 3);
  const activity = [...writing, ...getAllDigests(), ...getAllGithot()];
  const allDates = activity.map(p => p.date.slice(0, 10));
  const totalContent = activity.length + getAllAINews().length + getAllVisaNews().length
    + getAllClaudeCode().length + getAllCareerEdge().length;

  const { resumeCount, memberCount } = await getHomepageStats();

  return (
    <HomepageHero
      resumeCount={resumeCount}
      memberCount={memberCount}
      contentCount={totalContent}
    >
      {/* Writing activity heatmap */}
      <PostHeatmap dates={allDates} />

      {/* ── Recent Posts ── */}
      {posts.length > 0 && (
        <section style={{ paddingBottom: '4rem' }}>
          <div style={{
            display: 'flex', alignItems: 'baseline',
            justifyContent: 'space-between', marginBottom: '1.5rem',
          }}>
            <h2 style={{
              fontFamily: "'Lora', serif", fontSize: '1.4rem',
              color: 'var(--brown-dark)', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <span style={{
                display: 'inline-block', width: '10px', height: '10px',
                background: 'var(--jade)', borderRadius: '999px',
                flexShrink: 0,
              }} />
              Recent writing
            </h2>
            <Link href="/posts" style={{
              fontSize: '0.88rem', color: 'var(--jade)',
              textDecoration: 'none', fontWeight: 600,
              borderBottom: '1.5px solid var(--jade)',
              paddingBottom: '1px',
            }}>
              All posts →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {posts.map((post, i) => <PostCard key={post.slug} post={post} index={i} />)}
          </div>
        </section>
      )}

    </HomepageHero>
  );
}
