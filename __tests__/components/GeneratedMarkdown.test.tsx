// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import GeneratedMarkdown from '@/components/GeneratedMarkdown';
import { getAllAINews, getAllDigests, getAllGithot, getAllVisaNews } from '@/lib/posts';

// Both are async server components, so resolve them before rendering.
async function html(source: string) {
  const element = GeneratedMarkdown({ source }) as ReactElement<Parameters<typeof MDXRemote>[0]>;
  return renderToStaticMarkup(await MDXRemote(element.props));
}

describe('GeneratedMarkdown', () => {
  it.each([
    ['an unclosed tag', `Expected output: '<input type="date">'`, '&lt;input type=&quot;date&quot;&gt;'],
    ['a less-than sign before a number', 'Responds in <5ms', '&lt;5ms'],
    ['braces', 'Set {a: 1, b} first', '{a: 1, b}'],
    ['a style attribute string', '<x-card style="width:1px"></x-card>', 'style=&quot;width:1px&quot;'],
  ])('shows %s as text', async (_name, source, expected) => {
    expect(await html(source)).toContain(expected);
  });

  it('never outputs raw HTML from the source', async () => {
    const out = await html('<script src="https://example.test/x.js"></script>\n\nHi <img src=x onerror=alert(1)>\n\n<!-- note -->');
    expect(out).not.toMatch(/<(script|img)/);
    expect(out).not.toContain('note');
  });

  it('keeps ordinary Markdown formatting', async () => {
    expect(await html('## Title\n\n**bold** and [link](https://example.test)'))
      .toBe('<h2>Title</h2>\n<p><strong>bold</strong> and <a href="https://example.test">link</a></p>');
  });

  it('renders every published generated article', async () => {
    const broken: string[] = [];
    for (const post of [...getAllGithot(), ...getAllDigests(), ...getAllAINews(), ...getAllVisaNews()]) {
      try { await html(post.content); } catch (e) { broken.push(`${post.source}/${post.slug}: ${(e as Error).message.slice(0, 80)}`); }
    }
    expect(broken).toEqual([]);
  }, 60_000);
});
