/**
 * Server-side GitHot video resolution: private Cloudflare R2 (via verified
 * Supabase metadata) with graceful offline/pre-migration fallback to
 * `public/githot/<slug>.mp4`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createSupabaseServer } from '@/lib/auth-server';
import {
  createR2Client,
  getR2Config,
  getR2VideoRange,
  type R2Config,
  type R2StreamResult,
} from '@/lib/githot-r2';
import {
  githotObjectKeyForSlug,
  parseByteRange,
  parseGithotVideoSlug,
} from '@/lib/githot-video-paths';

export interface GithotVideoMetadata {
  slug: string;
  issue_slug: string;
  repo_full_name: string | null;
  title: string;
  status: 'uploading' | 'ready' | 'failed' | 'archived';
  storage_backend: 'r2' | 'local';
  r2_bucket: string;
  r2_object_key: string;
  content_type: string;
  size_bytes: number;
  sha256: string;
  etag: string | null;
  duration_seconds: number | null;
  verified_at: string | null;
  updated_at: string;
}

export interface LocalVideoFile {
  filePath: string;
  sizeBytes: number;
  etag: string;
}

export interface GithotVideoStreamDeps {
  env?: Record<string, string | undefined>;
  publicDir?: string;
  lookupMetadata?: (slug: string) => Promise<GithotVideoMetadata | null>;
  fetchR2Range?: (
    config: R2Config,
    bucket: string,
    key: string,
    range?: string,
  ) => Promise<R2StreamResult>;
  resolveLocal?: (slug: string) => Promise<LocalVideoFile | null>;
  openLocalStream?: (filePath: string, start: number, end: number) => ReadableStream<Uint8Array>;
}

const VIDEO_SELECT_COLUMNS = [
  'slug',
  'issue_slug',
  'repo_full_name',
  'title',
  'status',
  'storage_backend',
  'content_type',
  'size_bytes',
  'sha256',
  'duration_seconds',
  'verified_at',
  'updated_at',
].join(', ');

export function hasLiveSupabaseServiceConfig(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  if (!url || !serviceKey) return false;
  if (/placeholder|dummy/i.test(url) || /placeholder|dummy/i.test(serviceKey)) {
    return false;
  }
  return /^https?:\/\//.test(url);
}

/**
 * Look up a verified, ready GitHot video row from Supabase.
 * Returns null gracefully when Supabase is unconfigured, the 047 migration has
 * not been applied yet, or the row is not ready.
 */
export async function lookupReadyGithotVideo(
  slug: string,
  env: Record<string, string | undefined> = process.env,
): Promise<GithotVideoMetadata | null> {
  const parsed = parseGithotVideoSlug(slug);
  if (!parsed) return null;
  const config = getR2Config(env);
  if (!config || !env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;

  try {
    const sb = await createSupabaseServer();
    const { data, error } = await sb
      .from('public_githot_videos')
      .select(VIDEO_SELECT_COLUMNS)
      .eq('slug', parsed)
      .eq('status', 'ready')
      .not('verified_at', 'is', null)
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    const row = data as unknown as Omit<GithotVideoMetadata, 'etag' | 'r2_object_key' | 'r2_bucket'>;
    if (
      row.status !== 'ready' ||
      !row.verified_at ||
      row.size_bytes <= 0 || row.slug !== parsed || row.storage_backend !== 'r2'
    ) {
      return null;
    }
    return { ...row, r2_bucket: config.bucket, r2_object_key: githotObjectKeyForSlug(parsed), etag: null };
  } catch {
    return null;
  }
}

export async function resolveLocalGithotVideo(
  slug: string,
  customPublicDir?: string,
): Promise<LocalVideoFile | null> {
  const parsed = parseGithotVideoSlug(slug);
  if (!parsed) return null;

  const baseDir = customPublicDir
    ? path.resolve(/*turbopackIgnore: true*/ customPublicDir)
    : path.join(process.cwd(), 'public', 'githot');
  const filePath = customPublicDir
    ? path.resolve(/*turbopackIgnore: true*/ baseDir, `${parsed}.mp4`)
    : path.join(process.cwd(), 'public', 'githot', `${parsed}.mp4`);
  if (!filePath.startsWith(baseDir + path.sep)) return null;

  try {
    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile() || stat.size <= 0) return null;
    return {
      filePath,
      sizeBytes: stat.size,
      etag: `"local-${stat.size}-${Math.trunc(stat.mtimeMs)}"`,
    };
  } catch {
    return null;
  }
}

