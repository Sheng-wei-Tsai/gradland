import { readFileSync, readdirSync, statSync } from 'node:fs';
import { expect, it } from 'vitest';
import matter from 'gray-matter';

const issues = readdirSync('content/githot').filter(file => /^\d{4}-\d{2}-\d{2}\.md$/.test(file) && file >= '2026-12-25.md');

it.each(issues)('%s teaches two different repos with one local recording each', file => {
  const { content } = matter(readFileSync(`content/githot/${file}`, 'utf8'));
  const sections = content.split(/^## /m).slice(1);
  expect(sections).toHaveLength(2);
  const repos = new Set<string>();
  const videos = new Set<string>();
  sections.forEach((section, index) => {
    const repo = section.match(/^([12])\. \[([\w.-]+\/[\w.-]+)\]\(https:\/\/github\.com\/\2\)/);
    expect(repo?.[1]).toBe(String(index + 1));
    repos.add(repo![2].toLowerCase());
    const links = [...section.matchAll(/^\[.+?\]\((\/githot\/[\w-]+\.mp4)\)$/gm)];
    expect(links).toHaveLength(1);
    const video = links[0][1];
    expect(video).toMatch(/^\/githot\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.mp4$/);
    expect(video.startsWith('/githot/' + file.slice(0, 10) + '-')).toBe(true);
    expect(statSync('public' + video).size).toBeGreaterThan(0);
    videos.add(video);
  });
  expect(repos.size).toBe(2);
  expect(videos.size).toBe(2);
});
