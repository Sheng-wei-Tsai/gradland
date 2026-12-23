/**
 * Job-application tracking: confirmed submissions, stage history, and honest
 * treatment of legacy rows that were written when an apply link was opened.
 *
 * Pure helpers — used by the dashboard, jobs page, and API routes.
 */

export const APPLICATION_STATUSES = [
  'applied', 'interview', 'offer', 'accepted', 'started', 'rejected', 'withdrawn',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const NETWORK_RESULTS = {
  none: 'No contact recorded', waiting: 'Waiting for a reply', clarified: 'Clarified eligibility',
  feedback: 'Received feedback', introduced: 'Got an introduction',
  referred: 'Referral submitted', unhelpful: 'No useful information',
};
export const ROLE_FITS = ['unknown', 'relevant', 'partly', 'not_relevant'] as const;
export type RoleFit = (typeof ROLE_FITS)[number];

export const APPLICATION_SELECT_LEGACY =
  'id,job_id,title,company,url,status,applied_at,notes,updated_at';

export const APPLICATION_SELECT_FULL =
  `${APPLICATION_SELECT_LEGACY},confirmed,source,networking_result,role_fit,interview_at,offer_at,accepted_at,started_at,rejected_at,withdrawn_at,ever_interviewed,ever_offered,ever_accepted,ever_started` as const;

const PROGRESS_RANK: Record<string, number> = {
  applied: 1,
  interview: 2,
  offer: 3,
  accepted: 4,
  started: 5,
};

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === 'string' && (APPLICATION_STATUSES as readonly string[]).includes(value);
}

export function isRoleFit(value: unknown): value is RoleFit {
  return typeof value === 'string' && (ROLE_FITS as readonly string[]).includes(value);
}

export interface ApplicationRow {
  id: string;
  job_id: string;
  title: string;
  company: string;
  url: string;
  status: string;
  applied_at: string;
  notes?: string | null;
  updated_at?: string | null;
  confirmed?: boolean | null;
  networking_result?: string | null;
  source?: string | null;
  role_fit?: string | null;
  interview_at?: string | null;
  offer_at?: string | null;
  accepted_at?: string | null;
  started_at?: string | null;
  rejected_at?: string | null;
  withdrawn_at?: string | null;
  ever_interviewed?: boolean | null;
  ever_offered?: boolean | null;
  ever_accepted?: boolean | null;
  ever_started?: boolean | null;
}

export interface TrackedApplication {
  id: string;
  jobId: string;
  title: string;
  company: string;
  url: string;
  status: ApplicationStatus;
  appliedAt: string;
  notes: string | null;
  updatedAt: string | null;
  confirmed: boolean;
  legacyUnconfirmed: boolean;
  networkResult: string;
  source: string | null;
  roleFit: RoleFit;
  interviewAt: string | null;
  offerAt: string | null;
  acceptedAt: string | null;
  startedAt: string | null;
  rejectedAt: string | null;
  withdrawnAt: string | null;
  /** True only when an interview was recorded — never inferred from a later stage. */
  everInterviewed: boolean;
  everOffered: boolean;
  everAccepted: boolean;
  everStarted: boolean;
  interviewRecorded: boolean;
}

export function normaliseApplication(row: ApplicationRow): TrackedApplication {
  const status = isApplicationStatus(row.status) ? row.status : 'applied';
  const confirmed = row.confirmed === true;
  const interviewRecorded =
    row.ever_interviewed === true || Boolean(row.interview_at) || status === 'interview';
  const everOffered =
    row.ever_offered === true || Boolean(row.offer_at) ||
    status === 'offer' || status === 'accepted' || status === 'started';
  const everAccepted =
    row.ever_accepted === true || Boolean(row.accepted_at) ||
    status === 'accepted' || status === 'started';
  const everStarted = row.ever_started === true || Boolean(row.started_at) || status === 'started';

  return {
    id: row.id,
    jobId: row.job_id,
    title: row.title,
    company: row.company,
    url: row.url,
    status,
    appliedAt: row.applied_at,
    notes: row.notes ?? null,
    updatedAt: row.updated_at ?? null,
    confirmed,
    legacyUnconfirmed: !confirmed,
    networkResult: row.networking_result ?? 'none',
    source: row.source ?? null,
    roleFit: isRoleFit(row.role_fit) ? row.role_fit : 'unknown',
    interviewAt: row.interview_at ?? null,
    offerAt: row.offer_at ?? null,
    acceptedAt: row.accepted_at ?? null,
    startedAt: row.started_at ?? null,
    rejectedAt: row.rejected_at ?? null,
    withdrawnAt: row.withdrawn_at ?? null,
    everInterviewed: interviewRecorded,
    everOffered,
    everAccepted,
    everStarted,
    interviewRecorded,
  };
}

