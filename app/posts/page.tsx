import { getAllCareerEdge, getAllVisaNews } from '@/lib/posts';
import BlogList from '@/components/BlogList';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Career and visa articles — Gradland',
  description: 'Interview, resume and visa reading for international IT graduates looking for work in Australia.',
};

/** Career and visa articles only. /posts/all lists everything else as well. */
export default function PostsPage() {
  const posts = [...getAllCareerEdge(), ...getAllVisaNews()].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return <BlogList posts={posts} tags={[]} />;
}
