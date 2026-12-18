import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { githubModelsMessage, GithubModelsQuotaError } from '../../scripts/llm-github';

function mockFetch(res: Response) {
  const fn = vi.fn().mockResolvedValue(res);
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('githubModelsMessage', () => {
  beforeEach(() => {
    vi.stubEnv('GH_MODELS_TOKEN', 'test-token');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('reports status and content-type when a 2xx body is not JSON', async () => {
    // What models.github.ai has answered since the GitHub Models retirement:
    // HTTP 200, plain-text body "OK".
    mockFetch(new Response('OK', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } }));

    const err = await githubModelsMessage({ prompt: 'hi' }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    const msg = (err as Error).message;
    expect(msg).toContain('HTTP 200');
    expect(msg).toContain('content-type: text/plain; charset=utf-8');
    expect(msg).toContain('body: OK');
  });

  it('says when the content-type header is missing', async () => {
    const res = new Response('OK', { status: 200 });
    res.headers.delete('content-type');
    mockFetch(res);

    const err = await githubModelsMessage({ prompt: 'hi' }).catch((e: Error) => e);
    expect((err as Error).message).toContain('content-type: (none)');
  });

  it('returns the completion text for a chat-completions JSON body', async () => {
    mockFetch(new Response(JSON.stringify({ choices: [{ message: { content: '  hello  ' } }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));

    await expect(githubModelsMessage({ prompt: 'hi' })).resolves.toBe('hello');
  });

  it('names the final URL when fetch followed a redirect', async () => {
    const res = new Response('<html>moved</html>', { status: 200, headers: { 'content-type': 'text/html' } });
    // Response's redirected/url are read-only getters; a followed redirect sets them.
    Object.defineProperty(res, 'redirected', { value: true });
    Object.defineProperty(res, 'url', { value: 'https://example.test/new-home' });
    mockFetch(res);

    const err = await githubModelsMessage({ prompt: 'hi' }).catch((e: Error) => e);
    expect((err as Error).message).toContain('redirected to https://example.test/new-home');
  });

  it('throws GithubModelsQuotaError with status and content-type on HTTP 429', async () => {
    mockFetch(new Response('{"error":{"code":"RateLimitReached"}}', {
      status: 429,
      headers: { 'content-type': 'application/json' },
    }));

    const err = await githubModelsMessage({ prompt: 'hi' }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(GithubModelsQuotaError);
    expect((err as Error).message).toContain('HTTP 429, content-type: application/json');
  });

  it('includes status and content-type in non-2xx errors', async () => {
    mockFetch(new Response('{"error":{"code":"github_models_retirement_brownout"}}', {
      status: 410,
      headers: { 'content-type': 'application/json' },
    }));

    const err = await githubModelsMessage({ prompt: 'hi' }).catch((e: Error) => e);
    const msg = (err as Error).message;
    expect(msg).toContain('HTTP 410');
    expect(msg).toContain('content-type: application/json');
    expect(msg).toContain('github_models_retirement_brownout');
  });
});
