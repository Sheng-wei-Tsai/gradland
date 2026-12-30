import fs from 'node:fs';
import axios from 'axios';
import { recentlyFeaturedRepos, type GithubRepo } from './lib/githot-select';

// Discovery only. A repo needs a tested workflow and a recording before it
// can become part of a two-repo issue. Never publish straight from search.
async function main() {
  const now = new Date();
  const directory = 'content/githot';
  const recent = recentlyFeaturedRepos(fs.readdirSync(directory)
    .filter(file => /^\d{4}-\d{2}-\d{2}\.md$/.test(file))
    .map(file => ({ date: file.slice(0, 10), body: fs.readFileSync(`${directory}/${file}`, 'utf8') })), now, 90);
  const token = process.env.GITHUB_TOKEN;
  const { data } = await axios.get<{ items: GithubRepo[]; incomplete_results: boolean }>(
    'https://api.github.com/search/repositories', {
      params: { q: 'topic:agent-skills fork:false archived:false', sort: 'stars', order: 'desc', per_page: 100 },
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      timeout: 20000,
    });
  if (data.incomplete_results || !data.items.length) throw new Error('Incomplete GitHub search');
  const snapshot = data.items.map(({ full_name, stargazers_count, pushed_at }) => ({
    full_name, stargazers_count, pushed_at, recentlyFeatured: recent.has(full_name.toLowerCase()),
  }));
  const eligible = snapshot.filter(repo => !repo.recentlyFeatured);
  const report = [
    `## GitHot · agent-skills · ${now.toISOString().slice(0, 10)} UTC`,
    'Choose two for a shared exercise. Total stars at capture, excluding the last 90 days of coverage.',
    '',
    ...eligible.map(repo => `- [${repo.full_name}](https://github.com/${repo.full_name}) · ${repo.stargazers_count} stars`),
  ].join('\n') + '\n';
  const output = process.argv.find(arg => arg.startsWith('--out='))?.slice(6);
  if (output) fs.writeFileSync(output, report);
  const json = process.argv.find(arg => arg.startsWith('--snapshot='))?.slice(11);
  if (json) fs.writeFileSync(json, JSON.stringify({ capturedAt: now.toISOString(), repositories: snapshot }, null, 2));
  console.log(report);
  if (eligible.length < 2) throw new Error('Fewer than two eligible repositories');
}

main().catch(error => {
  console.error(axios.isAxiosError(error) ? error.message : String(error));
  process.exitCode = 1;
});
