import Parser from 'rss-parser';
import axios from 'axios';
import { WEEK_DAYS, isWithinDays, isoWeek } from './lib/weekly';

const parser = new Parser();

export interface FeedItem {
  source: string;
  title: string;
  link: string;
  summary: string;
  published: string;
}

// ── Curated high-quality essay & research sources ───────────────
// Every source here publishes substantive, peer-reviewed, or expert-written content only.
const ESSAY_FEEDS: { name: string; url: string; desc: string; linkPrefix?: string }[] = [
  {
    name: 'The Gradient',
    url:  'https://thegradient.pub/rss/',
    desc: 'Long-form essays by AI researchers — one of the best in the field',
  },
  {
    name: 'Ahead of AI',
    url:  'https://magazine.sebastianraschka.com/feed',
    desc: 'Sebastian Raschka — deep ML research breakdowns',
  },
  {
    // Anthropic publishes no RSS feed. This MIT-licensed community feed is rebuilt from
    // anthropic.com/research, so only links back to that site are accepted.
    name: 'Anthropic Research',
    url:  'https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_research.xml',
    desc: 'Original safety and capability research from Anthropic',
    linkPrefix: 'https://www.anthropic.com/',
  },
  {
    name: 'Google DeepMind',
    url:  'https://deepmind.google/blog/rss.xml',
    desc: 'Flagship research from DeepMind',
  },
  {
    name: 'OpenAI Research',
    url:  'https://openai.com/blog/rss.xml',
    desc: 'Research papers and technical posts from OpenAI',
  },
  {
    name: 'Google Research',
    url:  'https://research.google/blog/rss/',
    desc: 'Applied ML research from Google Brain / Research',
  },
  {
    name: 'AI Alignment Forum',
    url:  'https://www.alignmentforum.org/feed.xml',
    desc: 'Rigorous alignment and safety research essays',
  },
];

// ── Hugging Face Daily Papers ───────────────────────────────────
// Community-upvoted papers — trending = worth reading
interface HFPaper {
  paper: { title: string; id: string; summary: string; submittedOnDailyAt: string; upvotes: number };
}

async function fetchHFPapers(now: Date): Promise<FeedItem[]> {
  try {
    // The past 7 days touch two ISO weeks unless today is Sunday.
    const weeks = [...new Set([isoWeek(new Date(now.getTime() - (WEEK_DAYS - 1) * 86_400_000)), isoWeek(now)])];
    const pages = await Promise.all(weeks.map(week =>
      axios.get<HFPaper[]>('https://huggingface.co/api/daily_papers', { params: { week, limit: 100 }, timeout: 15000 })));

    return pages.flatMap(p => p.data)
      .filter(d => d.paper.upvotes >= 10)   // only papers with real community interest
      .filter(d => isWithinDays(d.paper.submittedOnDailyAt, WEEK_DAYS, now))
      .sort((a, b) => b.paper.upvotes - a.paper.upvotes)
      .slice(0, 8)
      .map(d => ({
        source:    'Hugging Face Papers',
        title:     d.paper.title,
        link:      `https://huggingface.co/papers/${d.paper.id}`,
        summary:   d.paper.summary,
        published: d.paper.submittedOnDailyAt,
      }));
  } catch (err) {
    console.warn('⚠️  Could not fetch HF daily papers:', (err as Error).message);
    return [];
  }
}

// ── RSS feed fetcher ─────────────────────────────────────────────
async function fetchRSS({ name, url, linkPrefix = '' }: (typeof ESSAY_FEEDS)[number], now: Date, max = 6): Promise<FeedItem[]> {
  try {
    // deepmind.google sometimes sends gzip that nobody asked for. axios unpacks it; parser.parseURL doesn't.
    const { data } = await axios.get<string>(url, { responseType: 'text', timeout: 20000 });
    const feed = await parser.parseString(data);
    return feed.items
      .map(item => ({
        source:    name,
        title:     item.title ?? 'Untitled',
        link:      item.link ?? '',
        summary:   item.contentSnippet ?? item.content ?? '',
        published: item.isoDate ?? item.pubDate ?? '',
      }))
      .filter(item => item.link.startsWith(linkPrefix) && isWithinDays(item.published, WEEK_DAYS, now))
      .slice(0, max);
  } catch (err) {
    console.warn(`⚠️  Could not fetch ${name}:`, (err as Error).message);
    return [];
  }
}

// ── Hacker News — top trending stories (Algolia API) ────────────
// High points + high comments = the tech community is genuinely discussing it.
async function fetchHackerNews(now: Date): Promise<FeedItem[]> {
  try {
    const weekAgo = Math.floor(now.getTime() / 1000) - WEEK_DAYS * 86_400;
    const { data } = await axios.get('https://hn.algolia.com/api/v1/search', {
      params: {
        tags:           'story',
        numericFilters: `points>150,num_comments>30,created_at_i>${weekAgo}`,
        hitsPerPage:    10,
      },
      timeout: 10000,
    });

    return (data.hits as Array<{
      title:       string;
      url:         string | null;
      story_text:  string | null;
      points:      number;
      num_comments: number;
      created_at:  string;
    }>)
      .filter(h => h.url)   // skip Ask HN / text-only posts
      .map(h => ({
        source:    'Hacker News',
        title:     h.title,
        link:      h.url!,
        summary:   h.story_text ?? `${h.points} points · ${h.num_comments} comments on Hacker News`,
        published: h.created_at,
      }));
  } catch (err) {
    console.warn('⚠️  Could not fetch Hacker News:', (err as Error).message);
    return [];
  }
}

// ── Main export ──────────────────────────────────────────────────
/** Everything the sources published in the past 7 days. */
export async function fetchAll(now = new Date()): Promise<FeedItem[]> {
  console.log('🔍 Fetching high-quality AI sources...\n');

  const [rssResults, hfPapers, hnStories] = await Promise.all([
    Promise.all(ESSAY_FEEDS.map(f => fetchRSS(f, now))),
    fetchHFPapers(now),
    fetchHackerNews(now),
  ]);

  const all = [...rssResults.flat(), ...hfPapers, ...hnStories]
    .filter(item => isWithinDays(item.published, WEEK_DAYS, now));
  console.log(`✅ Fetched ${all.length} items from ${ESSAY_FEEDS.length + 2} sources`);
  return all;
}
