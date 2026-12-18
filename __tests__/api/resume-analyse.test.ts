// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { NextRequest, NextResponse } from 'next/server';

// ── Subscription mock ─────────────────────────────────────────────────────────
const mockRequireSubscription    = vi.fn();
const mockCheckEndpointRateLimit = vi.fn().mockResolvedValue(true);
const mockRecordUsage            = vi.fn().mockResolvedValue(undefined);

vi.mock('@/lib/subscription', () => ({
  requireSubscription:    mockRequireSubscription,
  checkEndpointRateLimit: mockCheckEndpointRateLimit,
  recordUsage:            mockRecordUsage,
  rateLimitResponse: () =>
    new Response(JSON.stringify({ error: 'Rate limit exceeded.' }), { status: 429, headers: { 'content-type': 'application/json' } }),
}));

// ── Supabase mock: chainable builder that resolves to a configurable result ──
let previousRow: unknown = null;
const mockInsert = vi.fn();
let insertResult: { error: { message: string } | null } = { error: null };

function chain(result: unknown) {
  const b: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'gt', 'gte', 'or', 'order', 'limit']) b[m] = () => b;
  b.maybeSingle = () => Promise.resolve(result);
  b.then = (resolve: (v: unknown) => unknown) => resolve(result);
  return b;
}

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: vi.fn().mockReturnValue({
    from: (table: string) => table === 'resume_analyses'
      ? { ...chain({ data: previousRow, error: null }), insert: (row: unknown) => { mockInsert(row); return { then: (cb: (r: unknown) => void) => cb(insertResult) }; } }
      : chain({ data: [], error: null }),          // scraped_jobs → baseline demand
  }),
}));

// ── Anthropic mock ────────────────────────────────────────────────────────────
const mockMessagesCreate = vi.fn();
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn(function MockAnthropic() { return { messages: { create: mockMessagesCreate } }; }),
}));

const { POST } = await import('@/app/api/resume-analyse/route');

// ── Helpers ───────────────────────────────────────────────────────────────────
const FIXTURE = readFileSync('evals/resume-analyser/fixtures/no-metrics-duties.pdf');
const pdf = (bytes: Uint8Array = FIXTURE) => new File([bytes], 'resume.pdf', { type: 'application/pdf' });

function makeRequest(file: File | null, fields: Record<string, string> = {}): NextRequest {
  const req = new NextRequest('http://localhost/api/resume-analyse', { method: 'POST' });
  const fd = new FormData();
  if (file) fd.append('resume', file);
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  vi.spyOn(req, 'formData').mockResolvedValue(fd);
  return req;
}

const coachReply = (payload: unknown) => ({
  content: [{ type: 'text', text: JSON.stringify(payload) }],
  usage: { input_tokens: 500, output_tokens: 200 },
  stop_reason: 'end_turn',
});

const validAuth = { user: { id: 'u1' } };

