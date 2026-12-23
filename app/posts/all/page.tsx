import { getAllPosts, getAllDigests, getAllGithot, getAllAINews, getAllVisaNews, getAllCareerEdge, getAllClaudeCode, getAllTags } from '@/lib/posts';
import BlogList from '@/components/BlogList';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Every article — Gradland',
  description: 'Career articles, visa news, blog posts, AI research, GitHub trending and AI company news in one list.',
};

export default function PostsAllPage() {
  const posts      = getAllPosts();
  const digests    = getAllDigests();
  const githot     = getAllGithot();
  const ainews     = getAllAINews();
  const visanews   = getAllVisaNews();
  const careerEdge = getAllCareerEdge();
  const claudeCode = getAllClaudeCode();
  const tags       = getAllTags();

  const all = [...posts, ...digests, ...githot, ...ainews, ...visanews, ...careerEdge, ...claudeCode].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return <BlogList posts={all} tags={tags} />;
}
