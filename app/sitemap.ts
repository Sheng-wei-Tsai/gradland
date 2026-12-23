import { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au').replace(/\/$/, '');

function slugsFrom(dir: string): string[] {
  const full = path.join(process.cwd(), 'content', dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter(f => f.endsWith('.md') || f.endsWith('.mdx'))
    .map(f => f.replace(/\.(md|mdx)$/, ''));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL,                      lastModified: now, priority: 1.0 },
    { url: `${BASE_URL}/about`,           lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/posts`,           lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/posts/all`,       lastModified: now, priority: 0.6 },
    { url: `${BASE_URL}/posts/blog`,      lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/posts/research`,  lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/posts/githot`,    lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/posts/ai-news`,   lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/posts/visa-news`, lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/scam-alerts`,     lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/posts/career-edge`, lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/posts/claude-code`, lastModified: now, priority: 0.5 },
    { url: `${BASE_URL}/learn/claude-skills`, lastModified: now, priority: 0.5 },
    { url: `${BASE_URL}/learn/ai-engineer`, lastModified: now, priority: 0.5 },
    { url: `${BASE_URL}/jobs`,            lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/au-insights`,     lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/au-insights/salary-checker`, lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/au-insights/grad-programs`,  lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/visa-pathway`,    lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/interview-prep`,  lastModified: now, priority: 0.8 },
    { url: `${BASE_URL}/cover-letter`,    lastModified: now, priority: 0.7 },
    { url: `${BASE_URL}/resume-analyser/how-it-works`, lastModified: now, priority: 0.6 },
    { url: `${BASE_URL}/learn`,           lastModified: now, priority: 0.7 },
  ];

  const postRoutes = slugsFrom('posts').map(slug => ({
    url:          `${BASE_URL}/blog/${slug}`,
    lastModified: now,
    priority:     0.7 as const,
  }));

  const digestRoutes = slugsFrom('digests').map(slug => ({
    url:          `${BASE_URL}/digest/${slug}`,
    lastModified: now,
    priority:     0.5 as const,
  }));

  const githubRoutes = slugsFrom('githot').map(slug => ({
    url:          `${BASE_URL}/githot/${slug}`,
    lastModified: now,
    priority:     0.5 as const,
  }));

  const aiNewsRoutes = slugsFrom('ai-news').map(slug => ({
    url:          `${BASE_URL}/ai-news/${slug}`,
    lastModified: now,
    priority:     0.6 as const,
  }));

  const visaNewsRoutes = slugsFrom('visa-news').map(slug => ({
    url:          `${BASE_URL}/visa-news/${slug}`,
    lastModified: now,
    priority:     0.6 as const,
  }));

  const careerEdgeRoutes = slugsFrom('career-edge').map(slug => ({
    url:          `${BASE_URL}/career-edge/${slug}`,
    lastModified: now,
    priority:     0.7 as const,
  }));

  const claudeCodeRoutes = slugsFrom('claude-code').map(slug => ({
    url:          `${BASE_URL}/claude-code/${slug}`,
    lastModified: now,
    priority:     0.6 as const,
  }));

  const claudeSkillRoutes = slugsFrom('claude-skills').map(slug => ({
    url:          `${BASE_URL}/learn/claude-skills/${slug}`,
    lastModified: now,
    priority:     0.7 as const,
  }));

  return [...staticRoutes, ...postRoutes, ...digestRoutes, ...githubRoutes, ...aiNewsRoutes, ...visaNewsRoutes, ...careerEdgeRoutes, ...claudeCodeRoutes, ...claudeSkillRoutes];
}
