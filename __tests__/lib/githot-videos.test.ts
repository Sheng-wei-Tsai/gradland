import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import {
  DEFAULT_OPEN_ENDED_CHUNK_BYTES,
  githotIssueSlugFromVideoSlug,
  githotObjectKeyForSlug,
  githotVideoHrefToStreamUrl,
  parseByteRange,
  parseGithotVideoSlug,
} from '@/lib/githot-video-paths';
import {
  describeR2Target,
  getR2Config,
  sanitizeSecrets,
} from '@/lib/githot-r2';
import {
  handleGithotVideoRequest,
  hasLiveSupabaseServiceConfig,
  type GithotVideoMetadata,
} from '@/lib/githot-videos';

it('reads the public view without service credentials and rejects inconsistent upstream ranges', async () => {
  const slug = '2026-12-25-rea';
  const query = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(),
    maybeSingle: async () => ({ data: {
      slug, status: 'ready', storage_backend: 'r2', verified_at: '2026-12-25T00:00:00Z',
      size_bytes: 100, sha256: 'a'.repeat(64), content_type: 'video/mp4',
    }, error: null }),
  };
  const from = vi.fn(() => query);
  vi.doMock('@/lib/auth-server', () => ({ createSupabaseServer: async () => ({ from }) }));
  vi.resetModules();
  try {
    const { handleGithotVideoRequest: serve } = await import('@/lib/githot-videos');
    const cancel = vi.fn();
    const response = await serve(slug, { method: 'GET', rangeHeader: 'bytes=0-9', ifNoneMatch: null }, {
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://example.invalid', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        R2_ENDPOINT: 'http://127.0.0.1:9000', R2_BUCKET: 'test-bucket',
        R2_ACCESS_KEY_ID: 'test', R2_SECRET_ACCESS_KEY: 'test',
      },
      fetchR2Range: async () => ({
        contentLength: 10, contentRange: 'bytes 5-14/100', contentType: 'video/mp4',
        body: new ReadableStream<Uint8Array>({ cancel }), etag: null,
      }),
      resolveLocal: async () => null,
    });
    expect(from).toHaveBeenCalledWith('public_githot_videos');
    expect(query.select.mock.calls[0][0]).not.toMatch(/r2_|etag/);
    expect(cancel).toHaveBeenCalledOnce();
    expect(response.status).toBe(502);
  } finally {
    vi.doUnmock('@/lib/auth-server');
    vi.resetModules();
  }
});

describe('githot-video-paths', () => {
  it('parses valid dated slugs with or without .mp4 suffix', () => {
    expect(parseGithotVideoSlug('2026-12-25-rea')).toBe('2026-12-25-rea');
    expect(parseGithotVideoSlug('2026-12-25-rea.mp4')).toBe('2026-12-25-rea');
    expect(parseGithotVideoSlug('2026-12-25-planning-with-files')).toBe('2026-12-25-planning-with-files');
  });

  it('rejects traversal, archive names, and malformed slugs', () => {
    expect(parseGithotVideoSlug('invoice-lookup')).toBeNull();
    expect(parseGithotVideoSlug('../2026-12-25-rea')).toBeNull();
    expect(parseGithotVideoSlug('2026-12-25-REA')).toBeNull();
    expect(parseGithotVideoSlug('2026-12-25-rea/../../etc/passwd')).toBeNull();
    expect(parseGithotVideoSlug('')).toBeNull();
  });

  it('maps dated first-party markdown links and leaves archive/external links alone', () => {
    expect(githotVideoHrefToStreamUrl('/githot/2026-12-25-rea.mp4')).toBe(
      '/api/githot/videos/2026-12-25-rea',
    );
    expect(githotVideoHrefToStreamUrl('/githot/2026-12-25-planning-with-files.mp4')).toBe(
      '/api/githot/videos/2026-12-25-planning-with-files',
    );
    expect(githotVideoHrefToStreamUrl('/githot/invoice-lookup.mp4')).toBeNull();
    expect(githotVideoHrefToStreamUrl('https://github.com/morluto/rea')).toBeNull();
    expect(githotObjectKeyForSlug('2026-12-25-rea')).toBe('githot/2026-12-25-rea.mp4');
    expect(githotIssueSlugFromVideoSlug('2026-12-25-rea')).toBe('2026-12-25');
  });

  it('parses full, explicit, open-ended, suffix, and invalid byte ranges', () => {
    expect(parseByteRange(null, 5000)).toEqual({ kind: 'full', start: 0, end: 4999, length: 5000 });
    expect(parseByteRange('bytes=0-63', 5000)).toEqual({ kind: 'partial', start: 0, end: 63, length: 64 });
    expect(parseByteRange('bytes=100-99999', 5000)).toEqual({ kind: 'partial', start: 100, end: 4999, length: 4900 });
    expect(parseByteRange('bytes=-500', 5000)).toEqual({ kind: 'partial', start: 4500, end: 4999, length: 500 });

    const bigSize = DEFAULT_OPEN_ENDED_CHUNK_BYTES * 3;
    expect(parseByteRange('bytes=0-', bigSize)).toEqual({
      kind: 'partial',
      start: 0,
      end: DEFAULT_OPEN_ENDED_CHUNK_BYTES - 1,
      length: DEFAULT_OPEN_ENDED_CHUNK_BYTES,
    });

    expect(parseByteRange('bytes=5000-', 5000)).toEqual({ kind: 'unsatisfiable' });
    expect(parseByteRange('bytes=200-100', 5000)).toEqual({ kind: 'unsatisfiable' });
    expect(parseByteRange('bytes=0-1, 2-3', 5000)).toEqual({ kind: 'unsatisfiable' });
    expect(parseByteRange('items=0-10', 5000)).toEqual({ kind: 'unsatisfiable' });
    expect(parseByteRange(null, 0)).toEqual({ kind: 'unsatisfiable' });
  });
});

