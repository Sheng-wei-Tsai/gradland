# GitHot Private Video Storage (Cloudflare R2 + Supabase Metadata)

Operational guide for storing GitHot walkthrough MP4 recordings in a private Cloudflare R2 bucket, tracking verified metadata in Supabase, serving videos through Gradland's controlled same-origin streaming route, and sharing stable URLs with HengentOS without storing expiring credentials.

---

## 1. Architecture

```
Browser / HengentOS
   |
   |  GET / HEAD https://gradland.au/api/githot/videos/<slug>
   |  (Range: bytes=start-end, same-origin CSP `media-src 'self'`)
   v
Gradland Route Handler (`app/api/githot/videos/[slug]/route.ts`)
   |-- 1. Lookup verified `status = 'ready'` row through the RLS-protected `public.public_githot_videos` view using the public client key
   |-- 2. Stream byte range from PRIVATE Cloudflare R2 via `@aws-sdk/client-s3`
   |-- 3. Offline / pre-migration / outage fallback: `public/githot/<slug>.mp4`
   v
Private Cloudflare R2 bucket (no public r2.dev domain, no bucket listing)
```

Key invariants:
- **Private bucket only**: R2 holds raw MP4 bytes under deterministic keys `githot/<slug>.mp4` with no public `r2.dev` access.
- **Strict CSP**: `proxy.ts` sets `media-src 'self'`. Because playback streams through `/api/githot/videos/<slug>`, the browser never contacts R2 directly and never sees SigV4 credentials or bucket names.
- **Byte-range seeking**: `GET` and `HEAD` support `Accept-Ranges: bytes`, `206 Partial Content`, suffix ranges (`bytes=-N`), bounded open-ended chunks (`bytes=start-`), `416 Range Not Satisfiable`, and `ETag` / `If-None-Match` (`304 Not Modified`).
- **Pre-migration & offline resilience**:
  - Before `supabase/047_githot_videos.sql` is applied, or when R2 env vars are unset (local dev, CI build, offline review), `/api/githot/videos/<slug>` automatically serves `public/githot/<slug>.mp4` with full byte-range seeking and `X-GitHot-Storage: local-fallback`.
  - Both 25 December 2026 pilot recordings (`2026-12-25-rea.mp4` and `2026-12-25-planning-with-files.mp4`) stay in `public/githot/` until production R2 + migration 047 are verified live.
  - Non-dated archive links (such as `/githot/invoice-lookup.mp4` in `content/githot/2026-12-18.md`) remain plain links untouched by the video embedder.

---

## 2. One-Time Provisioning (Human Gate)

Do not run these steps autonomously from an agent session.

### 2.1 Cloudflare R2 (Private Bucket + Scoped Tokens)
1. Create a private R2 bucket (for example `gradland-githot-private`) in the Cloudflare dashboard.
2. Leave **Public Development URL (`r2.dev`)** and custom public domains **disabled**.
3. Create **two** bucket-scoped API tokens (least privilege):
   - **Runtime token (Vercel Production/Preview)**: `Object Read` permission on `gradland-githot-private` only.
   - **Ingest token (local `.env.local` only)**: `Object Read & Write` permission on `gradland-githot-private` only.
4. Set server-side env vars in Vercel (never prefix with `NEXT_PUBLIC_`):
   - `R2_ACCOUNT_ID`
   - `R2_BUCKET`
   - `R2_ACCESS_KEY_ID` (runtime read-only token)
   - `R2_SECRET_ACCESS_KEY` (runtime read-only token)
   - Optional: `R2_ENDPOINT` (only if using a jurisdiction-specific R2 endpoint such as EU).

### 2.2 Supabase Migration (`047_githot_videos.sql`)
1. Review `supabase/047_githot_videos.sql`.
2. Apply it to production via Supabase SQL Editor or `supabase db push`.
3. Verify it appears in production migrations and confirm least-privilege grants:
   - `anon` and `authenticated` can only `SELECT` safe public metadata columns on rows where `status = 'ready' and verified_at is not null` (never `r2_bucket`, `r2_object_key`, `etag`, or unverified rows).
   - `anon` and `authenticated` have zero `INSERT`, `UPDATE`, or `DELETE` privileges.
   - `service_role` has `SELECT`, `INSERT`, `UPDATE` (no `DELETE`; retire clips by setting `status = 'archived'`).

---

## 3. Local Idempotent Ingest CLI