describe('POST /api/resume-analyse', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    previousRow = null;
    insertResult = { error: null };
    mockCheckEndpointRateLimit.mockResolvedValue(true);
    delete process.env.ANTHROPIC_API_KEY;
  });

  it('returns 401 without a session', async () => {
    mockRequireSubscription.mockResolvedValueOnce(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
    expect((await POST(makeRequest(pdf()))).status).toBe(401);
  });

  it('returns 403 without an active plan', async () => {
    mockRequireSubscription.mockResolvedValueOnce(NextResponse.json({ code: 'SUBSCRIPTION_REQUIRED' }, { status: 403 }));
    expect((await POST(makeRequest(pdf()))).status).toBe(403);
  });

  describe('authenticated', () => {
    beforeEach(() => mockRequireSubscription.mockResolvedValue(validAuth));

    it('returns 429 when the endpoint limit is reached', async () => {
      mockCheckEndpointRateLimit.mockResolvedValueOnce(false);
      expect((await POST(makeRequest(pdf()))).status).toBe(429);
    });

    it('validates the upload', async () => {
      expect((await POST(makeRequest(null))).status).toBe(400);
      expect((await POST(makeRequest(new File(['x'], 'r.docx', { type: 'application/msword' })))).status).toBe(400);
      expect((await POST(makeRequest(pdf(new Uint8Array(5 * 1024 * 1024 + 1))))).status).toBe(400);
    });

    it('returns 422 with advice when the PDF has no readable text layer', async () => {
      const res = await POST(makeRequest(pdf(new Uint8Array(2048))));
      expect(res.status).toBe(422);
      expect((await res.json()).error).toMatch(/text PDF/);
      expect(mockRecordUsage).not.toHaveBeenCalled();
    });

    it('scores without an API key — the score never depends on the model', async () => {
      const res = await POST(makeRequest(pdf()));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.coaching).toBeNull();
      expect(body.report.version).toMatch(/^\d{4}\.\d{2}-\d+$/);
      expect(body.report.score).toBeGreaterThanOrEqual(30);
      expect(body.report.score).toBeLessThanOrEqual(68);
      expect(body.report.criteria.find((c: { id: string }) => c.id === 'quantified').measured).toMatch(/0 of 7 bullets/);
      expect(mockMessagesCreate).not.toHaveBeenCalled();
      expect(mockRecordUsage).toHaveBeenCalledWith('u1', 'resume-analyse');
    });

    it('uses the requested role and level', async () => {
      const body = await (await POST(makeRequest(pdf(), { role: 'data-engineer', level: 'senior' }))).json();
      expect(body.report.role.id).toBe('data-engineer');
      expect(body.report.level).toBe('senior');
      expect(body.inferredRoleId).toBe('software-engineer');
    });

    it('ignores an unknown role or level', async () => {
      const body = await (await POST(makeRequest(pdf(), { role: 'astronaut', level: 'ceo' }))).json();
      expect(body.report.role.id).toBe('software-engineer');
      expect(body.report.level).toBe('graduate');
    });

    it('adds validated coaching and drops rewrites that invent numbers', async () => {
      process.env.ANTHROPIC_API_KEY = 'sk-test';
      mockMessagesCreate.mockResolvedValueOnce(coachReply({
        rewrites: [
          { before: 'Responsible for fixing bugs', after: 'Fixed [N] production bugs in the claims system, cutting open defects by [X]%', why: 'Outcome plus metric slots' },
          { before: 'Helped with testing', after: 'Tested 40 releases and cut regressions by 30%', why: 'Invented figures' },
        ],
        summary: 'Software developer with 2 years building Java and Spring systems.',
      }));
      const body = await (await POST(makeRequest(pdf()))).json();
      expect(body.coaching.rewrites).toHaveLength(1);
      expect(body.coaching.rewrites[0].after).toMatch(/^Fixed \[N\]/);
      expect(body.coaching.summary).toMatch(/2 years/);
    });

    it('sends the model text bullets only (no PDF), with thinking off', async () => {
      process.env.ANTHROPIC_API_KEY = 'sk-test';
      mockMessagesCreate.mockResolvedValueOnce(coachReply({ rewrites: [], summary: null }));
      await POST(makeRequest(pdf()));
      const req = mockMessagesCreate.mock.calls[0][0];
      expect(req.model).toBe('claude-haiku-5-5');
      expect(req.thinking).toEqual({ type: 'disabled' });
      expect(typeof req.messages[0].content).toBe('string');
      expect(req.messages[0].content).toMatch(/<resume_bullets>/);
    });

    it('still returns the report when coaching fails', async () => {
      process.env.ANTHROPIC_API_KEY = 'sk-test';
      mockMessagesCreate.mockRejectedValueOnce(new Error('overloaded'));
      const res = await POST(makeRequest(pdf()));
      expect(res.status).toBe(200);
      expect((await res.json()).coaching).toBeNull();
    });

    it('stores points per criterion (no resume text) with the rubric version', async () => {
      await POST(makeRequest(pdf()));
      const row = mockInsert.mock.calls[0][0];
      expect(row).toMatchObject({ user_id: 'u1', rubric_version: expect.any(String), target_role: 'software-engineer' });
      expect(row.criteria[0]).toEqual({ id: expect.any(String), earned: expect.any(Number), weight: expect.any(Number) });
      expect(JSON.stringify(row)).not.toMatch(/Responsible for/);
    });

    it('logs when the insert fails but still answers', async () => {
      insertResult = { error: { message: 'column missing' } };
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect((await POST(makeRequest(pdf()))).status).toBe(200);
      expect(spy).toHaveBeenCalledWith('[resume-analyse] insert failed:', 'column missing');
      spy.mockRestore();
    });

    it('returns the previous score for progress tracking', async () => {
      previousRow = { overall_score: 40, analysed_at: '2026-12-01T00:00:00Z', rubric_version: 'x', criteria: [{ id: 'quantified', earned: 0 }] };
      const body = await (await POST(makeRequest(pdf()))).json();
      expect(body.previous).toEqual({ score: 40, analysedAt: '2026-12-01T00:00:00Z', criteria: [{ id: 'quantified', earned: 0 }] });
    });
  });
});
