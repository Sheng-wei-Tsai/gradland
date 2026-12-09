import { getAllGithot } from '@/lib/posts';
import BlogList from '@/components/BlogList';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GitHub Hot — Gradland',
  description: "New GitHub repos gaining stars fastest, filtered for the languages AU tech employers hire for.",
};

export default function PostsGithotPage() {
  const githot = getAllGithot();
  return <BlogList posts={githot} tags={[]} />;
}
