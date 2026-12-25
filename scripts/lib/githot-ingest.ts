/**
 * Core logic for the local idempotent GitHot MP4 ingest CLI.
 * Dry-run by default: performs zero R2 uploads or Supabase writes unless
 * `apply: true` is explicitly requested.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  describeR2Target,
  getR2Config,
  sanitizeSecrets,
  type R2Config,
  type R2HeadResult,
  type R2PutOptions,
} from '@/lib/githot-r2';
import {
  githotIssueSlugFromVideoSlug,
  githotObjectKeyForSlug,
  githotVideoStreamPath,
  parseGithotVideoSlug,
} from '@/lib/githot-video-paths';
import {
  hasLiveSupabaseServiceConfig,
  type GithotVideoMetadata,
} from '@/lib/githot-videos';

export interface DiscoveredGithotVideo {
  slug: string;
  issueSlug: string;
  repoFullName: string | null;
  title: string;
  markdownFile: string;
  localPath: string;
  r2ObjectKey: string;
  streamPath: string;
}

export interface LocalMp4Fingerprint {
  sizeBytes: number;
  sha256Hex: string;
  sha256Base64: string;
  md5Hex: string;
}

export interface IngestUpsertPayload {
  slug: string;
  issue_slug: string;
  repo_full_name: string | null;
  title: string;
  status: 'uploading' | 'ready' | 'failed';
  storage_backend: 'r2';
  r2_bucket: string;
  r2_object_key: string;
  content_type: 'video/mp4';
  size_bytes: number;
  sha256: string;
  etag: string | null;
  verified_at: string | null;
  updated_at: string;
}

export interface IngestR2Adapter {
  headObject: (bucket: string, key: string) => Promise<R2HeadResult | null>;
  putObject: (
    bucket: string,
    key: string,
    filePath: string,
    opts: R2PutOptions,
  ) => Promise<{ etag: string | null }>;
}

export interface IngestMetadataStore {
  getRow: (slug: string) => Promise<GithotVideoMetadata | null>;
  upsertRow: (row: IngestUpsertPayload) => Promise<void>;
}

export type IngestAction =
  | 'dry-run'
  | 'unchanged'
  | 'verified-existing'
  | 'uploaded'
  | 'failed';

export interface IngestItemResult {
  slug: string;
  issueSlug: string;
  repoFullName: string | null;
  title: string;
  localPath: string;
  r2ObjectKey: string;
  streamPath: string;
  sizeBytes: number;
  sha256: string;
  action: IngestAction;
  verified: boolean;
  etag: string | null;
  error?: string;
}

export interface IngestSummary {
  mode: 'dry-run' | 'apply';
  r2: { configured: boolean; bucket: string | null; endpointHost: string | null };
  supabaseConfigured: boolean;
  items: IngestItemResult[];
  ok: boolean;
}

export interface IngestOptions {
  apply: boolean;
  contentDir?: string;
  publicDir?: string;
  issueFilter?: string;
  slugFilter?: string;
  env?: Record<string, string | undefined>;
  now?: () => Date;
  r2?: IngestR2Adapter;
  store?: IngestMetadataStore;
}

const ISSUE_FILE_RE = /^(\d{4}-\d{2}-\d{2})\.md$/;
const VIDEO_LINK_RE = /^\[(.+?)\]\((\/githot\/(\d{4}-\d{2}-\d{2}-[a-z0-9-]+)\.mp4)\)$/gm;
const SECTION_REPO_RE = /^[12]\.\s+\[([\w.-]+\/[\w.-]+)\]\(https:\/\/github\.com\/\1\)/;
const MD5_HEX_RE = /^[0-9a-f]{32}$/i;

/**
 * Scan `content/githot/*.md` for dated first-party MP4 walkthrough links.
 * Archive links such as `/githot/invoice-lookup.mp4` do not match the dated
 * pattern and are intentionally ignored.
 */
