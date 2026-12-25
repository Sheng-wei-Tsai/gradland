import { getAllGithot } from '@/lib/posts';
import BlogList from '@/components/BlogList';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GitHub Hot',
  description: 'Two popular agent-skills projects per issue, with video walkthroughs and commands you can try yourself.',
};

export default function PostsGithotPage() {
  const githot = getAllGithot();
  return <BlogList posts={githot} tags={[]} />;
}
