import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { commitAndPublish } from './lib/git-publish';
import { fetchAll } from './fetch-digest';
import { filterItems } from './filter';
import { summarizeAll } from './summarize';
import { writeDigestPost } from './generate-post';
import { WEEK_DAYS, digestLinks, isWithinDays } from './lib/weekly';

/** Links from digests published in the past week, so an off-schedule run doesn't repeat them. */
function recentlyCovered(dir: string): Set<string> {
  if (!fs.existsSync(dir)) return new Set();
  return new Set(fs.readdirSync(dir)
    .filter(f => isWithinDays(f.match(/^(\d{4}-\d{2}-\d{2})\.mdx?$/)?.[1], WEEK_DAYS))
    .flatMap(f => digestLinks(fs.readFileSync(path.join(dir, f), 'utf8'))));
}

async function main() {
  console.log('🚀 AI Research Digest pipeline\n');

  // 0. Skip if today's digest already exists (prevents duplicate on double-run)
  const todayStr = new Date().toISOString().split('T')[0];
  const digestPath = path.join(process.cwd(), 'content', 'digests', `${todayStr}.md`);
  if (fs.existsSync(digestPath)) {
    console.log(`✅ Digest for ${todayStr} already exists — skipping.`);
    process.exit(0);
  }

  // 1. Fetch the past week from curated high-quality sources
  const covered = recentlyCovered(path.dirname(digestPath));
  const items = (await fetchAll()).filter(i => !covered.has(i.link));
  if (items.length === 0) {
    console.error('No items fetched. Check your network / source URLs.');
    process.exit(1);
  }

  // 2. Filter — rule-based scoring + Claude quality gate
  const quality = await filterItems(items);
  if (quality.length === 0) {
    console.error('No items passed the quality gate. Try again later.');
    process.exit(1);
  }

  // 3. Summarize — cap at 6 so it stays readable
  const topItems = quality.slice(0, 6);
  const entries  = await summarizeAll(topItems);

  // 4. Write digest post (.md so Obsidian can open it)
  const filePath = writeDigestPost(entries);

  // 5. Commit + publish (direct to main, or via auto-merge PR under branch protection)
  const dateStr = new Date().toISOString().split('T')[0];
  console.log('\n\u{1F4E4} Publishing to GitHub...');
  await commitAndPublish({ add: [filePath], message: `digest: AI Research Digest ${dateStr}` });

  console.log('\n✅ Digest pipeline complete!');
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Pipeline failed:', err);
    process.exit(1);
  });