describe('githot-r2 config and secret sanitization', () => {
  it('returns null when unconfigured and builds private R2 endpoint from account id', () => {
    expect(getR2Config({})).toBeNull();
    expect(describeR2Target(null)).toEqual({ configured: false, bucket: null, endpointHost: null });

    const cfg = getR2Config({
      R2_ACCOUNT_ID: 'acct_12345678',
      R2_BUCKET: 'gradland-githot-private',
      R2_ACCESS_KEY_ID: 'r2_key_test',
      R2_SECRET_ACCESS_KEY: 'r2_secret_test',
    });
    expect(cfg).toEqual({
      endpoint: 'https://acct_12345678.r2.cloudflarestorage.com',
      bucket: 'gradland-githot-private',
      accessKeyId: 'r2_key_test',
      secretAccessKey: 'r2_secret_test',
      forcePathStyle: false,
    });
    expect(describeR2Target(cfg)).toEqual({
      configured: true,
      bucket: 'gradland-githot-private',
      endpointHost: 'acct_12345678.r2.cloudflarestorage.com',
    });
  });

  it('rejects insecure non-localhost endpoints and allows localhost emulator with path style', () => {
    expect(
      getR2Config({
        R2_ENDPOINT: 'http://example.com',
        R2_BUCKET: 'gradland-githot-private',
        R2_ACCESS_KEY_ID: 'k',
        R2_SECRET_ACCESS_KEY: 's',
      }),
    ).toBeNull();

    const localCfg = getR2Config({
      R2_ENDPOINT: 'http://127.0.0.1:9000',
      R2_BUCKET: 'gradland-githot-private',
      R2_ACCESS_KEY_ID: 'k',
      R2_SECRET_ACCESS_KEY: 's',
    });
    expect(localCfg?.forcePathStyle).toBe(true);
    expect(localCfg?.endpoint).toBe('http://127.0.0.1:9000');
  });

  it('redacts R2, Supabase, and SigV4 secrets from error text', () => {
    const raw =
      'Failed with key=AKIA_SECRET_KEY_123 and secret=SUPER_SECRET_R2_VAL and url=https://x/?X-Amz-Signature=deadbeef&X-Amz-Credential=abc/20261225';
    const clean = sanitizeSecrets(raw, {
      R2_ACCESS_KEY_ID: 'AKIA_SECRET_KEY_123',
      R2_SECRET_ACCESS_KEY: 'SUPER_SECRET_R2_VAL',
    });
    expect(clean).not.toContain('AKIA_SECRET_KEY_123');
    expect(clean).not.toContain('SUPER_SECRET_R2_VAL');
    expect(clean).not.toContain('deadbeef');
    expect(clean).toContain('[REDACTED]');
  });

  it('treats CI dummy Supabase vars as non-live so pre-migration builds and offline fallback work', () => {
    expect(
      hasLiveSupabaseServiceConfig({
        NEXT_PUBLIC_SUPABASE_URL: 'https://dummy.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'dummy-service-role-ci',
      }),
    ).toBe(false);
    expect(hasLiveSupabaseServiceConfig({})).toBe(false);
  });
});

