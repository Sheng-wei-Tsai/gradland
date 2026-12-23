import { getAllCareerEdge } from '@/lib/posts';
import BlogList from '@/components/BlogList';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Career Edge — Gradland',
  description: 'Resume, interview and visa guides for international IT graduates looking for work in Australia, with sources.',
};

export default function PostsCareerEdgePage() {
  const careerEdge = getAllCareerEdge();
  return <BlogList posts={careerEdge} tags={[]} />;
}
