/**
 * Private Cloudflare R2 S3-compatible client utilities for GitHot MP4 storage.
 * Server-only: never import from 'use client' components or expose credentials.
 */
import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Readable } from 'node:stream';

export interface R2Config {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
}

export interface R2HeadResult {
  contentLength: number;
  etag: string | null;
  contentType: string | null;
  checksumSha256: string | null;
  metadata: Record<string, string>;
}

export interface R2StreamResult {
  body: ReadableStream<Uint8Array>;
  contentLength: number | null;
  contentRange: string | null;
  etag: string | null;
  contentType: string | null;
}

export interface R2PutOptions {
  contentLength: number;
  sha256Hex: string;
  sha256Base64: string;
  slug: string;
  issueSlug: string;
}

const ACCOUNT_ID_RE = /^[a-zA-Z0-9_-]{4,64}$/;
const BUCKET_NAME_RE = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;

export function isLocalTestEndpoint(url: URL): boolean {
  return (
    url.protocol === 'http:' &&
    (url.hostname === '127.0.0.1' || url.hostname === 'localhost')
  );
}

/**
 * Resolve private R2 configuration from server-side environment variables.
 * Returns null when unconfigured so pre-migration builds and offline fallback
 * continue to work without requiring R2 credentials.
 */
export function getR2Config(
  env: Record<string, string | undefined> = process.env,
): R2Config | null {
  const bucket = env.R2_BUCKET?.trim() ?? '';
  const accessKeyId = env.R2_ACCESS_KEY_ID?.trim() ?? '';
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY?.trim() ?? '';
  const rawEndpoint = env.R2_ENDPOINT?.trim() ?? '';
  const accountId = env.R2_ACCOUNT_ID?.trim() ?? '';

  if (!bucket || !accessKeyId || !secretAccessKey) return null;
  if (!BUCKET_NAME_RE.test(bucket)) return null;

  let endpoint = '';
  if (rawEndpoint) {
    let parsed: URL;
    try {
      parsed = new URL(rawEndpoint);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'https:' && !isLocalTestEndpoint(parsed)) {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    endpoint = parsed.origin;
  } else {
    if (!accountId || !ACCOUNT_ID_RE.test(accountId)) return null;
    endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  }

  const parsedEndpoint = new URL(endpoint);
  const forcePathStyle =
    env.R2_FORCE_PATH_STYLE === 'true' || isLocalTestEndpoint(parsedEndpoint);

  return {
    endpoint,
    bucket,
    accessKeyId,
    secretAccessKey,
    forcePathStyle,
  };
}

export function isR2Configured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return getR2Config(env) !== null;
}

export function createR2Client(config: R2Config): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    maxAttempts: 3,
  });
}

/**
 * Scrub credential values and signed query parameters from log/error text.
 */
export function sanitizeSecrets(
  input: string,
  env: Record<string, string | undefined> = process.env,
): string {
  let out = input;
  const secretValues = [
    env.R2_SECRET_ACCESS_KEY,
    env.R2_ACCESS_KEY_ID,
    env.SUPABASE_SERVICE_ROLE_KEY,
  ].filter((v): v is string => typeof v === 'string' && v.trim().length >= 4);

  for (const secret of secretValues) {
    out = out.split(secret).join('[REDACTED]');
  }

  out = out
    .replace(/([?&]X-Amz-(?:Signature|Credential|Security-Token)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(Authorization:\s*(?:Bearer|AWS4-HMAC-SHA256)\s+)[^\r\n]+/gi, '$1[REDACTED]');

  return out;
}

export function describeR2Target(config: R2Config | null): {
  configured: boolean;
  bucket: string | null;
  endpointHost: string | null;
} {
  if (!config) {
    return { configured: false, bucket: null, endpointHost: null };
  }
  return {
    configured: true,
    bucket: config.bucket,
    endpointHost: new URL(config.endpoint).host,
  };
}

export function normalizeEtag(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.replace(/^W\//i, '').replace(/^"|"$/g, '');
}

function isNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    e.$metadata?.httpStatusCode === 404 ||
    e.name === 'NotFound' ||
    e.name === 'NoSuchKey'
  );
}

export async function headR2Video(
  client: S3Client,
  bucket: string,
  key: string,
): Promise<R2HeadResult | null> {
  try {
    const res = await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
        ChecksumMode: 'ENABLED',
      }),
    );
    const metadata: Record<string, string> = {};
    for (const [k, v] of Object.entries(res.Metadata ?? {})) {
      metadata[k.toLowerCase()] = v;
    }
    return {
      contentLength: Number(res.ContentLength ?? 0),
      etag: normalizeEtag(res.ETag),
      contentType: res.ContentType ?? null,
      checksumSha256: res.ChecksumSHA256 ?? null,
      metadata,
    };
  } catch (err) {
    if (isNotFoundError(err)) return null;
    throw err;
  }
}

function toWebReadableStream(body: unknown): ReadableStream<Uint8Array> {
  if (!body) {
    throw new Error('R2 GetObject response contained an empty body');
  }
  if (body instanceof ReadableStream) {
    return body as ReadableStream<Uint8Array>;
  }
  const maybeSdkStream = body as {
    transformToWebStream?: () => ReadableStream<Uint8Array>;
    destroy?: () => void;
    cancel?: () => Promise<void>;
  };
  if (typeof maybeSdkStream.transformToWebStream === 'function') {
    return maybeSdkStream.transformToWebStream();
  }
  if (body instanceof Readable) {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        body.on('data', (chunk: Buffer | Uint8Array) => {
          controller.enqueue(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
        });
        body.on('end', () => controller.close());
        body.on('error', (err) => controller.error(err));
      },
      cancel() {
        body.destroy();
      },
    });
  }
  throw new Error('Unsupported R2 response body stream type');
}

export async function getR2VideoRange(
  client: S3Client,
  bucket: string,
  key: string,
  range?: string,
): Promise<R2StreamResult> {
  const res = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ...(range ? { Range: range } : {}),
    }),
  );

  return {
    body: toWebReadableStream(res.Body),
    contentLength: typeof res.ContentLength === 'number' ? res.ContentLength : null,
    contentRange: res.ContentRange ?? null,
    etag: normalizeEtag(res.ETag),
    contentType: res.ContentType ?? 'video/mp4',
  };
}

export async function putR2VideoObject(
  client: S3Client,
  bucket: string,
  key: string,
  body: Uint8Array | Buffer | Readable,
  opts: R2PutOptions,
): Promise<{ etag: string | null }> {
  const res = await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: 'video/mp4',
      ContentLength: opts.contentLength,
      ChecksumSHA256: opts.sha256Base64,
      CacheControl: 'private, max-age=31536000, immutable',
      Metadata: {
        sha256: opts.sha256Hex,
        slug: opts.slug,
        issue_slug: opts.issueSlug,
      },
    }),
  );
  return { etag: normalizeEtag(res.ETag) };
}