describe('handleGithotVideoRequest — offline local fallback & R2 streaming', () => {
  const dec25Slugs = ['2026-12-25-rea', '2026-12-25-planning-with-files'] as const;

  it.each(dec25Slugs)('serves %s offline via local fallback with HEAD and 206 byte-range seeking', async (slug) => {
    const expectedSize = fs.statSync(path.resolve(process.cwd(), 'public/githot', `${slug}.mp4`)).size;

    const headRes = await handleGithotVideoRequest(
      slug,
      { method: 'HEAD', rangeHeader: null, ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get('content-type')).toBe('video/mp4');
    expect(headRes.headers.get('accept-ranges')).toBe('bytes');
    expect(headRes.headers.get('content-length')).toBe(String(expectedSize));
    expect(headRes.headers.get('x-githot-storage')).toBe('local-fallback');
    expect(headRes.headers.get('x-content-type-options')).toBe('nosniff');

    // Explicit seek range: bytes=0-63
    const partialRes = await handleGithotVideoRequest(
      slug,
      { method: 'GET', rangeHeader: 'bytes=0-63', ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(partialRes.status).toBe(206);
    expect(partialRes.headers.get('content-range')).toBe(`bytes 0-63/${expectedSize}`);
    expect(partialRes.headers.get('content-length')).toBe('64');
    const bytes = new Uint8Array(await partialRes.arrayBuffer());
    expect(bytes.byteLength).toBe(64);
    expect(Buffer.from(bytes.subarray(4, 8)).toString('ascii')).toBe('ftyp');

    // Open-ended range is bounded to DEFAULT_OPEN_ENDED_CHUNK_BYTES
    const openEnded = await handleGithotVideoRequest(
      slug,
      { method: 'HEAD', rangeHeader: 'bytes=0-', ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(openEnded.status).toBe(206);
    expect(openEnded.headers.get('content-range')).toBe(
      `bytes 0-${DEFAULT_OPEN_ENDED_CHUNK_BYTES - 1}/${expectedSize}`,
    );

    // Out-of-bounds range returns 416
    const oob = await handleGithotVideoRequest(
      slug,
      { method: 'GET', rangeHeader: `bytes=${expectedSize + 10}-`, ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(oob.status).toBe(416);
    expect(oob.headers.get('content-range')).toBe(`bytes */${expectedSize}`);

    // Matching ETag returns 304
    const etag = headRes.headers.get('etag');
    const notModified = await handleGithotVideoRequest(
      slug,
      { method: 'GET', rangeHeader: null, ifNoneMatch: etag },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(notModified.status).toBe(304);
  });

  it('streams from private R2 when verified metadata and R2 config are present', async () => {
    const r2Env = {
      R2_ACCOUNT_ID: 'acct_12345678',
      R2_BUCKET: 'gradland-githot-private',
      R2_ACCESS_KEY_ID: 'key_readonly',
      R2_SECRET_ACCESS_KEY: 'secret_readonly',
    };
    const readyRow: GithotVideoMetadata = {
      slug: '2026-12-25-rea',
      issue_slug: '2026-12-25',
      repo_full_name: 'morluto/rea',
      title: 'Watch how REA explains the speed limit (46 seconds)',
      status: 'ready',
      storage_backend: 'r2',
      r2_bucket: 'gradland-githot-private',
      r2_object_key: 'githot/2026-12-25-rea.mp4',
      content_type: 'video/mp4',
      size_bytes: 1000,
      sha256: 'a'.repeat(64),
      etag: 'abc123etag',
      duration_seconds: 46,
      verified_at: '2026-12-25T05:00:00.000Z',
      updated_at: '2026-12-25T05:00:00.000Z',
    };

    const payload = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 1, 2]);
    const fetchR2Range = vi.fn(async () => ({
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(payload);
          controller.close();
        },
      }),
      contentLength: payload.byteLength,
      contentRange: 'bytes 0-9/1000',
      etag: 'abc123etag',
      contentType: 'video/mp4',
    }));

    const res = await handleGithotVideoRequest(
      '2026-12-25-rea',
      { method: 'GET', rangeHeader: 'bytes=0-9', ifNoneMatch: null },
      {
        env: r2Env,
        lookupMetadata: async () => readyRow,
        fetchR2Range,
      },
    );

    expect(fetchR2Range).toHaveBeenCalledWith(
      expect.objectContaining({ bucket: 'gradland-githot-private' }),
      'gradland-githot-private',
      'githot/2026-12-25-rea.mp4',
      'bytes=0-9',
    );
    expect(res.status).toBe(206);
    expect(res.headers.get('x-githot-storage')).toBe('r2');
    expect(res.headers.get('content-range')).toBe('bytes 0-9/1000');
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(payload);
  });

  it('falls back to local file when R2 errors, and returns 502 without secrets if no local fallback exists', async () => {
    const r2Env = {
      R2_ACCOUNT_ID: 'acct_12345678',
      R2_BUCKET: 'gradland-githot-private',
      R2_ACCESS_KEY_ID: 'key_readonly',
      R2_SECRET_ACCESS_KEY: 'super_secret_should_not_leak',
    };
    const makeRow = (slug: string): GithotVideoMetadata => ({
      slug,
      issue_slug: '2026-12-25',
      repo_full_name: null,
      title: slug,
      status: 'ready',
      storage_backend: 'r2',
      r2_bucket: 'gradland-githot-private',
      r2_object_key: `githot/${slug}.mp4`,
      content_type: 'video/mp4',
      size_bytes: 1000,
      sha256: 'b'.repeat(64),
      etag: 'etag123',
      duration_seconds: 46,
      verified_at: '2026-12-25T05:00:00.000Z',
      updated_at: '2026-12-25T05:00:00.000Z',
    });

    // Dec 25 clip exists locally -> falls back cleanly
    const fallbackRes = await handleGithotVideoRequest(
      '2026-12-25-rea',
      { method: 'GET', rangeHeader: 'bytes=0-15', ifNoneMatch: null },
      {
        env: r2Env,
        lookupMetadata: async () => makeRow('2026-12-25-rea'),
        fetchR2Range: async () => {
          throw new Error('R2 timeout super_secret_should_not_leak');
        },
      },
    );
    expect(fallbackRes.status).toBe(206);
    expect(fallbackRes.headers.get('x-githot-storage')).toBe('local-fallback');

    // Non-local clip fails with 502 and no secret leak
    const errorRes = await handleGithotVideoRequest(
      '2026-12-26-remote-only',
      { method: 'GET', rangeHeader: null, ifNoneMatch: null },
      {
        env: r2Env,
        lookupMetadata: async () => makeRow('2026-12-26-remote-only'),
        fetchR2Range: async () => {
          throw new Error('R2 timeout super_secret_should_not_leak');
        },
      },
    );
    expect(errorRes.status).toBe(502);
    const bodyText = await errorRes.text();
    expect(bodyText).not.toContain('super_secret_should_not_leak');
  });

  it('returns 400 for invalid slugs and 404 for unknown valid slugs', async () => {
    const bad = await handleGithotVideoRequest(
      '../etc/passwd',
      { method: 'GET', rangeHeader: null, ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(bad.status).toBe(400);

    const missing = await handleGithotVideoRequest(
      '2026-12-26-does-not-exist',
      { method: 'GET', rangeHeader: null, ifNoneMatch: null },
      { env: {}, lookupMetadata: async () => null },
    );
    expect(missing.status).toBe(404);
  });

  it('enforces strict same-origin media-src in proxy.ts CSP', async () => {
    const req = new NextRequest('https://gradland.au/githot/2026-12-25');
    const res = await proxy(req);
    const csp = res.headers.get('Content-Security-Policy') ?? '';
    expect(csp).toContain("media-src 'self'");
    expect(csp).not.toContain('r2.cloudflarestorage.com');
  });
});