export function createLocalFileWebStream(
  filePath: string,
  start: number,
  end: number,
): ReadableStream<Uint8Array> {
  const stream = fs.createReadStream(filePath, { start, end });
  return new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on('data', (chunk: string | Buffer) => {
        const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
        controller.enqueue(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
      });
      stream.on('end', () => controller.close());
      stream.on('error', (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });
}

function buildVideoHeaders(opts: {
  slug: string;
  contentType: string;
  contentLength: number;
  etag: string;
  storage: 'r2' | 'local-fallback';
  contentRange?: string;
}): Headers {
  const headers = new Headers({
    'Content-Type': opts.contentType || 'video/mp4',
    'Content-Length': String(opts.contentLength),
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
    'Content-Disposition': `inline; filename="${opts.slug}.mp4"`,
    ETag: opts.etag,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-GitHot-Storage': opts.storage,
  });
  if (opts.contentRange) {
    headers.set('Content-Range', opts.contentRange);
  }
  return headers;
}

function etagMatches(ifNoneMatch: string | null, currentEtag: string): boolean {
  if (!ifNoneMatch) return false;
  const cleanCurrent = currentEtag.replace(/^W\//i, '').trim();
  return ifNoneMatch
    .split(',')
    .map((part) => part.replace(/^W\//i, '').trim())
    .some((part) => part === '*' || part === cleanCurrent);
}

export async function handleGithotVideoRequest(
  rawSlug: string,
  req: {
    method: 'GET' | 'HEAD';
    rangeHeader: string | null;
    ifNoneMatch: string | null;
  },
  deps: GithotVideoStreamDeps = {},
): Promise<Response> {
  const slug = parseGithotVideoSlug(rawSlug);
  if (!slug) {
    return Response.json(
      { error: 'Invalid GitHot video identifier' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const env = deps.env ?? process.env;
  const lookupMetadata =
    deps.lookupMetadata ?? ((s: string) => lookupReadyGithotVideo(s, env));
  const resolveLocal =
    deps.resolveLocal ?? ((s: string) => resolveLocalGithotVideo(s, deps.publicDir));
  const openLocalStream = deps.openLocalStream ?? createLocalFileWebStream;
  const fetchR2Range =
    deps.fetchR2Range ??
    (async (config: R2Config, bucket: string, key: string, range?: string) => {
      const client = createR2Client(config);
      return getR2VideoRange(client, bucket, key, range);
    });

  const metadata = await lookupMetadata(slug);
  const r2Config = getR2Config(env);

  // 1. Primary path: verified ready row in Supabase backed by private R2.
  if (
    metadata &&
    metadata.storage_backend === 'r2' &&
    r2Config &&
    metadata.r2_bucket === r2Config.bucket &&
    metadata.r2_object_key === githotObjectKeyForSlug(slug)
  ) {
    const etag = `"sha256-${metadata.sha256}"`;
    const range = parseByteRange(req.rangeHeader, metadata.size_bytes);

    if (range.kind === 'unsatisfiable') {
      return new Response(null, {
        status: 416,
        headers: {
          'Content-Range': `bytes */${metadata.size_bytes}`,
          'Accept-Ranges': 'bytes',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (range.kind === 'full' && etagMatches(req.ifNoneMatch, etag)) {
      return new Response(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
          'X-GitHot-Storage': 'r2',
        },
      });
    }

    if (req.method === 'HEAD') {
      const status = range.kind === 'partial' ? 206 : 200;
      const headers = buildVideoHeaders({
        slug,
        contentType: metadata.content_type,
        contentLength: range.length,
        etag,
        storage: 'r2',
        contentRange:
          range.kind === 'partial'
            ? `bytes ${range.start}-${range.end}/${metadata.size_bytes}`
            : undefined,
      });
      return new Response(null, { status, headers });
    }

    try {
      const upstreamRange =
        range.kind === 'partial' ? `bytes=${range.start}-${range.end}` : undefined;
      const r2Obj = await fetchR2Range(
        r2Config,
        metadata.r2_bucket,
        metadata.r2_object_key,
        upstreamRange,
      );
      const status = range.kind === 'partial' ? 206 : 200;
      const expectedRange = range.kind === 'partial'
        ? `bytes ${range.start}-${range.end}/${metadata.size_bytes}` : null;
      if (r2Obj.contentLength !== range.length || r2Obj.contentRange !== expectedRange) {
        await r2Obj.body.cancel();
        throw new Error('Unexpected video range');
      }
      const headers = buildVideoHeaders({
        slug,
        contentType: 'video/mp4',
        contentLength: r2Obj.contentLength ?? range.length,
        etag,
        storage: 'r2',
        contentRange:
          range.kind === 'partial'
            ? (r2Obj.contentRange ?? `bytes ${range.start}-${range.end}/${metadata.size_bytes}`)
            : undefined,
      });
      return new Response(r2Obj.body, { status, headers });
    } catch {
      // Fall through to local fallback when available; otherwise return 502.
      const fallback = await resolveLocal(slug);
      if (!fallback) {
        return Response.json(
          { error: 'Video storage temporarily unavailable' },
          { status: 502, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      return serveLocalVideo(slug, fallback, req, openLocalStream);
    }
  }

  // 2. Offline / pre-migration local fallback (`public/githot/<slug>.mp4`).
  const local = await resolveLocal(slug);
  if (local) {
    return serveLocalVideo(slug, local, req, openLocalStream);
  }

  return Response.json(
    { error: 'GitHot video not found' },
    { status: 404, headers: { 'Cache-Control': 'no-store' } },
  );
}

function serveLocalVideo(
  slug: string,
  local: LocalVideoFile,
  req: {
    method: 'GET' | 'HEAD';
    rangeHeader: string | null;
    ifNoneMatch: string | null;
  },
  openLocalStream: (filePath: string, start: number, end: number) => ReadableStream<Uint8Array>,
): Response {
  const range = parseByteRange(req.rangeHeader, local.sizeBytes);
  if (range.kind === 'unsatisfiable') {
    return new Response(null, {
      status: 416,
      headers: {
        'Content-Range': `bytes */${local.sizeBytes}`,
        'Accept-Ranges': 'bytes',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (range.kind === 'full' && etagMatches(req.ifNoneMatch, local.etag)) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: local.etag,
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        'X-GitHot-Storage': 'local-fallback',
      },
    });
  }

  const status = range.kind === 'partial' ? 206 : 200;
  const headers = buildVideoHeaders({
    slug,
    contentType: 'video/mp4',
    contentLength: range.length,
    etag: local.etag,
    storage: 'local-fallback',
    contentRange:
      range.kind === 'partial'
        ? `bytes ${range.start}-${range.end}/${local.sizeBytes}`
        : undefined,
  });

  if (req.method === 'HEAD') {
    return new Response(null, { status, headers });
  }

  const body = openLocalStream(local.filePath, range.start, range.end);
  return new Response(body, { status, headers });
}
