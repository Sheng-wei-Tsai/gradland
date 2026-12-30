/**
 * The one job-search action to show first on the dashboard, read from the
 * member's own tracker. Pure, so the order is tested.
 */

import type { ApplicationStatus, TrackedApplication } from './applications';

export type TrackerTab = 'applications' | 'saved';

export interface NextStep {
  title: string;
  body: string;
  cta: string;
  /** A page to open, or a tracker tab to show. */
  href?: string;
  tab?: TrackerTab;
}

const DAY = 86_400_000;
export const QUIET_DAYS = 14;

export function inferPrepRole(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('devops') || t.includes('cloud') || t.includes('infrastructure')) return 'devops-cloud';
  if (t.includes('data') && (t.includes('engineer') || t.includes('analyst')))    return 'data-engineer';
  if (t.includes('mobile') || t.includes('ios') || t.includes('android'))         return 'react-native';
  if (t.includes('qa') || t.includes('test') || t.includes('quality'))            return 'qa-engineer';
  if (t.includes('front') || t.includes('react') || t.includes('vue') || t.includes('angular')) return 'junior-frontend';
  if (t.includes('back') || t.includes('node') || t.includes('python') || t.includes('java')) return 'junior-backend';
  return 'junior-fullstack';
}

/** Days since the member last recorded anything on this application. */
function quietDays(app: TrackedApplication, now: number): number {
  const last = Math.max(Date.parse(app.appliedAt) || 0, Date.parse(app.updatedAt ?? '') || 0);
  return last ? Math.floor((now - last) / DAY) : 0;
}

export function nextJobStep(applications: TrackedApplication[], savedJobIds: string[], now = Date.now()): NextStep {
  const interview = applications.find(a => a.status === 'interview');
  if (interview) return {
    title: `Prepare for your interview at ${interview.company}`,
    body: `${interview.title}. Practise the questions for this kind of role, then record what happens next.`,
    cta: 'Practise now', href: `/interview-prep/${inferPrepRole(interview.title)}`,
  };

  const offer = applications.find(a => a.status === 'offer');
  if (offer) return {
    title: `Decide on your offer from ${offer.company}`,
    body: 'Check the salary against the visa thresholds before you accept, then record your decision here.',
    cta: 'Check the salary', href: '/au-insights?tab=salary',
  };

  const unconfirmed = applications.filter(a => !a.confirmed && a.status === 'applied').length;
  if (unconfirmed) return {
    title: unconfirmed === 1 ? 'Did you submit this application?' : `Did you submit these ${unconfirmed} applications?`,
    body: 'Opening an apply page is not a submission. Confirm the ones you sent.',
    cta: 'Review applications', tab: 'applications',
  };

  const quiet = applications
    .filter(a => a.status === 'applied')
    .map(app => ({ app, days: quietDays(app, now) }))
    .filter(q => q.days >= QUIET_DAYS)
    .sort((a, b) => b.days - a.days);
  if (quiet.length) return {
    title: quiet.length === 1 ? `Follow up with ${quiet[0].app.company}` : `Follow up on ${quiet.length} applications`,
    body: `Nothing recorded for ${quiet[0].days} days${quiet.length > 1 ? ` on the oldest, at ${quiet[0].app.company}` : ''}. Contact the employer, or record the outcome.`,
    cta: 'Update applications', tab: 'applications',
  };

  const tracked = new Set(applications.map(a => a.jobId));
  const waiting = savedJobIds.filter(id => !tracked.has(id)).length;
  if (waiting) return {
    title: waiting === 1 ? 'Apply for the job you saved' : `Apply for one of your ${waiting} saved jobs`,
    body: 'Check that the ad is still open and that it fits your work rights.',
    cta: 'Open saved jobs', tab: 'saved',
  };

  return {
    title: 'Find a job that fits your work rights',
    body: 'New ads are collected twice a day. Save the ones you like, and confirm here after you apply.',
    cta: 'Browse jobs', href: '/jobs',
  };
}

const TRACKER_ORDER: Record<ApplicationStatus, number> = {
  interview: 0, offer: 1, applied: 2, accepted: 3, started: 3, rejected: 4, withdrawn: 4,
};

/** Live interviews and offers first, closed applications last. Keeps the given order within each group. */
export function sortForTracker(applications: TrackedApplication[]): TrackedApplication[] {
  return [...applications].sort((a, b) => TRACKER_ORDER[a.status] - TRACKER_ORDER[b.status]);
}
