/**
 * Recruitment-scam reports: shared types, allowlists and input validation.
 *
 * Reports are published only after admin review, and only in aggregate
 * (see supabase/035_scam_reports.sql). Nothing here calls Claude.
 */

export const RED_FLAGS = {
  free_email:         'Used a free email address (Gmail, Outlook…) while claiming to be a recruiter',
  no_company:         "Wouldn't name the company, agency or job ad",
  upfront_payment:    'Asked for money: fees, training, visa help or equipment',
  personal_documents: 'Asked early for ID, passport, TFN or bank details',
  off_platform_chat:  'Pushed the conversation to WhatsApp, Telegram or Signal',
  too_good:           'Unrealistic pay, or an offer with almost no requirements',
  generic_message:    "Generic flattery that didn't match my real background",
  no_interview:       'Offered a job without a real interview',
} as const;

export type RedFlag = keyof typeof RED_FLAGS;

export const CHANNELS = ['email', 'linkedin', 'whatsapp', 'sms', 'other'] as const;
export type Channel = (typeof CHANNELS)[number];

export const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'yahoo.com',
  'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'mail.com',
  'yandex.com', 'zoho.com',
]);

export interface PublicScamAlert {
  sender_email:      string;
  report_count:      number;
  red_flags:         RedFlag[];
  claimed_companies: string[];
  first_reported_at: string;
  last_reported_at:  string;
}

export interface ScamReportInput {
  sender_email:    string;
  sender_name:     string | null;
  claimed_company: string | null;
  channel:         Channel;
  red_flags:       RedFlag[];
  description:     string;
}

// Deliberately simple: one @, no spaces, a dot in the domain. Exact RFC parsing
// isn't the point; normalising so the same address always matches is.
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

/** Lower-cases and trims an address; returns null if it isn't a plausible email. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 6 || email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

export function isFreeEmailDomain(email: string): boolean {
  return FREE_EMAIL_DOMAINS.has(email.slice(email.lastIndexOf('@') + 1));
}

function optionalText(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null;
  // Strip control characters; keep it plain text.
  // eslint-disable-next-line no-control-regex
  const text = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return text || null;
}

export type ParseResult =
  | { ok: true;  value: ScamReportInput }
  | { ok: false; error: string };

/** Validates a report body from the client. Unknown red flags and channels are rejected. */
export function parseScamReport(body: unknown): ParseResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Invalid request body' };
  const b = body as Record<string, unknown>;

  const sender_email = normalizeEmail(b.sender_email);
  if (!sender_email) return { ok: false, error: 'Enter the email address the message came from' };

  const channel = typeof b.channel === 'string' ? b.channel : 'email';
  if (!(CHANNELS as readonly string[]).includes(channel)) return { ok: false, error: 'Invalid channel' };

  const flagsRaw = Array.isArray(b.red_flags) ? b.red_flags : [];
  if (flagsRaw.length > Object.keys(RED_FLAGS).length) return { ok: false, error: 'Too many red flags' };
  const red_flags: RedFlag[] = [];
  for (const f of flagsRaw) {
    if (typeof f !== 'string' || !(f in RED_FLAGS)) return { ok: false, error: 'Invalid red flag' };
    if (!red_flags.includes(f as RedFlag)) red_flags.push(f as RedFlag);
  }
  if (isFreeEmailDomain(sender_email) && !red_flags.includes('free_email')) red_flags.push('free_email');

  const description = optionalText(b.description, 2000);
  if (!description || description.length < 20) {
    return { ok: false, error: 'Describe what happened in at least 20 characters' };
  }

  return {
    ok: true,
    value: {
      sender_email,
      sender_name:     optionalText(b.sender_name, 120),
      claimed_company: optionalText(b.claimed_company, 120),
      channel:         channel as Channel,
      red_flags,
      description,
    },
  };
}
