import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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
    new Response(
      JSON.stringify({ error: 'Rate limit exceeded.', code: 'RATE_LIMIT_EXCEEDED' }),
      { status: 429, headers: { 'content-type': 'application/json' } },
    ),
}));

// ── Supabase mock ─────────────────────────────────────────────────────────────
const mockInsertThen = vi.fn();
const mockInsert     = vi.fn().mockReturnValue({ then: mockInsertThen });
const mockFrom       = vi.fn().mockReturnValue({ insert: mockInsert });

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: vi.fn().mockReturnValue({ from: mockFrom }),
}));

// ── Anthropic mock ────────────────────────────────────────────────────────────
const mockMessagesCreate = vi.fn();

vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn(function MockAnthropic() {
    return { messages: { create: mockMessagesCreate } };
  }),
}));

const { POST } = await import('@/app/api/resume-analyse/route');

// ── Helpers ───────────────────────────────────────────────────────────────────
// A real resume PDF, so text extraction and the rule-based checks run for real.
const RESUME_PDF = readFileSync(join(process.cwd(), 'evals/resume-analyser/fixtures/strong-au-grad.pdf'));
// A valid PDF with one blank page: no text layer, like a scanned resume.
const BLANK_PDF = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj
trailer<</Root 1 0 R>>
%%EOF`;

function makePdfFile(sizeBytes?: number): File {
  const body = sizeBytes === undefined ? new Uint8Array(RESUME_PDF) : new Uint8Array(sizeBytes);
  return new File([body], 'resume.pdf', { type: 'application/pdf' });
}

function makeRequest(file: File | null): NextRequest {
  const req = new NextRequest('http://localhost/api/resume-analyse', { method: 'POST' });
  const fd  = new FormData();
  if (file) fd.append('resume', file);
  vi.spyOn(req, 'formData').mockResolvedValue(fd);
  return req;
}

const rated = (rating: number, quote: string) => ({ rating, evidence: [quote], feedback: 'Specific feedback.' });
// Ratings add up to 12 of 15, so the content score is 80. strong-au-grad passes every check.
const validModelOutput = {
  summary: 'A solid resume for the AU market.',
  criteria: {
    impact:         rated(3, 'Cut median page load from 2.9s to 1.5s (48%) by adding PostgreSQL indexes and caching'),
    technical:      rated(2, 'Set up GitHub Actions CI with 140 Jest tests'),
    skillsEvidence: rated(2, 'Built a FastAPI service'),
    clarity:        rated(2, 'Led a team of 40 engineers at Google'),
    targeting:      rated(3, 'Graduate software engineer'),
  },
  strengths:     [{ point: 'Quantified achievements', evidence: ['raised module coverage from 41% to 78%'] }],
  actionItems:   [{ priority: 'medium', action: 'Add a LinkedIn link' }],
  topRolesMatch: ['Software Engineer'],
  missingSkills: [],
};
const modelReply = (output: unknown) => ({
  content: [{ type: 'text', text: JSON.stringify(output) }],
  stop_reason: 'end_turn',
  usage: { input_tokens: 4000, output_tokens: 600 },
});

const validAuth = { user: { id: 'u1' } };

describe('POST /api/resume-analyse', () => {
  it('returns 401 without session', async () => {
    mockRequireSubscription.mockResolvedValueOnce(
      NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHENTICATED' },
        { status: 401 },
      ),
    );
    const res = await POST(makeRequest(makePdfFile()));
    expect(res.status).toBe(401);
  });

  it('returns 403 SUBSCRIPTION_REQUIRED without active plan', async () => {
    mockRequireSubscription.mockResolvedValueOnce(
      NextResponse.json(
        { error: 'Subscription required', code: 'SUBSCRIPTION_REQUIRED' },
        { status: 403 },
      ),
    );
    const res  = await POST(makeRequest(makePdfFile()));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.code).toBe('SUBSCRIPTION_REQUIRED');
  });

  describe('authenticated requests', () => {
    beforeEach(() => {
      mockRequireSubscription.mockResolvedValue(validAuth);
      mockCheckEndpointRateLimit.mockResolvedValue(true);
    });

    it('returns 429 when endpoint rate limit is reached', async () => {
      mockCheckEndpointRateLimit.mockResolvedValueOnce(false);
      const res = await POST(makeRequest(makePdfFile()));
      expect(res.status).toBe(429);
    });

    it('returns 503 when ANTHROPIC_API_KEY is missing', async () => {
      const saved = process.env.ANTHROPIC_API_KEY;
      delete process.env.ANTHROPIC_API_KEY;
      const res  = await POST(makeRequest(makePdfFile()));
      process.env.ANTHROPIC_API_KEY = saved;
      expect(res.status).toBe(503);
      const body = await res.json();
      expect(body.error).toContain('not configured');
    });

    it('returns 400 when request body is not multipart/form-data', async () => {
      const req = new NextRequest('http://localhost/api/resume-analyse', { method: 'POST' });
      vi.spyOn(req, 'formData').mockRejectedValue(new TypeError('invalid form data'));
      const res  = await POST(req);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toBeTruthy();
    });

    it('returns 400 when no file is provided', async () => {
      const res  = await POST(makeRequest(null));
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toBeTruthy();
    });

    it('returns 400 for a non-PDF file type', async () => {
      const docx = new File([new Uint8Array(100)], 'resume.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const res  = await POST(makeRequest(docx));
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('PDF');
    });

    it('returns 400 for a file larger than 5 MB', async () => {
      const res  = await POST(makeRequest(makePdfFile(6 * 1024 * 1024)));
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('5 MB');
    });

    it('returns 502 when Anthropic API throws', async () => {
      mockRecordUsage.mockClear();
      mockMessagesCreate.mockRejectedValueOnce(new Error('Service unavailable'));
      const res = await POST(makeRequest(makePdfFile()));
      expect(res.status).toBe(502);
      expect(mockRecordUsage).not.toHaveBeenCalled();
    });

    it('returns 500 when Anthropic returns malformed JSON', async () => {
      mockMessagesCreate.mockResolvedValueOnce({
        ...modelReply('x'), content: [{ type: 'text', text: 'not-valid-json' }],
      });
      const res = await POST(makeRequest(makePdfFile()));
      expect(res.status).toBe(500);
    });

    it('returns 200 with a score computed from the ratings and the checks', async () => {
      mockMessagesCreate.mockResolvedValueOnce(modelReply(validModelOutput));
      const res  = await POST(makeRequest(makePdfFile()));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.contentScore).toBe(80);
      expect(body.checksScore).toBe(100);
      expect(body.overallScore).toBe(80);
      expect(body.scoreLabel).toBe('Strong');
      expect(body.interviewReadiness).toBe('Ready to apply now');
      expect(body.checks).toHaveLength(17);
      // the invented quote is flagged; the other five are in the PDF text
      expect(body.quotesFound).toEqual({ found: 5, total: 6 });
      const clarity = body.criteria.find((c: { id: string }) => c.id === 'clarity');
      expect(clarity.evidence[0].found).toBe(false);
    });

    it('returns 422 without calling Claude when the PDF has no text', async () => {
      mockMessagesCreate.mockClear();
      mockRecordUsage.mockClear();
      const blank = new File([BLANK_PDF], 'scan.pdf', { type: 'application/pdf' });
      const res = await POST(makeRequest(blank));
      expect(res.status).toBe(422);
      expect((await res.json()).code).toBe('no-text');
      expect(mockMessagesCreate).not.toHaveBeenCalled();
      expect(mockRecordUsage).not.toHaveBeenCalled();
    });

    it('returns 400 when the file is not a readable PDF', async () => {
      mockMessagesCreate.mockClear();
      const res = await POST(makeRequest(makePdfFile(1024)));
      expect(res.status).toBe(400);
      expect(mockMessagesCreate).not.toHaveBeenCalled();
    });

    it('returns 500 when the model output does not match the schema', async () => {
      mockMessagesCreate.mockResolvedValueOnce(modelReply({ ...validModelOutput, criteria: {} }));
      const res = await POST(makeRequest(makePdfFile()));
      expect(res.status).toBe(500);
    });

    it('stores checks and content scores, not the PDF', async () => {
      mockInsert.mockClear();
      mockMessagesCreate.mockResolvedValueOnce(modelReply(validModelOutput));
      await POST(makeRequest(makePdfFile()));
      expect(mockInsert).toHaveBeenCalledWith({
        user_id: 'u1', overall_score: 80, format_score: 100, content_score: 80, market_fit_score: null,
      });
    });

    it('calls recordUsage after successful analysis', async () => {
      mockRecordUsage.mockClear();
      mockMessagesCreate.mockResolvedValueOnce({
        ...modelReply(validModelOutput),
      });
      await POST(makeRequest(makePdfFile()));
      expect(mockRecordUsage).toHaveBeenCalledWith('u1', 'resume-analyse');
    });

    it('does not call recordUsage when analysis JSON is malformed', async () => {
      mockRecordUsage.mockClear();
      mockMessagesCreate.mockResolvedValueOnce({
        ...modelReply('x'), content: [{ type: 'text', text: 'not-valid-json' }],
      });
      await POST(makeRequest(makePdfFile()));
      expect(mockRecordUsage).not.toHaveBeenCalled();
    });

    it('logs console.error when insert returns a Supabase error', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      mockInsertThen.mockImplementationOnce((cb: (r: { error: { message: string } }) => void) =>
        cb({ error: { message: 'unique constraint violation' } }),
      );
      mockMessagesCreate.mockResolvedValueOnce({
        ...modelReply(validModelOutput),
      });
      await POST(makeRequest(makePdfFile()));
      expect(errorSpy).toHaveBeenCalledWith(
        '[resume-analyse] insert failed:',
        'unique constraint violation',
      );
      errorSpy.mockRestore();
    });

    it('calls Anthropic with claude-haiku-5-5 (thinking off) and a base64 PDF document', async () => {
      mockMessagesCreate.mockResolvedValueOnce({
        ...modelReply(validModelOutput),
      });
      await POST(makeRequest(makePdfFile()));
      expect(mockMessagesCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'claude-haiku-5-5',
          thinking: { type: 'disabled' },
          messages: expect.arrayContaining([
            expect.objectContaining({
              content: expect.arrayContaining([
                expect.objectContaining({
                  type: 'document',
                  source: expect.objectContaining({
                    type:       'base64',
                    media_type: 'application/pdf',
                  }),
                }),
              ]),
            }),
          ]),
        }),
      );
    });
  });
});
