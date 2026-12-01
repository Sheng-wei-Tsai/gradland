---
title: "Firecrawl: Clean Web Data for Your AI Apps"
date: "2026-12-01"
excerpt: "Scraping the web for AI agents used to mean wrestling with Puppeteer and HTML noise. Firecrawl gives you clean Markdown and structured JSON in a single TypeScript call."
tags: ["AI", "TypeScript", "Next.js", "Web Scraping"]
coverEmoji: "🔥"
auto_generated: true
source_url: "https://github.com/firecrawl/firecrawl"
---

If you've tried to feed live web content to an LLM, you've hit the same wall: raw HTML is a mess. You get nav bars, cookie banners, JavaScript payloads, and maybe the actual content buried somewhere in the middle. Cleaning that up yourself is a weekend you won't get back.

[Firecrawl](https://github.com/firecrawl/firecrawl) solves that one problem really well. You hand it a URL, it hands you clean Markdown — or structured JSON if you give it a schema. It hit 213k GitHub stars and is trending hard today, which tells me developers are finally treating "get clean web data into LLMs" as a first-class problem worth a proper tool.

## The basic pattern

Install the SDK:

```bash
npm install firecrawl
```

Scrape a page to Markdown:

```typescript
import { Firecrawl } from 'firecrawl';

const fc = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

const doc = await fc.scrape('https://example.com/job-posting', {
  formats: ['markdown'],
});

console.log(doc.markdown); // clean, LLM-ready text
```

That's it. No Puppeteer, no Cheerio, no HTML stripping. The output is what you'd actually paste into a prompt.

## Structured extraction

The more powerful feature is schema-guided extraction. Instead of Markdown, you get typed JSON:

```typescript
import { z } from 'zod';

const JobSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string(),
  salary: z.string().optional(),
  visa_sponsorship: z.boolean().optional(),
  skills: z.array(z.string()),
});

const result = await fc.scrape('https://seek.com.au/job/123456789', {
  formats: ['extract'],
  extract: { schema: JobSchema },
});

const job = result.extract; // typed as JobSchema
```

Firecrawl runs its own LLM pass on the page to map content to your schema. You skip the prompt-engineering step of telling your model how to parse HTML — it's already done.

## Crawling a whole site

For documentation ingestion or competitive research, you can crawl an entire domain:

```typescript
const docs = await fc.crawl('https://docs.example.com', {
  limit: 100,
  scrapeOptions: { formats: ['markdown'] },
});

// docs.data is an array of { markdown, metadata: { sourceURL, ... } }
const context = docs.data
  .map(d => `# ${d.metadata.sourceURL}\n${d.markdown}`)
  .join('\n\n---\n\n');
```

This is the pattern I'd use to build a "chat with the docs" feature. Crawl once, embed the chunks, query with cosine similarity. The SDK handles the async polling for you — it blocks until the crawl finishes.

## Search + scrape

There's also a search endpoint that returns full page content, not just links:

```typescript
const results = await fc.search('software engineer visa sponsorship Sydney 2026', {
  limit: 5,
});

for (const r of results.data.web) {
  console.log(r.title, r.url);
  console.log(r.markdown?.slice(0, 500));
}
```

Combine this with a streaming Claude call and you've got a grounded research agent that cites real sources — not hallucinated ones.

## Plugging it into a Next.js API route

In a server action or route handler:

```typescript
// app/api/analyse-company/route.ts
import { Firecrawl } from 'firecrawl';
import Anthropic from '@anthropic-ai/sdk';

const fc = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });
const anthropic = new Anthropic();

export async function POST(req: Request) {
  const { url } = await req.json();

  const page = await fc.scrape(url, { formats: ['markdown'] });

  const response = await anthropic.messages.create({
    model: 'claude-haiku-5-5',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `Analyse this company page for an international job seeker in Australia. Focus on visa sponsorship signals, tech stack, and team culture.\n\n${page.markdown}`,
    }],
  });

  return Response.json({ analysis: response.content[0].text });
}
```

Haiku on cleaned Markdown is fast and cheap. The expensive part is the scrape, not the inference.

## What I'd build with this

**Job market intelligence dashboard** — Crawl Seek and LinkedIn weekly, extract structured job data with the schema approach, track which companies are actively sponsoring 482 visas. Surface the patterns: which roles, which cities, which months see spikes.

**Automated company research before interviews** — Given a company URL, scrape their careers page, engineering blog, and GitHub org. Feed it to Claude and generate a "here's what matters if you're interviewing here" brief. Ten seconds instead of thirty minutes of tab-hopping.

**Salary benchmark tool** — Scrape the salary survey threads that appear on HN and Reddit quarterly, extract role/location/compensation triples into a structured dataset, and build a queryable index. The data exists; it's just scattered across forum posts.

---

The tool has been around for a couple of years but it's clearly finding its moment as more developers build AI agents that need live web data. The local dev mode (`Firecrawl Local`) runs the scrape and crawl features on your machine — no API key needed for prototyping, which removes the main friction point.

My reservation is the AGPL licence on the server code. If you're building a SaaS product and self-hosting, check that carefully. The hosted API and the TypeScript SDK are MIT, so for most use cases you're fine.

The TypeScript SDK is clean enough that I'd reach for this before rolling my own scraping layer. That's the bar.