export function discoverGithotVideos(opts: {
  contentDir?: string;
  publicDir?: string;
  issueFilter?: string;
  slugFilter?: string;
} = {}): DiscoveredGithotVideo[] {
  const contentDir = path.resolve(opts.contentDir ?? path.join(process.cwd(), 'content/githot'));
  const publicDir = path.resolve(opts.publicDir ?? path.join(process.cwd(), 'public/githot'));

  if (opts.issueFilter && !/^\d{4}-\d{2}-\d{2}$/.test(opts.issueFilter)) {
    throw new Error(`Invalid --issue date (expected YYYY-MM-DD): ${opts.issueFilter}`);
  }
  if (opts.slugFilter && !parseGithotVideoSlug(opts.slugFilter)) {
    throw new Error(`Invalid --slug value: ${opts.slugFilter}`);
  }

  const normalizedSlugFilter = opts.slugFilter ? parseGithotVideoSlug(opts.slugFilter) : null;
  if (!fs.existsSync(contentDir)) return [];

  const issueFiles = fs
    .readdirSync(contentDir)
    .filter((f) => ISSUE_FILE_RE.test(f))
    .sort();

  const seen = new Set<string>();
  const discovered: DiscoveredGithotVideo[] = [];

  for (const file of issueFiles) {
    const issueSlug = file.slice(0, 10);
    if (opts.issueFilter && issueSlug !== opts.issueFilter) continue;

    const fullMdPath = path.join(contentDir, file);
    const { content } = matter(fs.readFileSync(fullMdPath, 'utf8'));
    const sections = content.split(/^## /m);

    for (const section of sections) {
      const repoMatch = section.match(SECTION_REPO_RE);
      const repoFullName = repoMatch ? repoMatch[1] : null;

      VIDEO_LINK_RE.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = VIDEO_LINK_RE.exec(section)) !== null) {
        const title = match[1].trim().slice(0, 200);
        const slug = parseGithotVideoSlug(match[3]);
        if (!slug) continue;
        if (normalizedSlugFilter && slug !== normalizedSlugFilter) continue;
        if (seen.has(slug)) continue;
        seen.add(slug);

        const derivedIssue = githotIssueSlugFromVideoSlug(slug);
        discovered.push({
          slug,
          issueSlug: derivedIssue,
          repoFullName,
          title: title || slug,
          markdownFile: path.relative(process.cwd(), fullMdPath),
          localPath: path.join(publicDir, `${slug}.mp4`),
          r2ObjectKey: githotObjectKeyForSlug(slug),
          streamPath: githotVideoStreamPath(slug),
        });
      }
    }
  }

  return discovered;
}

/**
 * Validate that the local file is a non-empty ISO BMFF MP4 (`ftyp` box at byte
 * offset 4) and compute size + SHA-256 + MD5 in a single streaming pass.
 */
export async function fingerprintLocalMp4(filePath: string): Promise<LocalMp4Fingerprint> {
  const stat = await fs.promises.stat(filePath);
  if (!stat.isFile() || stat.size < 12) {
    throw new Error(`Local MP4 is missing or too small: ${path.basename(filePath)}`);
  }

  const headerBuf = Buffer.alloc(12);
  const fh = await fs.promises.open(filePath, 'r');
  try {
    const { bytesRead } = await fh.read(headerBuf, 0, 12, 0);
    if (bytesRead < 12 || headerBuf.subarray(4, 8).toString('ascii') !== 'ftyp') {
      throw new Error(`File does not have a valid MP4 ftyp header: ${path.basename(filePath)}`);
    }
  } finally {
    await fh.close();
  }

  const sha256 = crypto.createHash('sha256');
  const md5 = crypto.createHash('md5');
  let countedBytes = 0;

  await new Promise<void>((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk: string | Buffer) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      countedBytes += buf.length;
      sha256.update(buf);
      md5.update(buf);
    });
    stream.on('end', () => resolve());
    stream.on('error', reject);
  });

  if (countedBytes !== stat.size) {
    throw new Error(`File size changed during hashing: ${path.basename(filePath)}`);
  }

  const sha256Digest = sha256.digest();
  return {
    sizeBytes: countedBytes,
    sha256Hex: sha256Digest.toString('hex'),
    sha256Base64: sha256Digest.toString('base64'),
    md5Hex: md5.digest('hex'),
  };
}

/**
 * Verify that an R2 HeadObject response matches the local file's exact size
 * and at least one cryptographic digest (SHA-256 checksum header, metadata
 * sha256, or single-part MD5 ETag) with zero contradictions.
 */
export function verifyR2HeadMatches(
  head: R2HeadResult | null,
  fingerprint: LocalMp4Fingerprint,
): { ok: true } | { ok: false; reason: string } {
  if (!head) {
    return { ok: false, reason: 'Object not found in R2 after upload' };
  }

  if (head.contentLength !== fingerprint.sizeBytes) {
    return {
      ok: false,
      reason: `Size mismatch: expected ${fingerprint.sizeBytes} bytes, R2 reported ${head.contentLength}`,
    };
  }

  let matchedProofs = 0;

  if (head.checksumSha256) {
    if (head.checksumSha256 !== fingerprint.sha256Base64) {
      return { ok: false, reason: 'R2 ChecksumSHA256 mismatch' };
    }
    matchedProofs += 1;
  }

  if (head.metadata.sha256) {
    if (head.metadata.sha256.toLowerCase() !== fingerprint.sha256Hex) {
      return { ok: false, reason: 'R2 metadata sha256 mismatch' };
    }
    // User-supplied metadata alone cannot verify the stored bytes.
  }

  if (head.etag && MD5_HEX_RE.test(head.etag)) {
    if (head.etag.toLowerCase() !== fingerprint.md5Hex) {
      return { ok: false, reason: 'R2 ETag MD5 mismatch' };
    }
    matchedProofs += 1;
  }

  if (matchedProofs === 0) {
    return {
      ok: false,
      reason: 'R2 HeadObject returned no verifiable checksum (ChecksumSHA256 or single-part ETag)',
    };
  }

  return { ok: true };
}