export interface ApplicationStats {
  total: number;
  confirmed: number;
  unconfirmed: number;
  currentInterview: number;
  everInterviewed: number;
  everOffered: number;
  everAccepted: number;
  everStarted: number;
  relevantFit: number;
}

export function applicationStats(rows: TrackedApplication[]): ApplicationStats {
  return {
    total: rows.length,
    confirmed: rows.filter(r => r.confirmed).length,
    unconfirmed: rows.filter(r => !r.confirmed).length,
    currentInterview: rows.filter(r => r.status === 'interview').length,
    everInterviewed: rows.filter(r => r.everInterviewed).length,
    everOffered: rows.filter(r => r.everOffered).length,
    everAccepted: rows.filter(r => r.everAccepted).length,
    everStarted: rows.filter(r => r.everStarted).length,
    relevantFit: rows.filter(r => r.roleFit === 'relevant').length,
  };
}

/** Opening or cancelling an apply page must never count as a submission. */
export function shouldRecordOnApplyClick(): boolean {
  return false;
}

/**
 * Re-confirming a submission must not overwrite a later stage
 * (interview, offer, accepted, started) or a closed outcome.
 */
export function shouldKeepCurrentStatus(current: string, incoming: string): boolean {
  if (incoming !== 'applied') return false;
  if (current === 'rejected' || current === 'withdrawn') return true;
  return (PROGRESS_RANK[current] ?? 0) > PROGRESS_RANK.applied;
}

export function confirmWrite(
  existing: TrackedApplication | null,
  nowIso: string,
): { action: 'insert' | 'update' | 'noop'; patch: Record<string, unknown> } {
  if (!existing) {
    return {
      action: 'insert',
      patch: {
        status: 'applied',
        confirmed: true,
        applied_at: nowIso,
        updated_at: nowIso,
      },
    };
  }
  if (existing.confirmed && existing.status !== 'applied') {
    return { action: 'noop', patch: {} };
  }
  if (shouldKeepCurrentStatus(existing.status, 'applied')) {
    return {
      action: existing.confirmed ? 'noop' : 'update',
      patch: existing.confirmed ? {} : { confirmed: true, updated_at: nowIso },
    };
  }
  if (existing.confirmed && existing.status === 'applied') {
    return { action: 'noop', patch: {} };
  }
  return {
    action: 'update',
    patch: { confirmed: true, status: existing.status === 'applied' ? 'applied' : existing.status, updated_at: nowIso },
  };
}

export function stagePatch(
  current: TrackedApplication,
  nextStatus: ApplicationStatus,
  nowIso: string,
): Record<string, unknown> {
  const patch: Record<string, unknown> = { status: nextStatus, updated_at: nowIso };

  if (nextStatus === 'interview') {
    patch.ever_interviewed = true;
    if (!current.interviewAt) patch.interview_at = nowIso;
  }
  if (nextStatus === 'offer') {
    patch.ever_offered = true;
    if (!current.offerAt) patch.offer_at = nowIso;
  }
  if (nextStatus === 'accepted') {
    patch.ever_offered = true;
    patch.ever_accepted = true;
    if (!current.offerAt) patch.offer_at = nowIso;
    if (!current.acceptedAt) patch.accepted_at = nowIso;
  }
  if (nextStatus === 'started') {
    patch.ever_offered = true;
    patch.ever_accepted = true;
    patch.ever_started = true;
    if (!current.offerAt) patch.offer_at = nowIso;
    if (!current.acceptedAt) patch.accepted_at = nowIso;
    if (!current.startedAt) patch.started_at = nowIso;
  }
  if (nextStatus === 'rejected' && !current.rejectedAt) patch.rejected_at = nowIso;
  if (nextStatus === 'withdrawn' && !current.withdrawnAt) patch.withdrawn_at = nowIso;

  return patch;
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  accepted: 'Accepted',
  started: 'Started',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

export const FIT_LABELS: Record<RoleFit, string> = {
  unknown: 'Fit not recorded',
  relevant: 'Relevant to target role',
  partly: 'Partly relevant',
  not_relevant: 'Not the target role',
};

export function networkHrefForJob(jobId: string): string {
  return `/network?job=${encodeURIComponent(jobId)}`;
}
