---
title: "Someone Rewrote the Browser in 26 MB — What That Means for Your Portfolio"
date: "2026-12-31"
excerpt: "Blood Browser hit 5k GitHub stars this week: a full headless browser in one 26 MB file, no Chromium. Here's why that matters, and the scraping project I'd build to show it off in interviews."
tags: ["Web Scraping", "TypeScript", "Playwright", "Portfolio", "Automation"]
coverEmoji: "🕷️"
auto_generated: true
source_url: "https://github.com/context-dot-dev/blood-browser"
---

[Blood Browser](https://github.com/context-dot-dev/blood-browser) hit 5,600 GitHub stars this week. The pitch: a complete headless browser — HTML parsing, JavaScript execution, screenshots, Playwright compatibility — in a single 26 MB binary. No Chromium. No Electron. No hundred-megabyte dependency tree.

For comparison, Playwright alone pulls down ~200 MB of Chromium before you can run your first `page.goto()`.

Whether Blood Browser delivers on that promise long-term doesn't matter right now. What matters is *why it got traction so fast*: web automation is a genuinely sticky problem, and developers are hungry for lighter tools to solve it.

If you're building a portfolio for an Australian tech job, that tells you something.

## Why web scraping shows up in interviews

Scraping and automation sit at a weird intersection: they're not glamorous, but almost every real company does them. Price monitoring, competitor analysis, automated testing, job board aggregation, accessibility auditing — the use cases are everywhere.

In interviews, you won't be asked to build a browser from scratch. You will be asked things like:

- "How would you pull job postings from multiple sites into a unified dataset?"
- "Walk me through how you'd automate end-to-end tests for a form flow."
- "If a scraper was hitting rate limits, what would you change?"

These questions reveal whether you understand HTTP, session state, rate limiting, data normalisation, and error handling — not whether you can npm install Puppeteer.

## A scraper worth building

Here's a project I'd actually put in a portfolio: a job listing aggregator that hits two or three public job boards, deduplicates by company + role, and stores results in Postgres with a simple Next.js front end.

The interesting engineering is not the scraping itself — it's the surrounding system.

**Step 1 — Fetch with error handling you can explain**

```typescript
import { chromium } from 'playwright';

async function fetchJobListings(url: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.setExtraHTTPHeaders({
    'User-Agent': 'Mozilla/5.0 (compatible; portfolio-scraper/1.0)',
  });

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15_000 });
    await page.waitForSelector('[data-testid="job-card"]', { timeout: 5_000 });

    return await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-testid="job-card"]')).map(card => ({
        title: card.querySelector('h2')?.textContent?.trim() ?? '',
        company: card.querySelector('[data-company]')?.textContent?.trim() ?? '',
        location: card.querySelector('[data-location]')?.textContent?.trim() ?? '',
        url: (card.querySelector('a') as HTMLAnchorElement)?.href ?? '',
      }))
    );
  } finally {
    await browser.close();
  }
}
```

That `finally` block is the kind of detail interviewers notice. Browser instances left open accumulate — I've seen staging servers OOM from a scraper that only closed on success.

**Step 2 — Rate limit your requests**

```typescript
async function fetchWithDelay<T>(
  urls: string[],
  fetcher: (url: string) => Promise<T>,
  delayMs = 2_000
): Promise<T[]> {
  const results: T[] = [];
  for (const url of urls) {
    results.push(await fetcher(url));
    if (urls.indexOf(url) < urls.length - 1) {
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
  return results;
}
```

One request every 2 seconds won't set off any alarms. Hammering a site with 50 concurrent requests will, and explaining that in an interview means you understand the difference between *can scrape* and *should scrape*.

**Step 3 — Deduplication that holds up**

Normalise before comparing:

```typescript
function normaliseTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSameRole(a: JobListing, b: JobListing): boolean {
  return (
    a.company.toLowerCase() === b.company.toLowerCase() &&
    normaliseTitle(a.title) === normaliseTitle(b.title)
  );
}
```

"Senior Software Engineer (Contract)" and "Senior Software Engineer" are the same job. String equality misses it; normalised comparison catches it. Bring this up unprompted and you'll look like someone who's actually shipped a scraper rather than just read about one.

## What I'd build with this

**Job radar for a niche market.** Pick three job boards that target your audience — SEEK, LinkedIn, and one niche tech board — scrape weekly, deduplicate, and surface roles that appear on all three. The interview question this answers: *"Tell me about a side project where you had to work with messy or inconsistent data."*

**Automated accessibility checker.** Use Playwright to crawl your own (or a public) site and run axe-core accessibility checks on every page. Store results in Supabase, diff each run to show regressions, and display them in a dashboard. Interviewers building production apps care a lot about accessibility. The question this answers: *"How would you make sure a large site doesn't regress on accessibility?"*

Both projects are small enough to actually finish over a long weekend, specific enough to explain in detail, and practical enough that an interviewer can immediately see the value.

## My take

Blood Browser existing is a signal, not a tool you need to use today. It's written in a new language (Blood) that you'd have to learn from scratch, and it's early days. But the fact that it got 5,600 stars in a week tells you web automation is still a space where people feel pain.

The underlying skills — HTTP, DOM, error handling, rate limiting, data normalisation — are not going anywhere. Build the aggregator. Put it on GitHub. When you get asked "walk me through a project where you had to deal with unreliable external data," you'll have a concrete answer instead of a hypothetical one.

That's worth more than knowing about every tool that trended this week.
