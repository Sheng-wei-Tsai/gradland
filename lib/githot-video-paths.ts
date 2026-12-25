/**
 * Pure URL, slug, object-key, and HTTP byte-range helpers for GitHot videos.
 * Safe to import from Server Components, Route Handlers, CLI scripts, and tests.
 */

export const GITHOT_VIDEO_SLUG_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/;
export const GITHOT_LOCAL_MP4_HREF_RE = /^\/githot\/(\d{4}-\d{2}-\d{2}-[a-z0-9-]+)\.mp4$/;
export const GITHOT_MAX_SLUG_LENGTH = 120;

/**
 * Default upper bound for open-ended Range requests (`bytes=start-`).
 * Keeps each 206 streaming chunk bounded well below serverless limits while
 * letting browsers smoothly request subsequent ranges on playback or seek.
 */
export const DEFAULT_OPEN_ENDED_CHUNK_BYTES = 2 * 1024 * 1024;

export function parseGithotVideoSlug(raw: string): string | null {
  if (!raw || raw.length > GITHOT_MAX_SLUG_LENGTH + 4) return null;
  const normalized = raw.endsWith('.mp4') ? raw.slice(0, -4) : raw;
  if (normalized.length > GITHOT_MAX_SLUG_LENGTH) return null;
  if (!GITHOT_VIDEO_SLUG_RE.test(normalized)) return null;
  return normalized;
}

export function githotVideoStreamPath(slug: string): string {
  const parsed = parseGithotVideoSlug(slug);
  if (!parsed) {
    throw new Error(`Invalid GitHot video slug: ${slug}`);
  }
  return `/api/githot/videos/${parsed}`;
}

/**
 * Convert a dated first-party markdown href (`/githot/YYYY-MM-DD-slug.mp4`)
 * into its controlled same-origin streaming path (`/api/githot/videos/YYYY-MM-DD-slug`).
 * Returns null for archive links (such as `/githot/invoice-lookup.mp4`) and
 * external URLs so callers leave them untouched.
 */
export function githotVideoHrefToStreamUrl(href: string): string | null {
  const match = href.match(GITHOT_LOCAL_MP4_HREF_RE);
  if (!match) return null;
  const slug = parseGithotVideoSlug(match[1]);
  return slug ? `/api/githot/videos/${slug}` : null;
}

export function githotObjectKeyForSlug(slug: string): string {
  const parsed = parseGithotVideoSlug(slug);
  if (!parsed) {
    throw new Error(`Invalid GitHot video slug: ${slug}`);
  }
  return `githot/${parsed}.mp4`;
}

export function githotIssueSlugFromVideoSlug(slug: string): string {
  const parsed = parseGithotVideoSlug(slug);
  if (!parsed) {
    throw new Error(`Invalid GitHot video slug: ${slug}`);
  }
  return parsed.slice(0, 10);
}

export type ByteRangeResult =
  | { kind: 'full'; start: 0; end: number; length: number }
  | { kind: 'partial'; start: number; end: number; length: number }
  | { kind: 'unsatisfiable' };

export function parseByteRange(
  rangeHeader: string | null,
  totalSize: number,
  maxOpenEndedChunkBytes = DEFAULT_OPEN_ENDED_CHUNK_BYTES,
): ByteRangeResult {
  if (!Number.isInteger(totalSize) || totalSize <= 0) {
    return { kind: 'unsatisfiable' };
  }

  if (!rangeHeader || !rangeHeader.trim()) {
    return { kind: 'full', start: 0, end: totalSize - 1, length: totalSize };
  }

  const trimmed = rangeHeader.trim();
  const match = /^bytes=(\d*)-(\d*)$/i.exec(trimmed);
  if (!match) {
    return { kind: 'unsatisfiable' };
  }

  const [, startStr, endStr] = match;
  if (!startStr && !endStr) {
    return { kind: 'unsatisfiable' };
  }

  // Suffix range: bytes=-N (last N bytes)
  if (!startStr && endStr) {
    const suffixLength = Number(endStr);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      return { kind: 'unsatisfiable' };
    }
    const clamped = Math.min(suffixLength, totalSize);
    const start = totalSize - clamped;
    const end = totalSize - 1;
    return { kind: 'partial', start, end, length: end - start + 1 };
  }

  const start = Number(startStr);
  if (!Number.isSafeInteger(start) || start < 0 || start >= totalSize) {
    return { kind: 'unsatisfiable' };
  }

  // Open-ended range: bytes=start-
  if (!endStr) {
    const chunkCap = Math.max(1, maxOpenEndedChunkBytes);
    const end = Math.min(totalSize - 1, start + chunkCap - 1);
    return { kind: 'partial', start, end, length: end - start + 1 };
  }

  const requestedEnd = Number(endStr);
  if (!Number.isSafeInteger(requestedEnd) || requestedEnd < start) {
    return { kind: 'unsatisfiable' };
  }

  const end = Math.min(requestedEnd, totalSize - 1);
  return { kind: 'partial', start, end, length: end - start + 1 };
}
