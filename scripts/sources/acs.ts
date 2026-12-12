/**
 * ACS TechCareers — official RSS feed of Australian tech roles.
 *   https://techcareers.acs.org.au/rss/jobs
 */

import Parser from 'rss-parser';
import { load as cheerioLoad } from 'cheerio';
import type { RawSourceJob } from './types';

const parser = new Parser({ timeout: 20000 });

export async function scrapeACS(): Promise<RawSourceJob[]> {
  const feed = await parser.parseURL('https://techcareers.acs.org.au/rss/jobs');
  const out: RawSourceJob[] = [];
  for (const item of feed.items ?? []) {
    const title   = item.title?.replace(/\s*\|.*$/, '').trim() ?? '';
    const company = item.title?.match(/\|\s*(.+)$/)?.[1]?.trim() ?? 'ACS Partner';
    const url     = item.link ?? '';
    if (!title || !url) continue;
    const $ = cheerioLoad(item.content ?? item.summary ?? '');
    out.push({
      source:      'acs',
      externalId:  item.guid ?? url,
      title,
      company,
      location:    $('.location').text().trim() || 'Australia',
      url,
      description: $('body').text().replace(/\s+/g, ' ').trim(),
      salary:      $('.salary').text().trim() || null,
      created:     item.isoDate ?? item.pubDate ?? null,
    });
  }
  console.log(`  ACS RSS: ${out.length} listings`);
  return out;
}
