import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { R2HeadResult } from '@/lib/githot-r2';
import type { GithotVideoMetadata } from '@/lib/githot-videos';
import {
  discoverGithotVideos,
  fingerprintLocalMp4,
  runGithotIngest,
  verifyR2HeadMatches,
  type IngestMetadataStore,
  type IngestR2Adapter,
  type IngestUpsertPayload,
} from '@/scripts/lib/githot-ingest';

const TEST_R2_ENV = {
  R2_ACCOUNT_ID: 'acct_test1234',
  R2_BUCKET: 'gradland-githot-private',
  R2_ACCESS_KEY_ID: 'r2_access_key_secret_demo',
  R2_SECRET_ACCESS_KEY: 'r2_secret_key_never_print',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example-project.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'sb_service_role_never_print',
};

describe('githot ingest CLI core', () => {
  it('discovers both Dec 25 clips and ignores archive links like invoice-lookup.mp4', () => {
    const videos = discoverGithotVideos();
    const slugs = videos.map((v) => v.slug);
    expect(slugs).toContain('2026-12-25-rea');
    expect(slugs).toContain('2026-12-25-planning-with-files');
    expect(slugs).not.toContain('invoice-lookup');

    const rea = videos.find((v) => v.slug === '2026-12-25-rea');
    expect(rea?.repoFullName).toBe('morluto/rea');
    expect(rea?.r2ObjectKey).toBe('githot/2026-12-25-rea.mp4');
    expect(rea?.streamPath).toBe('/api/githot/videos/2026-12-25-rea');
  });

  it('defaults to dry-run with zero R2 uploads or DB writes and computes real hashes', async () => {
    const r2: IngestR2Adapter = {
      headObject: vi.fn(),
      putObject: vi.fn(),
    };
    const store: IngestMetadataStore = {
      getRow: vi.fn(),
      upsertRow: vi.fn(),
    };

    const summary = await runGithotIngest({
      apply: false,
      issueFilter: '2026-12-25',
      env: {},
      r2,
      store,
    });

    expect(summary.mode).toBe('dry-run');
    expect(summary.ok).toBe(true);
    expect(summary.items).toHaveLength(2);
    expect(summary.items.every((i) => i.action === 'dry-run')).toBe(true);
    expect(summary.items.every((i) => i.sizeBytes > 0 && /^[0-9a-f]{64}$/.test(i.sha256))).toBe(true);
    expect(r2.headObject).not.toHaveBeenCalled();
    expect(r2.putObject).not.toHaveBeenCalled();
    expect(store.getRow).not.toHaveBeenCalled();
    expect(store.upsertRow).not.toHaveBeenCalled();
  });

  it('is idempotent on apply: uploads + verifies on first run, skips unchanged on second run', async () => {
    const rows = new Map<string, GithotVideoMetadata>();
    const objects = new Map<string, R2HeadResult>();
    const upsertHistory: IngestUpsertPayload[] = [];

    const store: IngestMetadataStore = {
      getRow: vi.fn(async (slug) => rows.get(slug) ?? null),
      upsertRow: vi.fn(async (payload) => {
        upsertHistory.push(payload);
        rows.set(payload.slug, {
          ...payload,
          duration_seconds: null,
        });
      }),
    };

    const r2: IngestR2Adapter = {
      headObject: vi.fn(async (_bucket, key) => objects.get(key) ?? null),
      putObject: vi.fn(async (_bucket, key, filePath, opts) => {
        const fp = await fingerprintLocalMp4(filePath);
        objects.set(key, {
          contentLength: opts.contentLength,
          etag: fp.md5Hex,
          contentType: 'video/mp4',
          checksumSha256: opts.sha256Base64,
          metadata: { sha256: opts.sha256Hex, slug: opts.slug, issue_slug: opts.issueSlug },
        });
        return { etag: fp.md5Hex };
      }),
    };

    const first = await runGithotIngest({
      apply: true,
      issueFilter: '2026-12-25',
      env: TEST_R2_ENV,
      r2,
      store,
      now: () => new Date('2026-12-25T06:00:00.000Z'),
    });

    expect(first.ok).toBe(true);
    expect(first.items.map((i) => i.action)).toEqual(['uploaded', 'uploaded']);
    expect(r2.putObject).toHaveBeenCalledTimes(2);
    // Each video transitions uploading (verified_at=null) -> ready (verified_at set)
    expect(upsertHistory.map((u) => [u.slug, u.status, u.verified_at !== null])).toEqual([
      ['2026-12-25-rea', 'uploading', false],
      ['2026-12-25-rea', 'ready', true],
      ['2026-12-25-planning-with-files', 'uploading', false],
      ['2026-12-25-planning-with-files', 'ready', true],
    ]);

    // Second run: completely idempotent (0 uploads, 0 DB writes)
    vi.mocked(r2.putObject).mockClear();
    vi.mocked(store.upsertRow).mockClear();

    const second = await runGithotIngest({
      apply: true,
      issueFilter: '2026-12-25',
      env: TEST_R2_ENV,
      r2,
      store,
    });

    expect(second.ok).toBe(true);
    expect(second.items.map((i) => i.action)).toEqual(['unchanged', 'unchanged']);
    expect(r2.putObject).not.toHaveBeenCalled();
    expect(store.upsertRow).not.toHaveBeenCalled();
  });

  it('refuses to mark ready if R2 verification fails on size or checksum mismatch', async () => {
    const upserts: IngestUpsertPayload[] = [];
    const store: IngestMetadataStore = {
      getRow: async () => null,
      upsertRow: async (row) => {
        upserts.push(row);
      },
    };
    const r2: IngestR2Adapter = {
      headObject: vi
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          contentLength: 123, // wrong size!
          etag: '0'.repeat(32),
          contentType: 'video/mp4',
          checksumSha256: 'wrong-checksum',
          metadata: { sha256: '0'.repeat(64) },
        }),
      putObject: vi.fn(async () => ({ etag: '0'.repeat(32) })),
    };

    const res = await runGithotIngest({
      apply: true,
      slugFilter: '2026-12-25-rea',
      env: TEST_R2_ENV,
      r2,
      store,
    });

    expect(res.ok).toBe(false);
    expect(res.items[0].action).toBe('failed');
    expect(res.items[0].verified).toBe(false);
    expect(upserts.map((u) => [u.status, u.verified_at])).toEqual([
      ['uploading', null],
      ['failed', null],
    ]);
  });

  it('scrubs secrets if an R2 or Supabase call throws an error containing credentials', async () => {
    const store: IngestMetadataStore = {
      getRow: async () => null,
      upsertRow: async () => {
        throw new Error(
          `Auth failed with ${TEST_R2_ENV.R2_SECRET_ACCESS_KEY} and ${TEST_R2_ENV.SUPABASE_SERVICE_ROLE_KEY}`,
        );
      },
    };
    const r2: IngestR2Adapter = {
      headObject: async () => null,
      putObject: async () => ({ etag: null }),
    };

    const res = await runGithotIngest({
      apply: true,
      slugFilter: '2026-12-25-rea',
      env: TEST_R2_ENV,
      r2,
      store,
    });

    expect(res.ok).toBe(false);
    expect(res.items[0].error).not.toContain(TEST_R2_ENV.R2_SECRET_ACCESS_KEY);
    expect(res.items[0].error).not.toContain(TEST_R2_ENV.SUPABASE_SERVICE_ROLE_KEY);
    expect(res.items[0].error).toContain('[REDACTED]');
  });

  it('rejects non-MP4 files missing the ftyp header and rejects size-only HeadObject without digest', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'githot-mp4-test-'));
    try {
      const badFile = path.join(tmpDir, '2026-12-25-bad.mp4');
      fs.writeFileSync(badFile, 'not a real mp4 video file');
      await expect(fingerprintLocalMp4(badFile)).rejects.toThrow(/ftyp/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    const fp = await fingerprintLocalMp4(
      path.resolve(process.cwd(), 'public/githot/2026-12-25-rea.mp4'),
    );
    const noDigestCheck = verifyR2HeadMatches(
      {
        contentLength: fp.sizeBytes,
        etag: 'multipart-1', // not a single-part 32-hex MD5
        contentType: 'video/mp4',
        checksumSha256: null,
        metadata: { sha256: fp.sha256Hex },
      },
      fp,
    );
    expect(noDigestCheck.ok).toBe(false);
  });
});