function isRowAlreadySynced(
  row: GithotVideoMetadata | null,
  video: DiscoveredGithotVideo,
  fingerprint: LocalMp4Fingerprint,
  bucket: string,
): boolean {
  if (!row) return false;
  return (
    row.status === 'ready' &&
    row.verified_at !== null &&
    row.storage_backend === 'r2' &&
    row.r2_bucket === bucket &&
    row.r2_object_key === video.r2ObjectKey &&
    row.size_bytes === fingerprint.sizeBytes &&
    row.sha256 === fingerprint.sha256Hex
  );
}

export async function runGithotIngest(options: IngestOptions): Promise<IngestSummary> {
  const env = options.env ?? process.env;
  const now = options.now ?? (() => new Date());
  const r2Config: R2Config | null = getR2Config(env);
  const supabaseConfigured = hasLiveSupabaseServiceConfig(env);

  const videos = discoverGithotVideos({
    contentDir: options.contentDir,
    publicDir: options.publicDir,
    issueFilter: options.issueFilter,
    slugFilter: options.slugFilter,
  });

  if (options.apply) {
    if (!r2Config) {
      throw new Error(
        'Apply mode requires private R2 configuration (R2_ACCOUNT_ID or R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).',
      );
    }
    if (!options.store && !supabaseConfigured) {
      throw new Error(
        'Apply mode requires live Supabase service configuration (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).',
      );
    }
    if (!options.r2 || !options.store) {
      throw new Error('Apply mode requires R2 and metadata store adapters.');
    }
  }

  const items: IngestItemResult[] = [];
  let allOk = true;

  for (const video of videos) {
    const fingerprint = await fingerprintLocalMp4(video.localPath);

    if (!options.apply) {
      items.push({
        slug: video.slug,
        issueSlug: video.issueSlug,
        repoFullName: video.repoFullName,
        title: video.title,
        localPath: path.relative(process.cwd(), video.localPath),
        r2ObjectKey: video.r2ObjectKey,
        streamPath: video.streamPath,
        sizeBytes: fingerprint.sizeBytes,
        sha256: fingerprint.sha256Hex,
        action: 'dry-run',
        verified: false,
        etag: null,
      });
      continue;
    }

    const bucket = r2Config!.bucket;
    const r2 = options.r2!;
    const store = options.store!;

    try {
      const existingRow = await store.getRow(video.slug);
      const existingHead = await r2.headObject(bucket, video.r2ObjectKey);
      const existingHeadCheck = verifyR2HeadMatches(existingHead, fingerprint);

      if (
        existingHeadCheck.ok &&
        isRowAlreadySynced(existingRow, video, fingerprint, bucket)
      ) {
        items.push({
          slug: video.slug,
          issueSlug: video.issueSlug,
          repoFullName: video.repoFullName,
          title: video.title,
          localPath: path.relative(process.cwd(), video.localPath),
          r2ObjectKey: video.r2ObjectKey,
          streamPath: video.streamPath,
          sizeBytes: fingerprint.sizeBytes,
          sha256: fingerprint.sha256Hex,
          action: 'unchanged',
          verified: true,
          etag: existingHead?.etag ?? existingRow?.etag ?? null,
        });
        continue;
      }

      if (existingHeadCheck.ok) {
        const verifiedAt = now().toISOString();
        await store.upsertRow({
          slug: video.slug,
          issue_slug: video.issueSlug,
          repo_full_name: video.repoFullName,
          title: video.title,
          status: 'ready',
          storage_backend: 'r2',
          r2_bucket: bucket,
          r2_object_key: video.r2ObjectKey,
          content_type: 'video/mp4',
          size_bytes: fingerprint.sizeBytes,
          sha256: fingerprint.sha256Hex,
          etag: existingHead?.etag ?? null,
          verified_at: verifiedAt,
          updated_at: verifiedAt,
        });

        items.push({
          slug: video.slug,
          issueSlug: video.issueSlug,
          repoFullName: video.repoFullName,
          title: video.title,
          localPath: path.relative(process.cwd(), video.localPath),
          r2ObjectKey: video.r2ObjectKey,
          streamPath: video.streamPath,
          sizeBytes: fingerprint.sizeBytes,
          sha256: fingerprint.sha256Hex,
          action: 'verified-existing',
          verified: true,
          etag: existingHead?.etag ?? null,
        });
        continue;
      }

      // Mark row uploading before sending bytes to private R2.
      await store.upsertRow({
        slug: video.slug,
        issue_slug: video.issueSlug,
        repo_full_name: video.repoFullName,
        title: video.title,
        status: 'uploading',
        storage_backend: 'r2',
        r2_bucket: bucket,
        r2_object_key: video.r2ObjectKey,
        content_type: 'video/mp4',
        size_bytes: fingerprint.sizeBytes,
        sha256: fingerprint.sha256Hex,
        etag: null,
        verified_at: null,
        updated_at: now().toISOString(),
      });

      await r2.putObject(bucket, video.r2ObjectKey, video.localPath, {
        contentLength: fingerprint.sizeBytes,
        sha256Hex: fingerprint.sha256Hex,
        sha256Base64: fingerprint.sha256Base64,
        slug: video.slug,
        issueSlug: video.issueSlug,
      });

      // Verify uploaded object size + checksum via HeadObject before marking ready.
      const postHead = await r2.headObject(bucket, video.r2ObjectKey);
      const verification = verifyR2HeadMatches(postHead, fingerprint);

      if (!verification.ok) {
        await store.upsertRow({
          slug: video.slug,
          issue_slug: video.issueSlug,
          repo_full_name: video.repoFullName,
          title: video.title,
          status: 'failed',
          storage_backend: 'r2',
          r2_bucket: bucket,
          r2_object_key: video.r2ObjectKey,
          content_type: 'video/mp4',
          size_bytes: fingerprint.sizeBytes,
          sha256: fingerprint.sha256Hex,
          etag: postHead?.etag ?? null,
          verified_at: null,
          updated_at: now().toISOString(),
        });
        allOk = false;
        items.push({
          slug: video.slug,
          issueSlug: video.issueSlug,
          repoFullName: video.repoFullName,
          title: video.title,
          localPath: path.relative(process.cwd(), video.localPath),
          r2ObjectKey: video.r2ObjectKey,
          streamPath: video.streamPath,
          sizeBytes: fingerprint.sizeBytes,
          sha256: fingerprint.sha256Hex,
          action: 'failed',
          verified: false,
          etag: postHead?.etag ?? null,
          error: sanitizeSecrets(verification.reason, env),
        });
        continue;
      }

      const verifiedAt = now().toISOString();
      await store.upsertRow({
        slug: video.slug,
        issue_slug: video.issueSlug,
        repo_full_name: video.repoFullName,
        title: video.title,
        status: 'ready',
        storage_backend: 'r2',
        r2_bucket: bucket,
        r2_object_key: video.r2ObjectKey,
        content_type: 'video/mp4',
        size_bytes: fingerprint.sizeBytes,
        sha256: fingerprint.sha256Hex,
        etag: postHead?.etag ?? null,
        verified_at: verifiedAt,
        updated_at: verifiedAt,
      });

      items.push({
        slug: video.slug,
        issueSlug: video.issueSlug,
        repoFullName: video.repoFullName,
        title: video.title,
        localPath: path.relative(process.cwd(), video.localPath),
        r2ObjectKey: video.r2ObjectKey,
        streamPath: video.streamPath,
        sizeBytes: fingerprint.sizeBytes,
        sha256: fingerprint.sha256Hex,
        action: 'uploaded',
        verified: true,
        etag: postHead?.etag ?? null,
      });
    } catch (err) {
      allOk = false;
      const safeMessage = sanitizeSecrets(
        err instanceof Error ? err.message : String(err),
        env,
      );
      items.push({
        slug: video.slug,
        issueSlug: video.issueSlug,
        repoFullName: video.repoFullName,
        title: video.title,
        localPath: path.relative(process.cwd(), video.localPath),
        r2ObjectKey: video.r2ObjectKey,
        streamPath: video.streamPath,
        sizeBytes: fingerprint.sizeBytes,
        sha256: fingerprint.sha256Hex,
        action: 'failed',
        verified: false,
        etag: null,
        error: safeMessage,
      });
    }
  }

  return {
    mode: options.apply ? 'apply' : 'dry-run',
    r2: describeR2Target(r2Config),
    supabaseConfigured,
    items,
    ok: allOk,
  };
}