The ingest script scans `content/githot/*.md` for dated walkthrough links (`/githot/YYYY-MM-DD-*.mp4`), validates each local MP4 (`ftyp` header, non-zero size), computes SHA-256 and MD5 digests, and syncs to private R2 + Supabase.

### 3.1 Dry Run (Default -- No Uploads, No DB Writes)
```bash
npm run githot:ingest
npm run githot:ingest -- --issue=2026-12-25
npm run githot:ingest -- --issue=2026-12-25 --json
```

Dry run reports each discovered clip's local size, SHA-256 digest, target R2 object key (`githot/<slug>.mp4`), and canonical streaming URL without making any network calls or printing secrets.

### 3.2 Apply Mode (Upload + Verify + Mark Ready)
After R2 is provisioned and migration `047` is applied, add the local read/write R2 token and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` and run:

```bash
npm run githot:ingest -- --issue=2026-12-25 --apply
```

What `--apply` does for each clip:
1. Checks both Supabase (`githot_videos`) and R2 (`HeadObject`).
2. **Idempotent skip**: if Supabase already has a `ready` row with matching `size_bytes` and `sha256` AND R2 `HeadObject` confirms matching size and checksum, skips the upload (`unchanged`).
3. **Recovery**: if R2 already holds the exact verified bytes from an interrupted run, skips re-upload and promotes Supabase to `ready` (`verified-existing`).
4. **Upload + verification gate**:
   - Marks Supabase row `status = 'uploading'`, `verified_at = null`.
   - Uploads MP4 to private R2 with `ContentType: 'video/mp4'`, `ContentLength`, `ChecksumSHA256`, and `Metadata.sha256`.
   - Calls `HeadObject` (`ChecksumMode: 'ENABLED'`) and verifies exact `ContentLength` plus cryptographic digest match (`ChecksumSHA256` or single-part MD5 `ETag`). Object metadata alone is insufficient.
   - Only if verification passes does it update `status = 'ready'` and `verified_at = now()` (also enforced by the DB check constraint `githot_videos_ready_requires_verification`).
   - If verification fails, marks `status = 'failed'`, `verified_at = null`, and exits non-zero.

### 3.3 Post-Ingest Verification
Verify live R2 streaming and range seeking against Gradland:
```bash
curl -sI https://gradland.au/api/githot/videos/2026-12-25-rea
curl -sI -H "Range: bytes=0-1023" https://gradland.au/api/githot/videos/2026-12-25-rea
```
Expected headers on the ranged request:
- `HTTP/2 206`
- `Content-Type: video/mp4`
- `Accept-Ranges: bytes`
- `Content-Range: bytes 0-1023/<total_bytes>`
- `X-GitHot-Storage: r2` (or `local-fallback` before migration/R2 setup)

---

## 4. Sharing URLs with HengentOS Without Storing Expiring Credentials

HengentOS (notes, vault entries, review boards, or automated summaries) must **never** store:
- Cloudflare R2 API keys (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`)
- Supabase service keys (`SUPABASE_SERVICE_ROLE_KEY`)
- Pre-signed S3/R2 URLs containing `X-Amz-Signature` / `X-Amz-Credential` / `X-Amz-Expires`

Instead, store and share only Gradland's stable, credential-free canonical URLs:

| Purpose | Canonical URL |
|---------|---------------|
| Direct MP4 stream (supports seeking) | `https://gradland.au/api/githot/videos/<slug>` |
| Issue page (context + commands + embedded player) | `https://gradland.au/githot/<issue_slug>` |

Examples for the 25 December 2026 pilot:
- `https://gradland.au/api/githot/videos/2026-12-25-rea`
- `https://gradland.au/api/githot/videos/2026-12-25-planning-with-files`
- `https://gradland.au/githot/2026-12-25`

Why this works cleanly with HengentOS:
1. **No expiry**: URLs never expire, so Obsidian/HengentOS vault notes remain permanently playable.
2. **Zero secrets in HengentOS**: Gradland holds the private read-only R2 token strictly in server-side Vercel env vars. Rotating R2 keys or migrating buckets requires zero edits in HengentOS.
3. **Offline / pre-production pilot**: Before production deployment, HengentOS can either reference the local vault copy or `http://localhost:3000/api/githot/videos/<slug>`, which serves from `public/githot/<slug>.mp4` via local fallback.
4. **Retiring a clip**: Updating `status = 'archived'` in `public.githot_videos` immediately stops R2 delivery for that slug without changing bucket policies or HengentOS links.
