/**
 * Local idempotent GitHot MP4 ingest CLI.
 *
 * Defaults to DRY-RUN mode (no R2 uploads, no Supabase writes).
 * Pass --apply explicitly to upload to private R2, verify size + checksum via
 * HeadObject, and mark Supabase `githot_videos` rows as `ready`.
 *
 * Usage:
 *   npm run githot:ingest
 *   npm run githot:ingest -- --issue=2026-12-25
 *   npm run githot:ingest -- --issue=2026-12-25 --json
 *   npm run githot:ingest -- --issue=2026-12-25 --apply
 */
import fs from 'node:fs';
import { createSupabaseService } from '@/lib/auth-server';
import {
  createR2Client,
  getR2Config,
  headR2Video,
  putR2VideoObject,
  sanitizeSecrets,
} from '@/lib/githot-r2';
import type { GithotVideoMetadata } from '@/lib/githot-videos';
import {
  runGithotIngest,
  type IngestMetadataStore,
  type IngestR2Adapter,
  type IngestUpsertPayload,
} from './lib/githot-ingest';

interface CliArgs {
  apply: boolean;
  json: boolean;
  help: boolean;
  issueFilter?: string;
  slugFilter?: string;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { apply: false, json: false, help: false };
  for (const raw of argv) {
    if (raw === '--apply') {
      args.apply = true;
    } else if (raw === '--dry-run') {
      args.apply = false;
    } else if (raw === '--json') {
      args.json = true;
    } else if (raw === '--help' || raw === '-h') {
      args.help = true;
    } else if (raw.startsWith('--issue=')) {
      args.issueFilter = raw.slice('--issue='.length);
    } else if (raw.startsWith('--slug=')) {
      args.slugFilter = raw.slice('--slug='.length);
    } else {
      throw new Error(`Unknown option: ${raw}`);
    }
  }
  return args;
}

function printHelp() {
  console.log([
    'Usage: npx tsx --env-file-if-exists=.env.local scripts/ingest-githot-videos.ts [options]',
    '',
    'Options:',
    '  --dry-run              Preview discovered MP4s, hashes, and target keys (default)',
    '  --apply                Upload to private R2, verify size/checksum, and update Supabase',
    '  --issue=YYYY-MM-DD     Limit to one GitHot issue date',
    '  --slug=YYYY-MM-DD-id   Limit to one GitHot video slug',
    '  --json                 Emit machine-readable JSON summary (no secrets)',
    '  --help, -h             Show this help',
  ].join('\n'));
}

function buildLiveAdapters(): { r2: IngestR2Adapter; store: IngestMetadataStore } {
  const config = getR2Config(process.env);
  if (!config) {
    throw new Error(
      'Missing private R2 configuration (R2_ACCOUNT_ID or R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).',
    );
  }
  const client = createR2Client(config);
  const sb = createSupabaseService();

  const r2: IngestR2Adapter = {
    headObject: (bucket, key) => headR2Video(client, bucket, key),
    putObject: (bucket, key, filePath, opts) =>
      putR2VideoObject(client, bucket, key, fs.createReadStream(filePath), opts),
  };

  const store: IngestMetadataStore = {
    async getRow(slug: string): Promise<GithotVideoMetadata | null> {
      const { data, error } = await sb
        .from('githot_videos')
        .select(
          'slug, issue_slug, repo_full_name, title, status, storage_backend, r2_bucket, r2_object_key, content_type, size_bytes, sha256, etag, duration_seconds, verified_at, updated_at',
        )
        .eq('slug', slug)
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(`Supabase read failed: ${error.message}`);
      return (data as unknown as GithotVideoMetadata) ?? null;
    },
    async upsertRow(row: IngestUpsertPayload): Promise<void> {
      const { error } = await sb
        .from('githot_videos')
        .upsert(row, { onConflict: 'slug' });
      if (error) throw new Error(`Supabase upsert failed: ${error.message}`);
    },
  };

  return { r2, store };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const adapters = args.apply ? buildLiveAdapters() : undefined;
  const summary = await runGithotIngest({
    apply: args.apply,
    issueFilter: args.issueFilter,
    slugFilter: args.slugFilter,
    r2: adapters?.r2,
    store: adapters?.store,
  });

  if (args.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || 'https://gradland.au').replace(/\/$/, '');
    console.log(`GitHot video ingest [${summary.mode}]`);
    console.log(
      `  R2 configured: ${summary.r2.configured}${summary.r2.bucket ? ` (bucket=${summary.r2.bucket}, host=${summary.r2.endpointHost})` : ''}`,
    );
    console.log(`  Supabase service configured: ${summary.supabaseConfigured}`);
    console.log(`  Videos matched: ${summary.items.length}`);
    for (const item of summary.items) {
      console.log(
        `  - ${item.slug} [${item.action}] ${item.sizeBytes} bytes sha256=${item.sha256.slice(0, 12)}... key=${item.r2ObjectKey} url=${appOrigin}${item.streamPath}`,
      );
      if (item.error) {
        console.error(`    error: ${item.error}`);
      }
    }
    if (summary.mode === 'dry-run') {
      console.log('Dry run only. Re-run with --apply after provisioning R2 and applying migration 047.');
    }
  }

  if (!summary.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  const msg = sanitizeSecrets(err instanceof Error ? err.message : String(err), process.env);
  console.error(`GitHot ingest failed: ${msg}`);
  process.exitCode = 1;
});
