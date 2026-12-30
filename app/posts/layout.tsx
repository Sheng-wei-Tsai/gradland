import SectionIntro from '@/components/SectionIntro';
import { getAllPosts, getAllDigests, getAllGithot, getAllAINews, getAllVisaNews, getAllCareerEdge, getAllClaudeCode } from '@/lib/posts';
import { STARTER_DIAGRAMS } from '@/data/starter-diagrams';
import PostsTabs from '@/components/PostsTabs';

export default function PostsLayout({ children }: { children: React.ReactNode }) {
  const posts    = getAllPosts();
  const digests  = getAllDigests();
  const githot   = getAllGithot();
  const ainews   = getAllAINews();
  const visanews = getAllVisaNews();

  const careerEdge = getAllCareerEdge();

  const total = posts.length + digests.length + githot.length + ainews.length + visanews.length + careerEdge.length + getAllClaudeCode().length;

  const counts = {
    '/posts':           careerEdge.length + visanews.length,
    '/posts/all':       total,
    '/posts/career-edge': careerEdge.length,
    '/posts/blog':      posts.length,
    '/posts/diagram':   STARTER_DIAGRAMS.length,
    '/posts/research':  digests.length,
    '/posts/githot':    githot.length,
    '/posts/ai-news':   ainews.length,
    '/posts/visa-news': visanews.length,
  };

  return (
    <div className="guide-page">
      <SectionIntro title="The Gradland journal" scene="wattle">
        Career articles and visa news for IT job seekers in Australia. AI and developer stories have their own tabs.
      </SectionIntro>

      <PostsTabs counts={counts} />

      {children}
    </div>
  );
}
